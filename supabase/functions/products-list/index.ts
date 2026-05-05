import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const json = (status: number, body: unknown, extra?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      // Browser + CDN caching for fast repeat category clicks
      "Cache-Control": "public, max-age=30, s-maxage=120, stale-while-revalidate=600",
      ...(extra ?? {}),
    },
  });

// Memory cache (per edge instance) for hot category queries
type CacheEntry = { at: number; payload: unknown };
const CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60_000;

const SELECT_FIELDS =
  "id,woo_id,name,slug,product_type,stock_status,price,regular_price,sale_price,on_sale,featured,main_image_url,main_image_alt,category_ids,category_slugs,category_names,category_paths,primary_category_id,primary_category_slug,date_created,size_norm,color_family,color_exact,balloon_type";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = new URL(req.url);
  const params = url.searchParams;
  const slug = (params.get("slug") || "").toLowerCase().trim();
  const category = (params.get("category") || "").toLowerCase().trim();
  // categories=foo,bar,baz → match any (used for editorial roll-ups like
  // /shop/balloons which spans many Woo subcategories).
  const categoriesRaw = (params.get("categories") || "").toLowerCase().trim();
  const categoriesList = categoriesRaw
    ? categoriesRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : [];
  const includeChildren = params.get("include_children") === "1";
  const featured = params.get("featured") === "1";
  const onSale = params.get("on_sale") === "1";
  const search = (params.get("search") || "").trim();
  const sort = params.get("sort") || "popular"; // popular | newest | price_asc | price_desc
  const page = Math.max(1, parseInt(params.get("page") || "1", 10));
  const perPage = Math.min(200, Math.max(1, parseInt(params.get("per_page") || "18", 10)));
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

  const cacheKey = JSON.stringify({ slug, category, includeChildren, featured, onSale, search, sort, page, perPage, facetParams, minPrice, maxPrice });
  const cacheKey2 = JSON.stringify({ slug, category, categoriesList, includeChildren, featured, onSale, search, sort, page, perPage, facetParams, minPrice, maxPrice });
  if (!refresh) {
    const hit = CACHE.get(cacheKey2);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return json(200, { ...(hit.payload as object), cached: true });
    }
  }

  const t0 = Date.now();
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // Single-product lookup (PDP)
    if (slug) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      const payload = { product: data ?? null, products: data ? [data] : [], elapsed_ms: Date.now() - t0, source: "db" };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }

    // Category resolution → slug list
    let slugFilter: string[] | null = null;
    let resolvedCategory: { id: number; slug: string; name: string; product_count: number; descendant_product_count: number } | null = null;
    if (categoriesList.length) {
      // Multi-category roll-up. Expand each to include descendants when requested.
      const set = new Set<string>(categoriesList);
      if (includeChildren) {
        const { data: cats } = await supabase
          .from("woo_categories")
          .select("id,slug")
          .in("slug", categoriesList);
        const ids = (cats ?? []).map((c) => c.id);
        if (ids.length) {
          const { data: descs } = await supabase
            .from("woo_categories")
            .select("slug,ancestor_ids");
          for (const d of descs ?? []) {
            if ((d.ancestor_ids ?? []).some((aid: number) => ids.includes(aid))) set.add(d.slug);
          }
        }
      }
      slugFilter = Array.from(set);
    } else if (category) {
      const { data: cat, error: cErr } = await supabase
        .from("woo_categories")
        .select("id,slug,name,product_count,descendant_product_count")
        .eq("slug", category)
        .maybeSingle();
      if (cErr) throw cErr;
      if (cat) {
        resolvedCategory = cat;
        slugFilter = [cat.slug];
        if (includeChildren) {
          const { data: descendants } = await supabase
            .from("woo_categories")
            .select("slug")
            .contains("ancestor_ids", [cat.id]);
          if (descendants?.length) {
            slugFilter = [cat.slug, ...descendants.map((d) => d.slug)];
          }
        }
      } else {
        // unknown category — return empty fast
        const empty = { products: [], total: 0, page, per_page: perPage, elapsed_ms: Date.now() - t0, source: "db", category: null };
        CACHE.set(cacheKey2, { at: Date.now(), payload: empty });
        return json(200, empty);
      }
    }

    // Decide whether we need an exact count. For pure category/global browses
    // we can use the precomputed count from woo_categories (or skip). For
    // filtered queries an estimated count is plenty for pagination.
    const hasExtraFilters =
      featured || onSale || !!search ||
      minPrice != null || maxPrice != null ||
      Object.keys(facetParams).length > 0;
    const countMode: "exact" | "planned" | undefined = hasExtraFilters ? "planned" : undefined;

    let q = supabase
      .from("products")
      .select(SELECT_FIELDS, countMode ? { count: countMode } : undefined)
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"]);

    if (slugFilter) q = q.overlaps("category_slugs", slugFilter);
    if (featured) q = q.eq("featured", true);
    if (onSale) q = q.eq("on_sale", true);
    if (search) {
      // Match on product name OR sku (case-insensitive)
      const escaped = search.replace(/[,()]/g, " ").trim();
      q = q.or(`name.ilike.%${escaped}%,sku.ilike.%${escaped}%`);
    }
    if (minPrice != null && !Number.isNaN(minPrice)) q = q.gte("price", minPrice);
    if (maxPrice != null && !Number.isNaN(maxPrice)) q = q.lte("price", maxPrice);
    for (const [key, vals] of Object.entries(facetParams)) {
      if (ARRAY_FACETS.includes(key)) {
        q = q.overlaps(key, vals);
      } else if (key === "pack_count") {
        q = q.in(key, vals.map((v) => Number(v)).filter((n) => !Number.isNaN(n)));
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

    const from = (page - 1) * perPage;
    const to = from + perPage - 1;
    q = q.range(from, to);

    const { data, error, count } = await q;
    if (error) throw error;

    // Prefer precomputed category counts when available; fall back to a
    // head-only exact count if precomputed values are missing/stale.
    let total = count ?? 0;
    if (!hasExtraFilters && resolvedCategory) {
      const pre = includeChildren
        ? (resolvedCategory.descendant_product_count || resolvedCategory.product_count)
        : resolvedCategory.product_count;
      if (pre && pre > 0) {
        total = pre;
      } else {
        let hq = supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("status", "publish")
          .in("catalog_visibility", ["visible", "catalog"])
          .overlaps("category_slugs", slugFilter!);
        const { count: headCount } = await hq;
        total = headCount ?? 0;
      }
    } else if (!hasExtraFilters && !resolvedCategory && !slugFilter) {
      // Global shop — single head-only exact count (no row payload, fast).
      const { count: headCount } = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("status", "publish")
        .in("catalog_visibility", ["visible", "catalog"]);
      total = headCount ?? 0;
    } else if (!hasExtraFilters && slugFilter && !resolvedCategory) {
      // Multi-slug roll-up (editorial top-level) — head-only exact count.
      const { count: headCount } = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("status", "publish")
        .in("catalog_visibility", ["visible", "catalog"])
        .overlaps("category_slugs", slugFilter);
      total = headCount ?? 0;
    }

    const payload = {
      products: data ?? [],
      total,
      page,
      per_page: perPage,
      total_pages: total ? Math.ceil(total / perPage) : 0,
      category: resolvedCategory,
      elapsed_ms: Date.now() - t0,
      source: "db",
      count_mode: countMode ?? (resolvedCategory ? "precomputed" : "none"),
    };
    console.log(`[products-list] ${cacheKey} → ${payload.products.length}/${payload.total} in ${payload.elapsed_ms}ms`);
    CACHE.set(cacheKey2, { at: Date.now(), payload });
    return json(200, payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[products-list] error:", message);
    return json(500, { error: message, products: [], total: 0 });
  }
});