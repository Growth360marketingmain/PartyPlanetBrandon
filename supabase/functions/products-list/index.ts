import { createClient } from "npm:@supabase/supabase-js@2";
import { expandSearchQuery, fallbackQueries } from "../_shared/search-synonyms.ts";
import { pgList, pgSearchTerm } from "../_shared/postgrest.ts";
import { blockedCrawlerResponse, isBlockedCrawler } from "../_shared/crawlers.ts";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  // So the storefront can read the correlation id off a failed response.
  "Access-Control-Expose-Headers": "x-request-id",

};

const PUBLIC_CACHE = "public, max-age=60, s-maxage=600, stale-while-revalidate=1200";

const json = (status: number, body: unknown, extra?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      // Browsers reuse a copy for a minute (shared caches longer). Live store
      // updates make the storefront bypass browser copies, and checkout
      // re-prices everything server-side, so this never affects what's paid.
      "Cache-Control": PUBLIC_CACHE,
      ...(extra ?? {}),
    },
  });

const isTransientBackendError = (message: string) => {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("522") ||
    normalized.includes("connection timed out") ||
    normalized.includes("cloudflare") ||
    normalized.includes("failed to fetch") ||
    normalized.includes("networkerror") ||
    normalized.includes("timeout") ||
    normalized.includes("temporarily unavailable")
  );
};

const safeErrorMessage = (message: string) => {
  if (isTransientBackendError(message)) {
    return "Product data is temporarily unavailable. Please retry in a moment.";
  }
  // Never return long upstream HTML/error pages to the browser. They trigger
  // noisy runtime overlays and can blank the storefront even though the app is
  // otherwise recoverable.
  return message.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500) || "Product list failed";
};

// Memory cache (per edge instance) for hot category queries
type CacheEntry = { at: number; payload: unknown };
const CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15_000;
// Stale cache fallback window: if the DB times out or errors, we'll return
// a previously-successful payload up to this age so shoppers see products
// instead of an empty grid while the backend recovers.
const STALE_FALLBACK_MS = 60 * 60_000;

// Listings read from the precomputed snapshot table (a flat, indexed copy of
// v_storefront_products refreshed by the sync jobs). The live view stays as an
// automatic fallback when the snapshot is empty or has gone stale, so a paused
// refresh can never blank the storefront.
const SNAPSHOT_TABLE = "storefront_products";
const LIVE_VIEW = "v_storefront_products";
const SNAPSHOT_MAX_AGE_MS = 6 * 60 * 60_000;
let snapshotCheck: { at: number; ok: boolean } | null = null;
const SNAPSHOT_CHECK_TTL_MS = 60_000;

const resolveListSource = async (
  // deno-lint-ignore no-explicit-any
  client: any,
): Promise<string> => {
  if (snapshotCheck && Date.now() - snapshotCheck.at < SNAPSHOT_CHECK_TTL_MS) {
    return snapshotCheck.ok ? SNAPSHOT_TABLE : LIVE_VIEW;
  }
  try {
    const { data, error } = await client
      .from("storefront_snapshot_state")
      .select("refreshed_at,row_count")
      .eq("id", 1)
      .maybeSingle()
      .abortSignal(AbortSignal.timeout(3_000));
    const fresh =
      !error &&
      !!data?.refreshed_at &&
      (data.row_count ?? 0) > 0 &&
      Date.now() - new Date(data.refreshed_at).getTime() < SNAPSHOT_MAX_AGE_MS;
    snapshotCheck = { at: Date.now(), ok: fresh };
    return fresh ? SNAPSHOT_TABLE : LIVE_VIEW;
  } catch {
    snapshotCheck = { at: Date.now(), ok: false };
    return LIVE_VIEW;
  }
};
// Hard per-request timeout on the main DB query. Well under Postgres
// statement_timeout so we abort and return a graceful transient response
// (or stale cache) before the edge worker itself gets killed by the host,
// which is what surfaces as OPTIONS/GET 503s under load.
const QUERY_TIMEOUT_MS = 8_000;
// Upper bound on the ranked search match set. Broad queries ("balloons")
// must stay pageable, so this has to be comfortably above one page.
const SEARCH_MAX_RESULTS = 1_000;

// Head-count cache keyed by scope signature (category filters + dept).
const HEAD_COUNT_CACHE = new Map<string, { at: number; count: number }>();

// Both in-memory caches are keyed by the full query shape, so every unique
// filter/search/page combination from every shopper added a permanent entry —
// unbounded growth inside a single edge instance, which is what previously
// surfaced as timeouts and 503s under load. Cap them with oldest-first
// eviction (Map preserves insertion order).
const CACHE_MAX_ENTRIES = 500;
const evictOldest = (m: Map<string, unknown>, max: number) => {
  while (m.size > max) {
    const oldest = m.keys().next().value;
    if (oldest === undefined) break;
    m.delete(oldest);
  }
};
const cachePut = (key: string, payload: unknown) => {
  CACHE.delete(key);
  CACHE.set(key, { at: Date.now(), payload });
  evictOldest(CACHE, CACHE_MAX_ENTRIES);
};
const headCountPut = (key: string, count: number) => {
  HEAD_COUNT_CACHE.delete(key);
  HEAD_COUNT_CACHE.set(key, { at: Date.now(), count });
  evictOldest(HEAD_COUNT_CACHE, CACHE_MAX_ENTRIES);
};
const HEAD_TTL_MS = 15_000;

const SELECT_FIELDS =
  // Only columns the storefront card/list actually renders. `clean_*`,
  // `variation_sizes`, etc. are used server-side as filter targets and do
  // not need to travel back to the client — dropping them shrinks the
  // planner's projection significantly and keeps wide-array queries under
  // the Postgres statement_timeout budget under load.
  "id,woo_id,name,slug,product_type,stock_status,stock_quantity,manage_stock,backorders,price,regular_price,sale_price,on_sale,featured,main_image_url,main_image_alt,category_ids,category_slugs,category_names,category_paths,primary_category_id,primary_category_slug,date_created,size_norm,color_family,color_exact,balloon_type";

// Minimal projection used while resolving the search match set: just the
// id plus the columns any sort needs, so a 1000-row match set stays cheap.
const SEARCH_LIGHT_FIELDS =
  "id,name,price,on_sale,featured,stock_status,total_sales,date_created,date_modified";

// Strict Woo source-of-truth: no department mapping or costume-audience
// keyword routing. Category membership is decided exclusively by Woo's
// category assignments on each product.

// Mapping from the existing `f_*` array facet keys to their normalized
// scalar column on the storefront view. When a shopper picks a value we
// match EITHER the legacy array column OR the clean column so coverage
// is maximised while we phase out Woo-only metadata.
const FACET_CLEAN_COLUMN: Record<string, string> = {
  color_family: "clean_color_family",
  theme: "clean_theme",
  occasion: "clean_occasion",
  holiday: "clean_holiday",
  character_name: "clean_character",
};
const SCALAR_FACET_CLEAN_COLUMN: Record<string, string> = {
  balloon_type: "clean_balloon_type",
  age_group: "clean_audience",
  size_group: "clean_balloon_size",
  product_type_norm: "clean_product_type",
};

// Categories whose products are *only* used inside the bouquet builder. They
// must never surface in storefront menus, category pages, search, or grids.
const HIDDEN_BUILDER_SLUGS = [
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
  "latex-balloons-builder",
  "balloon-weights",
  "balloon-weights-bouquet",
];

// (No derived tier/shape slug sets — Woo is the sole source of truth for
// category membership.)

const handle = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Skip database work and response bytes for crawlers we don't serve.
  if (isBlockedCrawler(req)) return blockedCrawlerResponse(corsHeaders);

  const url = new URL(req.url);
  const params = url.searchParams;
  const slug = (params.get("slug") || "").toLowerCase().trim();
  let category = (params.get("category") || "").toLowerCase().trim();
  // categories=foo,bar,baz → match any (used for editorial roll-ups like
  // /shop/balloons which spans many Woo subcategories).
  let categoriesRaw = (params.get("categories") || "").toLowerCase().trim();
  const categoriesList = categoriesRaw
    ? categoriesRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : [];
  const includeChildren = params.get("include_children") === "1";
  const featured = params.get("featured") === "1";
  let onSale = params.get("on_sale") === "1";

  // Special hub: /shop/sale — no Woo category, just all discounted products.
  let saleHub = false;
  if (category === "sale" || categoriesList.includes("sale")) {
    saleHub = true;
    category = "";
    categoriesRaw = "";
    categoriesList.length = 0;
  }
  const search = (params.get("search") || "").trim();
  const sort = params.get("sort") || "popular"; // popular | newest | price_asc | price_desc
  const page = Math.max(1, parseInt(params.get("page") || "1", 10));
  // Cap per_page conservatively — 200-row pages were amplifying the wide
  // SELECT list and pushing the query past statement_timeout under load.
  const perPage = Math.min(60, Math.max(1, parseInt(params.get("per_page") || "18", 10)));
  const refresh = params.get("refresh") === "1";

  // Dynamic facet filters (multi-value array-overlap or scalar in())
  const ARRAY_FACETS = [
    "color_family","color_exact","size_norm","material","theme",
    "character_name","license","occasion","holiday","tags_norm","dietary","flavor",
  ];
  const SCALAR_FACETS = [
    "balloon_type","inflation_type","size_group","shape","finish",
    "audience_gender","age_group","brand","season","decade",
    "indoor_outdoor","placement","reusable_disposable","product_type_norm","pack_count",
    // Virtual facet: department = normalized primary category on the view.
    // Used by the search page so shoppers can narrow "balloons" results to
    // one department without leaving the results list.
    "department",
  ];
  const facetParams: Record<string, string[]> = {};
  for (const key of [...ARRAY_FACETS, ...SCALAR_FACETS]) {
    const raw = params.get(`f_${key}`);
    if (raw) {
      const vals = raw.split(",").map((s) => s.trim()).filter(Boolean);
      if (vals.length) facetParams[key] = vals;
    }
  }
  const minPrice = params.get("min_price") ? Number(params.get("min_price")) : undefined;
  const maxPrice = params.get("max_price") ? Number(params.get("max_price")) : undefined;
  // Availability filter. Out-of-stock products are always hidden; this
  // additionally drops backorder-only items so "In stock only" means
  // "ready to buy right now".
  const inStockOnly = params.get("in_stock") === "1";

  // ONE cache key for both reads and writes. This used to be split into
  // `cacheKey` / `cacheKey`, and the PDP path wrote under the first while the
  // read checked the second — so single-product responses were never cached.
  const cacheKey = JSON.stringify({ slug, category, categoriesList, includeChildren, featured, onSale, search, sort, page, perPage, facetParams, minPrice, maxPrice, inStockOnly });
  if (!refresh) {
    const hit = CACHE.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return json(200, { ...(hit.payload as object), cached: true });
    }
  }

  // Short correlation id so a shopper-visible failure can be traced straight
  // to its log line.
  const reqId = crypto.randomUUID().slice(0, 8);
  const t0 = Date.now();

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // Single-product lookup (PDP)
    if (slug) {
      // Read the indexed snapshot first (fast); fall back to the heavy live
      // view only when the snapshot has no row for this slug.
      const lookup = (source: string) =>
        supabase
          .from(source)
          .select("*")
          .eq("slug", slug)
          .eq("status", "publish")
          .in("catalog_visibility", ["visible", "catalog"])
          .limit(1)
          .maybeSingle();
      let { data, error } = await lookup(SNAPSHOT_TABLE);
      if (error || !data) ({ data, error } = await lookup(LIVE_VIEW));
      if (error) throw error;
      // PDP is reachable for any published, in-stock product — even if it is
      // only in `uncategorized`. Browse listings hide uncategorized-only
      // products elsewhere, but direct links / search must still resolve.
      const isInStock = data?.stock_status !== "outofstock";
      const visible = data && isInStock ? data : null;
      const payload = { product: visible, products: visible ? [visible] : [], elapsed_ms: Date.now() - t0, source: "db" };
      cachePut(cacheKey, payload);
      return json(200, payload);
    }

    // Category resolution → slug list. Strict Woo-only: we resolve the URL
    // slug against `woo_categories` and match against Woo's own
    // `category_slugs` on the product. No overrides, no derived slugs, no
    // manual assignments.
    let slugFilter: string[] | null = null;
    let resolvedCategory: { id: number; slug: string; name: string; product_count: number; descendant_product_count: number } | null = null;
    if (categoriesList.length) {
      const set = new Set<string>(categoriesList);
      if (includeChildren) {
        const { data: cats } = await supabase
          .from("woo_categories")
          .select("id,slug")
          .in("slug", categoriesList)
          .abortSignal(AbortSignal.timeout(5_000));
        const ids = (cats ?? []).map((c) => c.id);
        if (ids.length) {
          const { data: descs } = await supabase
            .from("woo_categories")
            .select("slug")
            .overlaps("ancestor_ids", ids)
            .abortSignal(AbortSignal.timeout(5_000));
          for (const d of descs ?? []) set.add(d.slug);
        }
      }
      slugFilter = Array.from(set);
    } else if (category) {
      const { data: cat, error: cErr } = await supabase
        .from("woo_categories")
        .select("id,slug,name,product_count,descendant_product_count")
        .eq("slug", category)
        .maybeSingle()
        .abortSignal(AbortSignal.timeout(5_000));
      if (cErr) throw cErr;
      if (cat) {
        resolvedCategory = cat;
        slugFilter = [cat.slug];
        if (includeChildren) {
          const { data: descendants } = await supabase
            .from("woo_categories")
            .select("slug")
            .contains("ancestor_ids", [cat.id])
            .abortSignal(AbortSignal.timeout(5_000));
          if (descendants?.length) {
            slugFilter = [cat.slug, ...descendants.map((d) => d.slug)];
          }
        }
      } else {
        // Strict Woo mode: URL slug does not correspond to any Woo category
        // → nothing to show. This intentionally hides editorial/derived
        // routes so the storefront only surfaces real Woo taxonomy.
        const empty = { products: [], total: 0, page, per_page: perPage, elapsed_ms: Date.now() - t0, source: "db", category: null };
        cachePut(cacheKey, empty);
        return json(200, empty);
      }
    }

    // If the requested category itself is a hidden builder category, return
    // empty — these only exist for the bouquet builder pool.
    if (slugFilter && slugFilter.every((s) => HIDDEN_BUILDER_SLUGS.includes(s))) {
      const empty = { products: [], total: 0, page, per_page: perPage, elapsed_ms: Date.now() - t0, source: "db", category: null };
      cachePut(cacheKey, empty);
      return json(200, empty);
    }

    // Decide whether we need an exact count. For pure category/global browses
    // we can use the precomputed count from woo_categories (or skip). For
    // filtered queries we now ask Postgres for an EXACT count so the
    // "Showing X of Y" text always matches what the user actually filtered.
    const hasExtraFilters =
      featured || onSale || !!search || inStockOnly ||
      minPrice != null || maxPrice != null ||
      Object.keys(facetParams).length > 0;
    // Exact counts on the wide storefront view with array-overlap filters
    // are what trips Postgres statement_timeout under load (Warp "Thread
    // killed by timeout manager" → 502 at the edge). Use a planner-estimate
    // count instead — "Showing X of ~Y" is acceptable for filtered browses
    // and keeps the query on a hot index path.
    const countMode: "exact" | "planned" | undefined = hasExtraFilters ? "planned" : undefined;

    // Ranked full-text search. Resolve the best-matching product ids first
    // (relevance ranking, typo tolerance, matches on category / theme /
    // character / colour / SKU) and then apply the normal storefront filters
    // to that set so facets, price and category filters keep working.
    let rankedIds: string[] | null = null;
    let searchUsed: string | null = null;
    let rankFailed = false;
    if (search) {
      const attempts = [expandSearchQuery(search), ...fallbackQueries(search)];
      for (const attempt of attempts) {
        const { data: ranked, error: rankErr } = await supabase.rpc("search_product_ids", {
          q: attempt,
          max_results: SEARCH_MAX_RESULTS,
        });
        if (rankErr) {
          console.error("[products-list] search rpc failed:", rankErr.message);
          rankFailed = true;
          break;
        }
        const ids = ((ranked ?? []) as { id: string }[]).map((r) => r.id);
        if (ids.length > 0) {
          rankedIds = ids;
          searchUsed = attempt;
          break;
        }
      }
      if (!rankFailed && (!rankedIds || rankedIds.length === 0)) {
        const empty = {
          products: [], total: 0, page, per_page: perPage, total_pages: 0,
          category: resolvedCategory, elapsed_ms: Date.now() - t0,
          source: "db", count_mode: "exact", search_used: null,
        };
        cachePut(cacheKey, empty);
        return json(200, empty);
      }
    }

    // When the ranked match set is available we resolve the full filtered set
    // of ids first (in URL-safe chunks) and paginate that, so broad searches
    // report a correct total and stay pageable past the first page.
    const idSetSearch = !!rankedIds;
    const browsingRealCategory =
      slugFilter && slugFilter.some((s) => !HIDDEN_BUILDER_SLUGS.includes(s));
    const relevanceSearch = idSetSearch;
    let relevanceTotal = 0;

    const listSource = await resolveListSource(supabase);

    const buildQuery = (select: string, withCount: boolean) => {
    let q = supabase
      .from(listSource)
      .select(
        select,
        withCount && countMode ? { count: countMode } : undefined,
      )
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"])
      .neq("stock_status", "outofstock")
      .not("hidden_from_filters", "is", true);



    if (slugFilter) {
      // Strict Woo: match ONLY the product's Woo category_slugs.
      q = q.overlaps("category_slugs", slugFilter);
    }
    // Hide builder-only products from storefront grids/search — but only
    // when the shopper isn't explicitly browsing a real storefront category.
    // Many products live in BOTH a builder pool (e.g. balloon-numbers-toppers)
    // AND a real storefront category (e.g. number-balloons); those should
    // appear when the shopper opens the storefront category.
    if (!browsingRealCategory) {
      q = q.not("category_slugs", "ov", `{${HIDDEN_BUILDER_SLUGS.join(",")}}`);
    }
    if (featured) q = q.eq("featured", true);
    if (onSale) q = q.eq("on_sale", true);
    if (saleHub) q = q.eq("on_sale", true);
    if (inStockOnly) q = q.eq("stock_status", "instock");
    if (!rankedIds && search) {
      // Ranking unavailable (RPC error) → fall back to the previous tokenized
      // name/SKU matching so search still returns products.
      for (const tok of search.split(/\s+/).filter(Boolean).slice(0, 6)) {
        const safe = pgSearchTerm(tok);
        if (!safe) continue;
        q = q.or(`name.ilike.%${safe}%,sku.ilike.%${safe}%`);
      }
    }

    if (minPrice != null && !Number.isNaN(minPrice)) q = q.gte("price", minPrice);
    if (maxPrice != null && !Number.isNaN(maxPrice)) q = q.lte("price", maxPrice);
    for (const [key, vals] of Object.entries(facetParams)) {
      if (ARRAY_FACETS.includes(key)) {
        if (key === "size_norm") {
          // Variation-aware: a product matches if EITHER its parent
          // size_norm OR any of its variation_sizes overlaps.
          const list = pgList(vals);
          q = q.or(
            `size_norm.ov.{${list}},variation_sizes.ov.{${list}}`,
          );
        } else if (FACET_CLEAN_COLUMN[key]) {
          // Match the legacy array column OR the normalized clean column.
          const list = pgList(vals);
          const cleanCol = FACET_CLEAN_COLUMN[key];
          const inList = pgList(vals);
          q = q.or(`${key}.ov.{${list}},${cleanCol}.in.(${inList})`);
        } else {
          q = q.overlaps(key, vals);
        }
      } else if (key === "pack_count") {
        q = q.in(key, vals.map((v) => Number(v)).filter((n) => !Number.isNaN(n)));
      } else if (key === "department") {
        // Virtual facet — the normalized primary category column.
        q = q.in("clean_primary_category", vals);
      } else if (SCALAR_FACET_CLEAN_COLUMN[key]) {
        const cleanCol = SCALAR_FACET_CLEAN_COLUMN[key];
        const inList = pgList(vals);
        q = q.or(`${key}.in.(${inList}),${cleanCol}.in.(${inList})`);
      } else {
        q = q.in(key, vals);
      }
    }

    switch (sort) {
      case "newest":
        q = q.order("date_created", { ascending: false, nullsFirst: false });
        break;
      case "price_asc":
        q = q.order("price", { ascending: true, nullsFirst: false });
        break;
      case "price_desc":
        q = q.order("price", { ascending: false, nullsFirst: false });
        break;
      case "name_asc":
        q = q.order("name", { ascending: true });
        break;
      case "name_desc":
        q = q.order("name", { ascending: false });
        break;
      case "in_stock":
        // 'instock' sorts before 'outofstock' alphabetically — ascending puts in-stock first
        q = q.order("stock_status", { ascending: true, nullsFirst: false })
             .order("total_sales", { ascending: false, nullsFirst: false });
        break;
      case "on_sale":
        q = q.order("on_sale", { ascending: false })
             .order("total_sales", { ascending: false, nullsFirst: false });
        break;
      case "updated":
        q = q.order("date_modified", { ascending: false, nullsFirst: false });
        break;
      case "best_sellers":
        q = q.order("total_sales", { ascending: false, nullsFirst: false });
        break;
      case "featured":
        q = q.order("featured", { ascending: false })
             .order("stock_status", { ascending: true, nullsFirst: false })
             .order("date_created", { ascending: false, nullsFirst: false });
        break;
      case "popular":
      default:
        q = q.order("total_sales", { ascending: false, nullsFirst: false })
             .order("date_created", { ascending: false, nullsFirst: false });
    }
      return q;
    };

    // Compare rows for the search path, where ordering happens in memory over
    // the resolved match set. Relevance sorts keep the database rank order.
    const num = (v: unknown) => (v == null ? 0 : Number(v) || 0);
    const time = (v: unknown) => (v ? Date.parse(String(v)) || 0 : 0);
    const searchCmp = (a: any, b: any): number => {
      switch (sort) {
        case "newest": return time(b.date_created) - time(a.date_created);
        case "price_asc": return num(a.price) - num(b.price);
        case "price_desc": return num(b.price) - num(a.price);
        case "name_asc": return String(a.name ?? "").localeCompare(String(b.name ?? ""));
        case "name_desc": return String(b.name ?? "").localeCompare(String(a.name ?? ""));
        case "in_stock":
          return (a.stock_status === "instock" ? 0 : 1) - (b.stock_status === "instock" ? 0 : 1)
            || num(b.total_sales) - num(a.total_sales);
        case "on_sale":
          return (b.on_sale ? 1 : 0) - (a.on_sale ? 1 : 0) || num(b.total_sales) - num(a.total_sales);
        case "updated": return time(b.date_modified) - time(a.date_modified);
        case "best_sellers": return num(b.total_sales) - num(a.total_sales);
        default: return 0; // relevance order from the ranking function
      }
    };

    let data, error, count;
    if (idSetSearch) {
      // Resolve the filtered match set in chunks small enough to keep each
      // PostgREST request URL well inside limits (1000 uuids in one `in()`
      // filter produces a ~37 KB URL and is rejected as a Bad Request).
      const CHUNK = 120;
      const chunks: string[][] = [];
      for (let i = 0; i < rankedIds!.length; i += CHUNK) {
        chunks.push(rankedIds!.slice(i, i + CHUNK));
      }
      const rankOf = new Map(rankedIds!.map((id, i) => [id, i]));
      try {
        const results = await Promise.all(
          chunks.map(async (chunk) => {
            const cq = buildQuery(SEARCH_LIGHT_FIELDS, false).in("id", chunk).limit(CHUNK);
            const ab = new AbortController();
            const t = setTimeout(() => ab.abort(), QUERY_TIMEOUT_MS);
            try {
              const { data: rows, error: err } = await cq.abortSignal(ab.signal);
              if (err) throw err;
              return (rows ?? []) as any[];
            } finally {
              clearTimeout(t);
            }
          }),
        );
        const rows = results.flat();
        rows.sort((a, b) => searchCmp(a, b) || (rankOf.get(a.id) ?? 0) - (rankOf.get(b.id) ?? 0));
        data = rows;
      } catch (e) {
        error = e as any;
      }
    } else {
    const q = buildQuery(SELECT_FIELDS, true)
      .range((page - 1) * perPage, (page - 1) * perPage + perPage - 1);
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), QUERY_TIMEOUT_MS);
    try {
      ({ data, error, count } = await q.abortSignal(abort.signal));
    } finally {
      clearTimeout(timer);
    }
    // Retry once on transient DB errors (timeout/abort/connection reset)
    // before falling through to the stale-cache path. A single fast retry
    // absorbs the brief upstream blips (Cloudflare 522, pooled-connection
    // resets) that were surfacing to shoppers as "temporarily unavailable".
    if (error && isTransientBackendError((error as any).message ?? String(error))) {
      const retryAbort = new AbortController();
      // Fresh, slightly wider budget: the first attempt has usually warmed
      // the caches, so a brief slow moment shouldn't blank the grid.
      const retryTimer = setTimeout(() => retryAbort.abort(), Math.round(QUERY_TIMEOUT_MS * 1.5));
      try {
        ({ data, error, count } = await q.abortSignal(retryAbort.signal));
      } catch (retryErr) {
        error = retryErr as any;
      } finally {
        clearTimeout(retryTimer);
      }
    }
    }
    if (error) {
      // Postgrest returns a 416-style "Requested range not satisfiable" when
      // page * perPage exceeds the row count. Treat that as an empty page
      // instead of a 500.
      const code = (error as any).code;
      if (code === "PGRST103") {
        const payload = {
          products: [],
          total: count ?? 0,
          page,
          per_page: perPage,
          total_pages: Math.ceil((count ?? 0) / perPage),
          category: resolvedCategory,
          elapsed_ms: Date.now() - t0,
          source: "db",
          count_mode: countMode ?? (resolvedCategory ? "precomputed" : "none"),
        };
        cachePut(cacheKey, payload);
        return json(200, payload);
      }
      throw error;
    }
    let productRows: any[] = data ?? [];
    if (relevanceSearch) {
      const ordered = (productRows as { id: string }[]).map((r) => r.id);
      relevanceTotal = ordered.length;
      const pageIds = ordered.slice((page - 1) * perPage, (page - 1) * perPage + perPage);
      if (pageIds.length === 0) {
        productRows = [];
      } else {
        const { data: rows2, error: err2 } = await supabase
          .from(listSource)
          .select(SELECT_FIELDS)
          .in("id", pageIds)
          .abortSignal(AbortSignal.timeout(8_000));
        if (err2) throw err2;
        const byId = new Map((rows2 ?? []).map((r: any) => [r.id, r]));
        productRows = pageIds.map((id) => byId.get(id)).filter(Boolean);
      }
    }
    const merged = productRows;


    // Always run a head-only exact count that mirrors the row query's
    // visibility filters — including the builder-only category exclusion —
    // so "Showing X of Y" matches the actual storefront grid. Precomputed
    // category counts can't be trusted here because they still include the
    // hidden builder products (toppers, weights, latex, etc.).
    let total = relevanceSearch ? relevanceTotal : (count ?? 0);
    if (!hasExtraFilters) {
      // Prefer the precomputed category count when we're browsing a single
      // real Woo category with no extra filters. It's already maintained by
      // `recompute_category_counts()` and avoids a second wide scan.
      if (
        resolvedCategory &&
        slugFilter &&
        slugFilter.length === (includeChildren ? slugFilter.length : 1) &&
        browsingRealCategory
      ) {
        total = includeChildren
          ? (resolvedCategory.descendant_product_count ?? resolvedCategory.product_count ?? 0)
          : (resolvedCategory.product_count ?? 0);
      } else {
      const headKey = JSON.stringify({
        slugFilter,
        browsingRealCategory,
      });
      const hcHit = HEAD_COUNT_CACHE.get(headKey);
      if (hcHit && Date.now() - hcHit.at < HEAD_TTL_MS) {
        total = hcHit.count;
      } else {
      let hq = supabase
        .from(listSource)
        .select("id", { count: "exact", head: true })
        .eq("status", "publish")
        .in("catalog_visibility", ["visible", "catalog"])
        .neq("stock_status", "outofstock")
        .not("hidden_from_filters", "is", true);
      if (!browsingRealCategory) {
        hq = hq.not("category_slugs", "ov", `{${HIDDEN_BUILDER_SLUGS.join(",")}}`);
      }
      if (slugFilter) hq = hq.overlaps("category_slugs", slugFilter);
      const headAbort = new AbortController();
      const headTimer = setTimeout(() => headAbort.abort(), 4_000);
      let headCount: number | null = null;
      try {
        ({ count: headCount } = await hq.abortSignal(headAbort.signal));
      } catch {
        headCount = productRows.length; // fall back; UI still renders
      } finally {
        clearTimeout(headTimer);
      }
      total = headCount ?? 0;
      headCountPut(headKey, total);
      }
      }
    }

    // Guard against planner-estimate skew from `count=planned`. The estimate
    // can under- or over-report actual matches, which would either hide the
    // "next" page (stranding shoppers on page 1) or render empty trailing
    // pages. Clamp using what we actually returned this page:
    //   - if we returned a full page, there might be more → ensure at least
    //     one more page exists so pagination stays reachable.
    //   - if we returned a short/last page, we know the true tail exactly.
    if (hasExtraFilters && !relevanceSearch) {
      const seen = (page - 1) * perPage + productRows.length;
      if (productRows.length < perPage) {
        total = seen;
      } else {
        total = Math.max(total, seen + 1);
      }
    }

    const totalCombined = total;

    // Final pagination guard. Counts can come from precomputed category totals
    // or a planner estimate, either of which may over-report and offer a
    // "next" page that renders nothing. If this page came back short, it is
    // the last page — never advertise anything past it.
    let totalPages = totalCombined ? Math.ceil(totalCombined / perPage) : 0;
    if (merged.length < perPage) totalPages = Math.min(totalPages, page);

    const payload = {
      products: merged,
      total: totalCombined,
      page,
      per_page: perPage,
      total_pages: totalPages,
      category: resolvedCategory,
      elapsed_ms: Date.now() - t0,
      source: "db",
      count_mode: countMode ?? (resolvedCategory ? "precomputed" : "none"),
      search_used: searchUsed,

    };
    // Log the shape of the request only, never the shopper-typed search or filter text.
    console.log(`[products-list] ${reqId} ${search ? "search" : slug ? "product" : "list"} p${page} → ${payload.products.length}/${payload.total} in ${payload.elapsed_ms}ms`);

    cachePut(cacheKey, payload);
    return json(200, payload);
  } catch (err) {
    const rawMessage =
      err instanceof Error
        ? err.message
        : typeof err === "object" && err !== null
          ? JSON.stringify(err)
          : String(err);
    const message = safeErrorMessage(rawMessage);
    console.error(`[products-list] ${reqId} error:`, message, cacheKey);
    // Stale-cache fallback: prefer serving a slightly-old good payload over
    // an empty grid. Applies to both transient DB timeouts and unexpected
    // errors so the storefront stays browsable while the backend recovers.
    const stale = CACHE.get(cacheKey);
    if (stale && Date.now() - stale.at < STALE_FALLBACK_MS) {
      return json(
        200,
        { ...(stale.payload as object), cached: true, stale: true },
        { "Cache-Control": "no-store" },
      );
    }
    if (isTransientBackendError(rawMessage)) {
      return json(
        200,
        {
          error: message,
          request_id: reqId,

          transient: true,
          products: [],
          total: 0,
          page,
          per_page: perPage,
          total_pages: 0,
          elapsed_ms: Date.now() - t0,
          source: "db",
        },
        {
          "Cache-Control": "no-store",
          "Retry-After": "5",
          "x-request-id": reqId,
        },
      );
    }
    return json(
      500,
      { error: message, request_id: reqId, products: [], total: 0 },
      { "x-request-id": reqId, "Cache-Control": "no-store" },
    );

  }
};

Deno.serve(async (req) => {
  const res = await handle(req);
  // Forced refreshes must never be served from (or stored in) any cache.
  if (new URL(req.url).searchParams.get("refresh") === "1") res.headers.set("Cache-Control", "no-store");
  return res;
});
