import { displayName } from "@/lib/seo/display-name";
import { useEffect, useState } from "react";
import type { Product, VirtualOption } from "./types";
import {
  filterVisibleStorefrontCategories,
  resolvePrimaryStorefrontCategory,
} from "./storefrontCategories";
import { decodeEntities } from "./decodeEntities";
import { markPublicDataStale, publicGet, publicFunctionBase } from "@/lib/net/public-fetch";

export type DbProductRow = {
  id: string;
  woo_id: number;
  name: string;
  slug: string;
  product_type: string | null;
  stock_status: string | null;
  stock_quantity?: number | null;
  manage_stock?: boolean | null;
  backorders?: string | null;
  price: number | null;
  regular_price: number | null;
  sale_price: number | null;
  on_sale: boolean;
  featured: boolean;
  main_image_url: string | null;
  main_image_alt: string | null;
  category_ids: number[];
  category_slugs: string[];
  category_names: string[];
  category_paths: string[];
  primary_category_id: number | null;
  primary_category_slug: string | null;
  date_created: string | null;
  size_norm?: string[] | null;
  color_family?: string[] | null;
  color_exact?: string[] | null;
  balloon_type?: string | null;
  is_virtual_group?: boolean;
  virtual_group_id?: string;
  sku?: string | null;
  brand?: string | null;
  product_type_norm?: string | null;
  inflation_type?: string | null;
  shape?: string | null;
  finish?: string | null;
  pack_count?: number | null;
  size_group?: string | null;
  material?: string[] | null;
  theme?: string[] | null;
  occasion?: string[] | null;
  holiday?: string[] | null;
  character_name?: string[] | null;
  license?: string[] | null;
  age_group?: string | null;
  audience_gender?: string | null;
  season?: string | null;
  indoor_outdoor?: string | null;
  reusable_disposable?: string | null;
};

export type DbQueryOpts = {
  category?: string;
  /** Multi-category roll-up (editorial top-level) — server matches any */
  categories?: string[];
  includeChildren?: boolean;
  onSale?: boolean;
  search?: string;
  sort?:
    | "popular"
    | "newest"
    | "price_asc"
    | "price_desc"
    | "name_asc"
    | "name_desc"
    | "in_stock"
    | "on_sale"
    | "updated"
    | "best_sellers"
    | "featured";
  page?: number;
  perPage?: number;
  minPrice?: number;
  maxPrice?: number;
  /** Only items ready to buy right now (drops backorder-only). */
  inStockOnly?: boolean;
  /** facet_key -> selected values */
  facets?: Record<string, string[]>;
};

export function dbRowToProduct(r: DbProductRow, opts?: { matchedSize?: string }): Product {
  // For variable products, regular_price is often 0 — fall back to current price.
  const regular = Number(r.regular_price ?? 0) || 0;
  const current = Number(r.price ?? 0) || 0;
  const price = regular > 0 ? regular : current;
  const sale = r.on_sale && r.sale_price != null && Number(r.sale_price) > 0
    ? Number(r.sale_price)
    : undefined;
  const visibleCategories = filterVisibleStorefrontCategories(
    (r.category_slugs ?? []).map((slug, index) => ({
      slug,
      name: r.category_names?.[index] ? decodeEntities(r.category_names[index]) : r.category_names?.[index],
      path: r.category_paths?.[index],
    })),
  );
  const primary = resolvePrimaryStorefrontCategory(r.primary_category_slug, visibleCategories);
  return {
    id: String(r.woo_id ?? r.id),
    slug: r.slug,
    name: displayName(decodeEntities(r.name)),
    category: primary?.slug ?? "",
    categoryLabel: primary?.name ?? "",
    categorySlugs: visibleCategories.map((category) => category.slug),
    categoryIds: r.category_ids ?? [],
    categoryNames: visibleCategories.map((category) => category.name),
    categoryPaths: visibleCategories.map((category) => category.path).filter(Boolean) as string[],
    categoryLineages: [],
    primaryCategoryPath: undefined,
    primaryCategoryLineage: undefined,
    price,
    salePrice: sale,
    rating: 0,
    reviewCount: 0,
    images: r.main_image_url ? [r.main_image_url] : [],
    shortDescription: "",
    description: "",
    inStock: r.stock_status !== "outofstock",
    stockQuantity: r.stock_quantity ?? null,
    manageStock: !!r.manage_stock,
    backorders: r.backorders ?? null,
    sizes: Array.isArray(r.size_norm) ? r.size_norm : undefined,
    matchedSize: opts?.matchedSize,
    isVirtualGroup: !!r.is_virtual_group,
    sku: r.sku ?? null,
    brand: r.brand ?? null,
    productTypeNorm: r.product_type_norm ?? null,
    balloonType: r.balloon_type ?? null,
    inflationType: r.inflation_type ?? null,
    shape: r.shape ?? null,
    finish: r.finish ?? null,
    packCount: r.pack_count ?? null,
    sizeGroup: r.size_group ?? null,
    material: Array.isArray(r.material) ? r.material : [],
    colorFamily: Array.isArray(r.color_family) ? r.color_family : [],
    colorExact: Array.isArray(r.color_exact) ? r.color_exact : [],
    theme: Array.isArray(r.theme) ? r.theme : [],
    occasion: Array.isArray(r.occasion) ? r.occasion : [],
    holiday: Array.isArray(r.holiday) ? r.holiday : [],
    characterName: Array.isArray(r.character_name) ? r.character_name : [],
    license: Array.isArray(r.license) ? r.license : [],
    ageGroup: r.age_group ?? null,
    audienceGender: r.audience_gender ?? null,
    season: r.season ?? null,
    indoorOutdoor: r.indoor_outdoor ?? null,
    reusableDisposable: r.reusable_disposable ?? null,
  };
}

// ---------- single-product lookup (PDP) ----------

type DbProductDetail = DbProductRow & {
  short_description?: string | null;
  full_payload?: any;
  ai_description?: string | null;
  ai_meta_description?: string | null;
  virtual_group?: {
    id: string;
    display_name: string;
    grouping_type: string;
    image_url: string | null;
    options: Array<{
      id: string;
      option_type: string;
      option_label: string;
      position: number;
      woo_product_id: number;
      woo_variation_id: number | null;
      sku: string | null;
      price: number | null;
      sale_price: number | null;
      stock_status: string | null;
      stock_quantity: number | null;
      image_url: string | null;
      source_product_title: string;
      source_type: "simple" | "variation";
    }>;
  };
};

export function detailRowToProduct(r: DbProductDetail): Product {
  const base = dbRowToProduct(r);
  const payload = (r.full_payload ?? {}) as { description?: string | null; short_description?: string | null };
  const wooHtml = (payload.description ?? "").trim();
  // WooCommerce copy always wins; the AI-written copy is the fallback.
  const descriptionHtml = wooHtml || (r.ai_description ?? "").trim();
  const longText = htmlToText(descriptionHtml);
  const shortText = htmlToText(r.short_description ?? payload.short_description ?? "");
  const shortDescription = shortText || firstParagraph(longText);
  const description = longText || shortDescription;
  const metaDescription = (r.ai_meta_description ?? "").trim() || undefined;

  if (r.virtual_group) {
    const opts: VirtualOption[] = r.virtual_group.options.map((o) => ({
      id: o.id,
      optionType: o.option_type,
      optionLabel: o.option_label,
      position: o.position ?? 0,
      wooProductId: Number(o.woo_product_id),
      wooVariationId: o.woo_variation_id ?? null,
      sku: o.sku,
      price: o.price != null ? Number(o.price) : null,
      salePrice: o.sale_price != null ? Number(o.sale_price) : null,
      stockStatus: o.stock_status,
      stockQuantity: o.stock_quantity ?? null,
      imageUrl: o.image_url,
      sourceTitle: o.source_product_title,
      sourceType: o.source_type,
    }));
    return {
      ...base,
      isVirtualGroup: true,
      virtualOptions: opts,
      shortDescription,
      description,
      descriptionHtml,
      metaDescription,
      sizes: opts.map((o) => o.optionLabel),
    };
  }
  return { ...base, shortDescription, description, descriptionHtml, metaDescription };
}

/** Convert WooCommerce description HTML into readable plain text. */
function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return decodeEntities(
    html
      .replace(/<\s*br\s*\/?\s*>/gi, "\n")
      .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, "\n\n")
      .replace(/<\s*li[^>]*>/gi, "• ")
      .replace(/<[^>]*>/g, ""),
  )
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function firstParagraph(text: string): string {
  if (!text) return "";
  return text.split(/\n{2,}/)[0].trim();
}

export function useDbProductBySlug(slug: string | undefined): {
  product: Product | null;
  loading: boolean;
  error: string | null;
} {
  const cached = slug ? productDetailCache.get(slug) : undefined;
  const [state, setState] = useState<{ product: Product | null; loading: boolean; error: string | null }>(
    cached
      ? { product: cached, loading: false, error: null }
      : { product: null, loading: !!slug, error: null },
  );
  // Bump `tick` to force a refetch. Driven by (a) realtime invalidations via
  // the `storefront:invalidate` window event and (b) a 30s poll so PDP data
  // stays fresh even when realtime is briefly disconnected.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!slug) return;
    const bump = () => {
      productDetailCache.delete(slug);
      productDetailInflight.delete(slug);
      setTick((n) => n + 1);
    };
    let lastFocusBump = 0;
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastFocusBump < 60_000) return;
      lastFocusBump = now;
      bump();
    };
    window.addEventListener("storefront:invalidate", bump);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      window.removeEventListener("storefront:invalidate", bump);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [slug]);
  useEffect(() => {
    if (!slug) { setState({ product: null, loading: false, error: null }); return; }
    const hit = productDetailCache.get(slug);
    if (hit) {
      setState({ product: hit, loading: false, error: null });
      return;
    }
    let cancelled = false;
    // Keep the previously-rendered product visible while a background refetch
    // runs so the PDP doesn't flash a skeleton on every refresh tick.
    setState((s) => ({ product: s.product, loading: !s.product, error: null }));
    (async () => {
      try {
        const product = await fetchProductBySlug(slug);
        if (cancelled) return;
        setState({ product, loading: false, error: null });
      } catch (e) {
        if (cancelled) return;
        setState((s) => ({ product: s.product, loading: false, error: e instanceof Error ? e.message : "Failed" }));
      }
    })();
    return () => { cancelled = true; };
  }, [slug, tick]);
  return state;
}

// ---- Lightweight product-detail prefetch cache --------------------------------
// Backs both useDbProductBySlug and prefetchProductBySlug so hovering a product
// card warms the PDP request and navigation feels instant.
/**
 * Bounded, expiring in-memory cache.
 *
 * The previous plain `Map` caches never expired and never evicted, so (a) one
 * bad/empty response could pin a section to "no products" for the rest of the
 * session and (b) every category + filter + search term a shopper typed added
 * a permanent entry, which shows up as sluggishness on phones during long
 * browsing sessions. TTL keeps data fresh; the size cap drops the oldest
 * entries (Map preserves insertion order).
 */
class BoundedCache<V> {
  private store = new Map<string, { at: number; value: V }>();
  constructor(private ttlMs: number, private maxEntries: number) {}
  get(key: string): V | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (Date.now() - hit.at > this.ttlMs) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }
  set(key: string, value: V): void {
    this.store.delete(key);
    this.store.set(key, { at: Date.now(), value });
    while (this.store.size > this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest === undefined) break;
      this.store.delete(oldest);
    }
  }
  delete(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
}

const productDetailCache = new BoundedCache<Product>(60_000, 150);
const productDetailInflight = new Map<string, Promise<Product | null>>();


/**
 * The `products-list` edge function occasionally returns 503 (including on the
 * CORS preflight) when its instance is cold or overloaded. Retry a couple of
 * times with backoff so a transient edge-runtime blip doesn't blank the grid.
 */
async function fetchWithRetry(url: string, attempts = 3): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await publicGet(url);
      if (res.status < 500 && res.status !== 429) return res;
      lastErr = new Error(`HTTP ${res.status}`);
      if (i === attempts - 1) return res;
    } catch (err) {
      lastErr = err;
      if (i === attempts - 1) throw err;
    }
    await new Promise((r) => setTimeout(r, 400 * 2 ** i + Math.random() * 200));
  }
  throw lastErr instanceof Error ? lastErr : new Error("Request failed");
}

async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const base = publicFunctionBase("products-list");
  const res = await fetchWithRetry(`${base}?slug=${encodeURIComponent(slug)}`);
  const data = await res.json().catch(() => ({}));
  const row = data?.product as DbProductDetail | null | undefined;
  const product = row ? detailRowToProduct(row) : null;
  if (product) productDetailCache.set(slug, product);
  return product;
}

export function prefetchProductBySlug(slug: string | undefined): void {
  if (!slug) return;
  if (productDetailCache.has(slug) || productDetailInflight.has(slug)) return;
  const p = fetchProductBySlug(slug)
    .catch(() => null)
    .finally(() => productDetailInflight.delete(slug));
  productDetailInflight.set(slug, p);
}

type State = { rows: DbProductRow[]; total: number; loading: boolean; error: string | null };

export function useDbProducts(opts: DbQueryOpts): State & { reload: () => void } {
  const key = JSON.stringify(opts);
  const cached = productListCache.get(key);
  const [state, setState] = useState<State>(
    cached
      ? { rows: cached.rows, total: cached.total, loading: false, error: null }
      : { rows: [], total: 0, loading: true, error: null },
  );

  // Realtime: when storefront invalidation fires, refetch this query.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const onInv = () => setTick((t) => t + 1);
    window.addEventListener("storefront:invalidate", onInv);
    return () => window.removeEventListener("storefront:invalidate", onInv);
  }, []);

  useEffect(() => {
    const hit = productListCache.get(key);
    if (hit) {
      setState({ rows: hit.rows, total: hit.total, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    (async () => {
      try {
        let res = await fetchProductList(opts);
        if (cancelled) return;
        // One automatic retry on a failed load so a transient hiccup never
        // shows shoppers (or crawlers) an empty catalog.
        if (res.error && res.rows.length === 0) {
          await new Promise((r) => setTimeout(r, 800));
          if (cancelled) return;
          res = await fetchProductList(opts);
          if (cancelled) return;
        }
        const { rows, total, error } = res;
        // Only remember genuinely good responses. Caching an errored or empty
        // payload used to freeze a category/search page on "no products" for
        // the whole session even after the backend recovered.
        if (!error && rows.length > 0) {
          productListCache.set(key, { rows, total });
        }
        // Only fall back to a cached response for THIS exact query key. Never
        // borrow another section's products — that would render unrelated
        // items under the wrong heading.
        const fallback = rows.length === 0 && error ? productListCache.get(key) ?? null : null;
        setState({
          rows: fallback?.rows ?? rows,
          total: fallback?.total ?? total,
          loading: false,
          error: fallback ? null : error,
        });

      } catch (err) {
        if (cancelled) return;
        const fallback = productListCache.get(key) ?? null;
        setState({
          rows: fallback?.rows ?? [],
          total: fallback?.total ?? 0,
          loading: false,
          error: fallback ? null : err instanceof Error ? err.message : "Failed",
        });
      }
    })();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}

// ---- Product list cache + prefetch -------------------------------------------
const productListCache = new BoundedCache<{ rows: DbProductRow[]; total: number }>(60_000, 200);
const productListInflight = new Map<string, Promise<void>>();


/** Drop all cached product lists and detail rows. Called by the realtime hook. */
export function invalidateProductCaches(): void {
  // Browser-kept copies may predate this store update; skip them.
  markPublicDataStale();
  productListCache.clear();
  productListInflight.clear();
  productDetailCache.clear();
  productDetailInflight.clear();
}

async function fetchProductList(opts: DbQueryOpts): Promise<{ rows: DbProductRow[]; total: number; error: string | null }> {
  const p = new URLSearchParams();
  if (opts.category) p.set("category", opts.category);
  if (opts.categories?.length) p.set("categories", opts.categories.join(","));
  if (opts.includeChildren) p.set("include_children", "1");
  if (opts.onSale) p.set("on_sale", "1");
  if (opts.search) p.set("search", opts.search);
  if (opts.sort) p.set("sort", opts.sort);
  if (opts.page) p.set("page", String(opts.page));
  if (opts.perPage) p.set("per_page", String(opts.perPage));
  if (opts.minPrice != null) p.set("min_price", String(opts.minPrice));
  if (opts.maxPrice != null) p.set("max_price", String(opts.maxPrice));
  if (opts.inStockOnly) p.set("in_stock", "1");
  for (const [k, vals] of Object.entries(opts.facets ?? {})) {
    if (vals?.length) p.set(`f_${k}`, vals.join(","));
  }
  const base = publicFunctionBase("products-list");
  const res = await fetchWithRetry(`${base}?${p.toString()}`);
  const data = await res.json().catch(() => ({}));
  // A failed response is a failure even when its body happens to carry an
  // (empty) products array — otherwise the real error never surfaces and the
  // shelf just looks empty. `requestId` makes the failure traceable in logs.
  if (!res.ok) {
    const requestId = res.headers.get("x-request-id") ?? "";
    const detail = typeof data?.error === "string" ? ` ${data.error}` : "";
    console.error(
      `[products-list] HTTP ${res.status}${requestId ? ` (req ${requestId})` : ""}${detail}`,
    );
    return {
      rows: [],
      total: 0,
      error: data?.countryRestricted ? "Product shopping is available to US visitors." : `Product list unavailable (${res.status}${requestId ? `, ref ${requestId}` : ""})`,
    };
  }
  return {
    rows: Array.isArray(data?.products) ? data.products : [],
    total: Number(data?.total ?? 0),
    error: data?.error ?? null,
  };

}

/** Warm the cache for a category landing (page 1, default sort, no filters). */
export function prefetchCategoryProducts(opts: {
  category?: string;
  categories?: string[];
  includeChildren?: boolean;
  onSale?: boolean;
  perPage?: number;
}): void {
  const full: DbQueryOpts = {
    category: opts.category,
    categories: opts.categories,
    includeChildren: opts.includeChildren,
    onSale: opts.onSale,
    sort: "featured",
    page: 1,
    perPage: opts.perPage ?? 16,
    facets: {},
  };
  const key = JSON.stringify(full);
  if (productListCache.has(key) || productListInflight.has(key)) return;
  const p = fetchProductList(full)
    .then(({ rows, total }) => {
      productListCache.set(key, { rows, total });
    })
    .catch(() => undefined)
    .finally(() => productListInflight.delete(key));
  productListInflight.set(key, p);
}