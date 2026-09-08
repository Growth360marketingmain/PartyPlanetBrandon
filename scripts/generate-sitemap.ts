// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Fetches published products and shop categories from Lovable Cloud so search
// engines can discover every public page (About, FAQs, shop hubs, PDPs, etc.).

import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://partyplanetbrandon.com";

const SUPABASE_URL = "https://reqbruiygikwbtduuxpw.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJlcWJydWl5Z2lrd2J0ZHV1eHB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5MDQ1NzAsImV4cCI6MjA5MzQ4MDU3MH0.MgZfyTeNWzoB_GpaoeS-drICruzPUyeANvn6h0yib9o";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Static, indexable public routes. Cart / checkout / order-confirmation /
// search / admin are intentionally omitted (transactional or internal).
const STATIC_ENTRIES: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/faqs", changefreq: "monthly", priority: "0.6" },
  { path: "/delivery", changefreq: "monthly", priority: "0.5" },
  { path: "/returns", changefreq: "monthly", priority: "0.5" },
  { path: "/size-guide", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/cookies", changefreq: "yearly", priority: "0.3" },
  { path: "/balloon-book", changefreq: "monthly", priority: "0.7" },
  { path: "/balloon-menu", changefreq: "monthly", priority: "0.7" },
  { path: "/color-chart", changefreq: "yearly", priority: "0.4" },
  { path: "/guides/how-to-make-balloon-bouquets", changefreq: "monthly", priority: "0.6" },
  { path: "/balloon-bouquets-tampa", changefreq: "monthly", priority: "0.8" },
  { path: "/helium-balloon-filling-brandon", changefreq: "monthly", priority: "0.8" },
  { path: "/balloon-decor-arches-columns", changefreq: "monthly", priority: "0.8" },

  { path: "/unsubscribe", changefreq: "yearly", priority: "0.1" },
];

async function fetchAll<T>(path: string): Promise<T[]> {
  const rows: T[] = [];
  const pageSize = 1000;
  let offset = 0;
  // Paginate via Range header so we don't cap at PostgREST's default limit.
  while (true) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Range: `${offset}-${offset + pageSize - 1}`,
        "Range-Unit": "items",
      },
    });
    if (!res.ok) {
      console.warn(`sitemap: ${path} fetch failed (${res.status}) — skipping`);
      return rows;
    }
    const batch = (await res.json()) as T[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
    offset += pageSize;
  }
  return rows;
}

async function buildEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [...STATIC_ENTRIES];

  try {
    const products = await fetchAll<{ slug: string; date_modified?: string }>(
      "v_storefront_products?select=slug,date_modified&status=eq.publish&slug=not.is.null",
    );
    for (const p of products) {
      if (!p.slug) continue;
      entries.push({
        path: `/product/${p.slug}`,
        lastmod: p.date_modified ? p.date_modified.slice(0, 10) : undefined,
        changefreq: "weekly",
        priority: "0.7",
      });
    }

    const categories = await fetchAll<{ slug: string }>(
      "woo_categories?select=slug&slug=not.is.null",
    );
    for (const c of categories) {
      if (!c.slug) continue;
      entries.push({
        path: `/shop/${c.slug}`,
        changefreq: "weekly",
        priority: "0.8",
      });
    }
  } catch (err) {
    console.warn("sitemap: dynamic entries skipped —", err);
  }

  // De-dupe by path (categories or products can occasionally overlap slugs).
  const seen = new Set<string>();
  return entries.filter((e) => (seen.has(e.path) ? false : seen.add(e.path)));
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

const entries = await buildEntries();
writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);