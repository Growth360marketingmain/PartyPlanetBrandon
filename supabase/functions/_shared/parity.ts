// Shared Woo-vs-storefront parity helpers. Used by woo-audit (full diff for
// the admin UI), parity-check (scoped continuous check fired after webhooks
// and syncs), and the end-to-end regression tests. Keeping the visibility
// filter and the Woo pagination logic in one place is what guarantees the
// three surfaces can never drift.

export const HIDDEN_BUILDER_SLUGS = [
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
  "latex-balloons-builder",
  "balloon-weights",
  "balloon-weights-bouquet",
];

const GATEWAY_URL = "https://connector-gateway.lovable.dev/woocommerce";

function useGateway(): boolean {
  return !!Deno.env.get("WOOCOMMERCE_API_KEY") && !!Deno.env.get("LOVABLE_API_KEY");
}

function basicAuth(): string | null {
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  if (!ck || !cs) return null;
  return "Basic " + btoa(`${ck}:${cs}`);
}

function storeOrigin(): string {
  const raw = Deno.env.get("WOO_STORE_URL") ?? "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return "";
  }
}

function wooRequest(resource: string, qs: URLSearchParams) {
  if (useGateway()) {
    return {
      url: `${GATEWAY_URL}/${resource}?${qs.toString()}`,
      headers: {
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": Deno.env.get("WOOCOMMERCE_API_KEY")!,
        Accept: "application/json",
      },
    };
  }
  const auth = basicAuth();
  const origin = storeOrigin();
  if (!auth || !origin) throw new Error("Missing WooCommerce credentials");
  return {
    url: `${origin}/wp-json/wc/v3/${resource}?${qs.toString()}`,
    headers: { Authorization: auth, Accept: "application/json" },
  };
}

export type WooLite = {
  id: number;
  status: string;
  catalog_visibility: string;
  stock_status: string;
  categories: { id: number; slug: string }[];
  type?: string;
  price?: string;
  regular_price?: string;
  sale_price?: string;
  variations?: number[];
};

/**
 * Pulls every Woo product (any status) as a lightweight object suitable for
 * diffing against the local mirror.
 */
export async function fetchAllWooProducts(perPage = 100, startPage = 1, endPage = 499): Promise<WooLite[]> {
  const out: WooLite[] = [];
  const seen = new Set<number>();
  for (let page = startPage; page <= endPage; page++) {
    const qs = new URLSearchParams({
      per_page: String(perPage),
      page: String(page),
      status: "any",
      _fields: "id,status,catalog_visibility,stock_status,categories,type,price,regular_price,sale_price,variations",
    });
    const { url, headers } = wooRequest("products", qs);
    const rows = await fetchPageWithRetry(url, headers, page);
    if (!Array.isArray(rows) || rows.length === 0) break;
    for (const r of rows) {
      if (typeof r.id === "number" && !seen.has(r.id)) {
        seen.add(r.id);
        out.push(r);
      }
    }
  }
  return out;
}

// Woo's REST API on partyplanetbrandon.com regularly returns 503 / connection
// termination on deep pages. Retry each page with a short per-attempt timeout
// and exponential backoff so one flaky page doesn't abort the whole parity
// check. Only truly persistent failures propagate.
async function fetchPageWithRetry(
  url: string,
  headers: Record<string, string>,
  page: number,
  maxAttempts = 4,
  perAttemptTimeoutMs = 20_000,
): Promise<WooLite[]> {
  let lastErr: unknown = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), perAttemptTimeoutMs);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      if (res.ok) {
        return (await res.json()) as WooLite[];
      }
      const text = await res.text().catch(() => "");
      // Retry on transient upstream errors; fail fast on 4xx.
      if (res.status >= 500 && res.status < 600) {
        lastErr = new Error(
          `Woo products page ${page} ${res.status}: ${text.slice(0, 200)}`,
        );
      } else {
        throw new Error(
          `Woo products page ${page} ${res.status}: ${text.slice(0, 300)}`,
        );
      }
    } catch (e) {
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
    if (attempt < maxAttempts) {
      const backoff = 500 * 2 ** (attempt - 1) + Math.floor(Math.random() * 250);
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
  throw new Error(
    `Woo products page ${page} failed after ${maxAttempts} attempts: ${
      (lastErr as Error)?.message ?? "unknown"
    }`,
  );
}

/**
 * Applies the exact same visibility filter as `products-list` and the
 * `v_storefront_category_counts` view. A product is "storefront-visible" iff
 * Woo marks it as published, catalog-visible, and in-stock.
 */
export function isWooVisible(p: WooLite): boolean {
  return (
    p.status === "publish" &&
    (p.catalog_visibility === "visible" || p.catalog_visibility === "catalog") &&
    p.stock_status !== "outofstock"
  );
}

/**
 * Groups Woo-visible products by category slug, expanding through the ancestor
 * tree so a product in a leaf category also counts against every parent.
 * Builder-only slugs are excluded (matching the storefront rule).
 */
export function wooCategoryCounts(
  wooProducts: WooLite[],
  categoryTree: Map<number, { id: number; slug: string; ancestor_ids: number[] }>,
  bySlug: Map<string, number>,
): Map<string, number> {
  const perCat = new Map<string, Set<number>>();
  const hidden = new Set(HIDDEN_BUILDER_SLUGS);
  for (const p of wooProducts) {
    if (!isWooVisible(p)) continue;
    const seenCatIds = new Set<number>();
    for (const c of p.categories ?? []) {
      if (hidden.has(c.slug)) continue;
      seenCatIds.add(c.id);
      const node = categoryTree.get(c.id);
      if (node) for (const anc of node.ancestor_ids) seenCatIds.add(anc);
    }
    for (const catId of seenCatIds) {
      const cat = categoryTree.get(catId);
      if (!cat) continue;
      if (hidden.has(cat.slug)) continue;
      let set = perCat.get(cat.slug);
      if (!set) {
        set = new Set();
        perCat.set(cat.slug, set);
      }
      set.add(p.id);
    }
  }
  const out = new Map<string, number>();
  for (const [slug, ids] of perCat) out.set(slug, ids.size);
  // Ensure every category in the tree has an entry (0 when nothing matched).
  for (const [slug] of bySlug) if (!out.has(slug)) out.set(slug, 0);
  return out;
}

export type CategoryDelta = {
  slug: string;
  name: string;
  parent_id: number | null;
  menu_count: number;
  shop_count: number;
  woo_count: number;
  delta_menu_vs_shop: number;
  delta_shop_vs_woo: number;
};

export function summariseCategoryDeltas(
  categoryRows: Array<{
    id: number;
    slug: string;
    name: string;
    parent_id: number | null;
    descendant_product_count: number;
  }>,
  shopCounts: Map<string, number>,
  wooCounts: Map<string, number>,
): CategoryDelta[] {
  const out: CategoryDelta[] = [];
  const hidden = new Set(HIDDEN_BUILDER_SLUGS);
  for (const c of categoryRows) {
    if (hidden.has(c.slug)) continue;
    const menu = c.descendant_product_count ?? 0;
    const shop = shopCounts.get(c.slug) ?? 0;
    const woo = wooCounts.get(c.slug) ?? 0;
    out.push({
      slug: c.slug,
      name: c.name,
      parent_id: c.parent_id,
      menu_count: menu,
      shop_count: shop,
      woo_count: woo,
      delta_menu_vs_shop: menu - shop,
      delta_shop_vs_woo: shop - woo,
    });
  }
  return out;
}