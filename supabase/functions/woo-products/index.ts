// Edge function: proxies WooCommerce Store API products with caching.
// GET /functions/v1/woo-products?category=<slug|id>&per_page=10&page=1
//   -> { products: WooProduct[], total: number, totalPages: number, cached: boolean, fetchedAt: number }

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

type WooImage = { src: string; alt?: string };
type WooPrices = {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
};
type WooProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  on_sale: boolean;
  is_in_stock: boolean;
  short_description?: string;
  prices: WooPrices | null;
  images: WooImage[];
  average_rating?: string;
  review_count?: number;
  categories?: Array<{ id: number; name: string; slug: string }>;
};

// 5-minute in-memory cache per (category|per_page|page) key.
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; payload: unknown }>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category")?.trim() ?? "";
    const perPageRaw = Number(url.searchParams.get("per_page") ?? "10");
    const per_page = Math.min(Math.max(Number.isFinite(perPageRaw) ? perPageRaw : 10, 1), 100);
    const pageRaw = Number(url.searchParams.get("page") ?? "1");
    const page = Math.max(Number.isFinite(pageRaw) ? pageRaw : 1, 1);
    const force = url.searchParams.get("refresh") === "1";

    const cacheKey = `${category}|${per_page}|${page}`;
    const hit = cache.get(cacheKey);
    if (!force && hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return json({ ...(hit.payload as object), cached: true });
    }

    const rawStoreUrl = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
    let storeOrigin = "";
    try {
      storeOrigin = new URL(rawStoreUrl).origin;
    } catch { /* noop */ }
    if (!storeOrigin) {
      return json({ error: "WOO_STORE_URL is not configured", products: [] }, 500);
    }

    // Build query — Store API accepts `category` as a numeric id list.
    // If a slug was passed, resolve to id first via the categories endpoint.
    let categoryParam = "";
    if (category) {
      const asNum = Number(category);
      if (Number.isFinite(asNum) && asNum > 0) {
        categoryParam = `&category=${asNum}`;
      } else {
        const id = await resolveCategoryId(storeOrigin, category);
        if (!id) {
          return json({ error: `Category not found: ${category}`, products: [] }, 404);
        }
        categoryParam = `&category=${id}`;
      }
    }

    const endpoint =
      `${storeOrigin}/?rest_route=/wc/store/v1/products` +
      `&per_page=${per_page}&page=${page}&orderby=popularity&order=desc${categoryParam}`;

    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "LovableStorefront/1.0 (+edge-function)",
    };
    const ck = Deno.env.get("WOO_CONSUMER_KEY");
    const cs = Deno.env.get("WOO_CONSUMER_SECRET");
    if (ck && cs) headers.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;

    const res = await fetch(endpoint, { headers });
    const ct = res.headers.get("content-type") ?? "";
    if (!res.ok || !ct.includes("application/json")) {
      const text = await res.text().catch(() => "");
      return json(
        {
          error: `WooCommerce request failed [${res.status}]`,
          contentType: ct,
          detail: text.slice(0, 300),
          products: [],
        },
        502,
      );
    }

    const total = Number(res.headers.get("x-wp-total") ?? "0");
    const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
    const raw = (await res.json()) as Array<Record<string, unknown>>;
    const products: WooProduct[] = raw.map(normalize);

    const payload = {
      products,
      total,
      totalPages,
      page,
      per_page,
      fetchedAt: Date.now(),
      cached: false,
    };
    cache.set(cacheKey, { at: Date.now(), payload });
    return json(payload);
  } catch (err) {
    console.error("woo-products error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return json({ error: message, products: [] }, 500);
  }
});

// --- helpers ---

const catIdCache = new Map<string, number>();
async function resolveCategoryId(storeOrigin: string, slug: string): Promise<number | null> {
  const key = slug.toLowerCase();
  if (catIdCache.has(key)) return catIdCache.get(key)!;
  const url =
    `${storeOrigin}/?rest_route=/wc/store/v1/products/categories&slug=${encodeURIComponent(slug)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return null;
  const data = (await res.json()) as Array<{ id: number; slug: string }>;
  const match = Array.isArray(data) ? data.find((c) => c.slug?.toLowerCase() === key) : null;
  if (match?.id) {
    catIdCache.set(key, match.id);
    return match.id;
  }
  return null;
}

function normalize(p: Record<string, unknown>): WooProduct {
  const images = Array.isArray(p.images)
    ? (p.images as Array<Record<string, unknown>>).map((img) => ({
        src: String(img.src ?? ""),
        alt: String(img.alt ?? ""),
      }))
    : [];
  const prices = (p.prices && typeof p.prices === "object")
    ? (p.prices as WooPrices)
    : null;
  const categories = Array.isArray(p.categories)
    ? (p.categories as Array<Record<string, unknown>>).map((c) => ({
        id: Number(c.id),
        name: String(c.name ?? ""),
        slug: String(c.slug ?? ""),
      }))
    : [];
  return {
    id: Number(p.id),
    name: String(p.name ?? ""),
    slug: String(p.slug ?? ""),
    permalink: String(p.permalink ?? ""),
    type: String(p.type ?? "simple"),
    on_sale: Boolean(p.on_sale),
    is_in_stock: Boolean(p.is_in_stock),
    short_description: typeof p.short_description === "string" ? p.short_description : "",
    prices,
    images,
    average_rating: typeof p.average_rating === "string" ? p.average_rating : undefined,
    review_count: typeof p.review_count === "number" ? p.review_count : undefined,
    categories,
  };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}