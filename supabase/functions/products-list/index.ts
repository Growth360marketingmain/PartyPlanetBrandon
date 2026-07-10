import { createClient } from "npm:@supabase/supabase-js@2";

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
      // Short cache so Woo edits (stock, price, category assignments) surface
      // within seconds. Webhooks refresh the DB immediately; this just keeps
      // the storefront from serving multi-minute-old counts.
      "Cache-Control": "public, max-age=15, s-maxage=15, stale-while-revalidate=60",
      ...(extra ?? {}),
    },
  });

// Memory cache (per edge instance) for hot category queries
type CacheEntry = { at: number; payload: unknown };
const CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15_000;

// Approved virtual groups change rarely — cache the full list per edge instance.
let VG_CACHE: { at: number; rows: any[] } | null = null;
const VG_TTL_MS = 5 * 60_000;

// Head-count cache keyed by scope signature (category filters + dept).
const HEAD_COUNT_CACHE = new Map<string, { at: number; count: number }>();
const HEAD_TTL_MS = 15_000;

const SELECT_FIELDS =
  "id,woo_id,name,slug,product_type,stock_status,stock_quantity,manage_stock,backorders,price,regular_price,sale_price,on_sale,featured,main_image_url,main_image_alt,category_ids,category_slugs,category_names,category_paths,primary_category_id,primary_category_slug,date_created,size_norm,variation_sizes,color_family,color_exact,balloon_type,clean_primary_category,clean_subcategory,clean_product_type,clean_color_family,clean_theme,clean_occasion,clean_character,clean_holiday,clean_balloon_type,clean_balloon_size,clean_audience,clean_pack_size";

// Phase 2: top-level shop URL slug → normalized primary department.
// When the URL maps to a department, we filter on `clean_primary_category`
// (normalized taxonomy from products_clean) instead of trusting Woo's
// often-messy category assignments.
const DEPARTMENT_MAP: Record<string, string> = {
  balloons: "Balloons",
  costumes: "Costumes",
  tableware: "Tableware",
  "themes-occasions": "Themes & Occasions",
  seasonal: "Seasonal & Holiday",
  "seasonal-holiday": "Seasonal & Holiday",
  holidays: "Seasonal & Holiday",
  "party-supplies": "Party Supplies",
};

// Costume subcategories (mens/womens/kids) are effectively empty in Woo — the
// entire 1,100+ costume catalog sits directly on the parent "Costumes"
// category. Route these URLs by scoping to the Costumes department and then
// filtering by name/audience keywords so shoppers actually see products.
const COSTUME_AUDIENCE_FILTERS: Record<
  string,
  { include: string; exclude?: string }
> = {
  "kids-costumes": {
    include:
      "\\y(kid|kids|child|children|childs|toddler|infant|baby|boy|boys|girl|girls|teen|youth|junior|jr)\\y",
  },
  "mens-costumes": {
    include:
      "\\y(men|mens|man|male|males|guy|guys|dad|father|husband|groom|king|prince|mr|sir|gentleman)\\y",
    exclude:
      "\\y(women|womens|woman|lady|ladies|female|girl|girls|kid|kids|child|children|childs|toddler|infant|baby)\\y",
  },
  "womens-costumes": {
    include:
      "\\y(women|womens|woman|lady|ladies|female|miss|mrs|queen|princess|bride|mom|mother|goddess|witch|nurse|flapper)\\y",
    exclude:
      "\\y(kid|kids|child|children|childs|toddler|infant|baby|girl|girls|boy|boys)\\y",
  },
};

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

const TIER_SLUGS = new Set(["standard", "super-shape", "jumbo", "jumbo-plus", "airloonz-airwalker"]);
// Shape-leaf slugs are derived from product names (Anagram brand shapes).
// They may not exist as Woo categories but are valid storefront filters.
const DERIVED_LEAF_SLUGS = new Set(["orbz", "cubez", "diamondz"]);

// ---------- approved virtual-group helpers ----------

// Fetch approved virtual groups (with options) that overlap the given category
// slugs. If slugFilter is null, returns all approved groups.
async function fetchApprovedVirtualGroups(
  supabase: any,
  slugFilter: string[] | null,
): Promise<any[]> {
  let all: any[];
  if (VG_CACHE && Date.now() - VG_CACHE.at < VG_TTL_MS) {
    all = VG_CACHE.rows;
  } else {
    const { data, error } = await supabase
      .from("virtual_product_groups")
      .select("id, display_name, slug, image_url, primary_category_slugs, effective_category_slugs, product_type, grouping_type, virtual_product_options(*)")
      .eq("approved", true)
      .order("display_name", { ascending: true });
    if (error) throw error;
    all = data ?? [];
    VG_CACHE = { at: Date.now(), rows: all };
  }
  if (!slugFilter) return all;
  const want = new Set(slugFilter.map((s) => s.toLowerCase()));
  return all.filter((g: any) => {
    const cats = [
      ...(g.primary_category_slugs ?? []),
      ...(g.effective_category_slugs ?? []),
    ].map((s: string) => String(s).toLowerCase());
    return cats.some((c: string) => want.has(c));
  });
}

// Map an approved virtual group into a row shape compatible with the
// front-end product listing renderer.
function virtualGroupToListRow(g: any): any {
  const opts: any[] = Array.isArray(g.virtual_product_options) ? g.virtual_product_options : [];
  const sortedOpts = opts.slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const sizeLabels = sortedOpts.map((o) => o.option_label).filter(Boolean);
  const prices = sortedOpts.map((o) => Number(o.price ?? 0)).filter((n) => n > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const onSale = sortedOpts.some((o) => o.sale_price != null);
  const inStock = sortedOpts.some((o) => o.stock_status !== "outofstock");
  return {
    // Use a synthetic id namespace so the list grid never collides with real
    // products. The frontend treats this row as a "virtual group" link.
    id: `vg:${g.id}`,
    woo_id: 0,
    name: g.display_name,
    slug: g.slug,
    product_type: "virtual_group",
    stock_status: inStock ? "instock" : "outofstock",
    stock_quantity: sortedOpts.reduce(
      (acc, o) =>
        typeof o.stock_quantity === "number" && o.stock_status !== "outofstock"
          ? acc + Math.max(0, o.stock_quantity)
          : acc,
      0,
    ) || null,
    manage_stock: sortedOpts.some((o: any) => typeof o.stock_quantity === "number"),
    backorders: null,
    price: minPrice,
    regular_price: minPrice,
    sale_price: onSale ? Math.min(...sortedOpts.map((o) => Number(o.sale_price ?? Infinity))) : null,
    on_sale: onSale,
    featured: false,
    main_image_url: g.image_url,
    main_image_alt: g.display_name,
    category_ids: [],
    category_slugs: g.effective_category_slugs ?? [],
    category_names: [],
    category_paths: [],
    primary_category_id: null,
    primary_category_slug: (g.primary_category_slugs ?? [])[0] ?? null,
    date_created: null,
    size_norm: sizeLabels,
    color_family: [],
    color_exact: [],
    balloon_type: null,
    is_virtual_group: true,
    virtual_group_id: g.id,
  };
}

// Build a synthetic "product" payload for a virtual group, used on the PDP.
function virtualGroupToProduct(g: any): any {
  const opts: any[] = Array.isArray(g.virtual_product_options) ? g.virtual_product_options : [];
  const sortedOpts = opts.slice().sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const prices = sortedOpts.map((o) => Number(o.price ?? 0)).filter((n) => n > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const inStock = sortedOpts.some((o) => o.stock_status !== "outofstock");
  return {
    id: `vg:${g.id}`,
    woo_id: 0,
    name: g.display_name,
    slug: g.slug,
    product_type: "virtual_group",
    stock_status: inStock ? "instock" : "outofstock",
    stock_quantity: sortedOpts.reduce(
      (acc, o) =>
        typeof o.stock_quantity === "number" && o.stock_status !== "outofstock"
          ? acc + Math.max(0, o.stock_quantity)
          : acc,
      0,
    ) || null,
    manage_stock: sortedOpts.some((o: any) => typeof o.stock_quantity === "number"),
    backorders: null,
    price: minPrice,
    regular_price: minPrice,
    sale_price: null,
    on_sale: false,
    featured: false,
    short_description: "",
    main_image_url: g.image_url,
    main_image_alt: g.display_name,
    category_ids: [],
    category_slugs: g.effective_category_slugs ?? [],
    category_names: [],
    category_paths: [],
    primary_category_id: null,
    primary_category_slug: (g.primary_category_slugs ?? [])[0] ?? null,
    is_virtual_group: true,
    virtual_group: {
      id: g.id,
      display_name: g.display_name,
      grouping_type: g.grouping_type,
      image_url: g.image_url,
      options: sortedOpts.map((o: any) => ({
        id: o.id,
        option_type: o.option_type,
        option_label: o.option_label,
        position: o.position ?? 0,
        woo_product_id: o.woo_product_id,
        woo_variation_id: o.woo_variation_id,
        sku: o.sku,
        price: o.price,
        sale_price: o.sale_price,
        stock_status: o.stock_status,
        stock_quantity: o.stock_quantity,
        image_url: o.image_url,
        source_product_title: o.source_product_title,
        source_type: o.source_type,
      })),
    },
    full_payload: null,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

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
      // Try virtual group first — its slug namespace is decided by admin.
      {
        const { data: g } = await supabase
          .from("virtual_product_groups")
          .select("id, display_name, slug, image_url, primary_category_slugs, effective_category_slugs, product_type, grouping_type, virtual_product_options(*)")
          .eq("slug", slug)
          .eq("approved", true)
          .maybeSingle();
        if (g) {
          const product = virtualGroupToProduct(g);
          const payload = { product, products: [product], elapsed_ms: Date.now() - t0, source: "db", virtual: true };
          CACHE.set(cacheKey, { at: Date.now(), payload });
          return json(200, payload);
        }
      }
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .eq("status", "publish")
        .in("catalog_visibility", ["visible", "catalog"])
        .maybeSingle();
      if (error) throw error;
      // PDP is reachable for any published, in-stock product — even if it is
      // only in `uncategorized`. Browse listings hide uncategorized-only
      // products elsewhere, but direct links / search must still resolve.
      const isInStock = data?.stock_status !== "outofstock";
      const visible = data && isInStock ? data : null;
      const payload = { product: visible, products: visible ? [visible] : [], elapsed_ms: Date.now() - t0, source: "db" };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }

    // Category resolution → slug list
    let slugFilter: string[] | null = null;
    let resolvedCategory: { id: number; slug: string; name: string; product_count: number; descendant_product_count: number } | null = null;
    // Phase 3: per-category sub drill-down overrides. When the URL slug
    // maps to a row in `category_slug_overrides`, we apply its clean
    // taxonomy filters on top of (or instead of) the Woo slug match.
    let slugOverride: any = null;
    // Parallelize the slug-override lookup with the primary category
    // resolution — they only depend on the URL slug and are independent.
    const slugOverridePromise = category
      ? supabase
          .from("category_slug_overrides")
          .select("*")
          .eq("url_slug", category)
          .eq("enabled", true)
          .maybeSingle()
          .then((r) => r.data)
      : Promise.resolve(null);
    if (categoriesList.length) {
      slugOverride = await slugOverridePromise;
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
            .select("slug")
            .overlaps("ancestor_ids", ids);
          for (const d of descs ?? []) set.add(d.slug);
        }
      }
      slugFilter = Array.from(set);
    } else if (category) {
      const [catRes, ov] = await Promise.all([
        supabase
          .from("woo_categories")
          .select("id,slug,name,product_count,descendant_product_count")
          .eq("slug", category)
          .maybeSingle(),
        slugOverridePromise,
      ]);
      slugOverride = ov;
      const { data: cat, error: cErr } = catRes;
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
        // Unknown to woo_categories. If it's a known derived slug (shape leaf
        // or tier), let it through and filter against derived_category_slugs.
        if (TIER_SLUGS.has(category) || DERIVED_LEAF_SLUGS.has(category)) {
          slugFilter = [category];
        } else if (DEPARTMENT_MAP[category]) {
          // Department slug with no matching Woo category — fine, we'll
          // route via clean_primary_category below.
          slugFilter = null;
        } else if (slugOverride) {
          // Phase 3: no Woo category, but we have an editorial override
          // that targets clean taxonomy fields. Let it through.
          slugFilter = null;
        } else {
          const empty = { products: [], total: 0, page, per_page: perPage, elapsed_ms: Date.now() - t0, source: "db", category: null };
          CACHE.set(cacheKey2, { at: Date.now(), payload: empty });
          return json(200, empty);
        }
      }
    } else {
      slugOverride = await slugOverridePromise;
    }

    // Approved cross-category assignments. When the shopper opens a single
    // resolved Woo category, also include products that have been approved
    // for it via product_category_assignments (the cleanup layer's way of
    // filling sparse categories without touching Woo).
    let assignedWooIds: number[] = [];
    const assignedWooIdsPromise: Promise<number[]> = (async () => {
      if (!resolvedCategory) return [];
      const catIds = [resolvedCategory.id];
      if (includeChildren) {
        const { data: descIds } = await supabase
          .from("woo_categories")
          .select("id")
          .contains("ancestor_ids", [resolvedCategory.id]);
        for (const d of descIds ?? []) catIds.push(d.id as number);
      }
      const { data: assigns } = await supabase
        .from("product_category_assignments")
        .select("woo_product_id")
        .in("category_id", catIds)
        .eq("approved", true);
      return assigns?.length
        ? Array.from(new Set(assigns.map((a) => Number(a.woo_product_id))))
        : [];
    })();

    // If the requested category itself is a hidden builder category, return
    // empty — these only exist for the bouquet builder pool.
    if (slugFilter && slugFilter.every((s) => HIDDEN_BUILDER_SLUGS.includes(s))) {
      const empty = { products: [], total: 0, page, per_page: perPage, elapsed_ms: Date.now() - t0, source: "db", category: null };
      CACHE.set(cacheKey2, { at: Date.now(), payload: empty });
      return json(200, empty);
    }

    // Decide whether we need an exact count. For pure category/global browses
    // we can use the precomputed count from woo_categories (or skip). For
    // filtered queries we now ask Postgres for an EXACT count so the
    // "Showing X of Y" text always matches what the user actually filtered.
    const hasExtraFilters =
      featured || onSale || !!search ||
      minPrice != null || maxPrice != null ||
      Object.keys(facetParams).length > 0 ||
      !!COSTUME_AUDIENCE_FILTERS[category];
    const hasTierScope = !!slugFilter?.some((s) => TIER_SLUGS.has(s));
    const countMode: "exact" | "planned" | undefined = (hasExtraFilters || hasTierScope) ? "exact" : undefined;

    // ---- approved virtual groups for this scope ----
    // We hide every Woo product that's a "source" of an approved group from
    // grids/search, and surface the virtual group instead.
    let virtualRows: any[] = [];
    let hiddenWooIds: number[] = [];
    try {
      // Run virtual-group lookup and the cross-category assignment lookup
      // in parallel — they're independent and both feed the main query.
      const [groups, assigned] = await Promise.all([
        fetchApprovedVirtualGroups(supabase, slugFilter),
        assignedWooIdsPromise,
      ]);
      assignedWooIds = assigned;
      virtualRows = groups.map(virtualGroupToListRow);
      const ids = new Set<number>();
      for (const g of groups) {
        for (const o of (g.virtual_product_options ?? [])) {
          if (o.woo_product_id) ids.add(Number(o.woo_product_id));
        }
      }
      hiddenWooIds = Array.from(ids);
    } catch (e) {
      console.warn("[products-list] virtual group lookup failed", e);
      try { assignedWooIds = await assignedWooIdsPromise; } catch { /* noop */ }
    }

    const departmentKey = category && DEPARTMENT_MAP[category];
  const costumeAudience = category ? COSTUME_AUDIENCE_FILTERS[category] : undefined;
    let q = supabase
      .from("v_storefront_products")
      .select(SELECT_FIELDS, countMode ? { count: countMode } : undefined)
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"])
      .neq("stock_status", "outofstock")
      // Phase 2: respect admin overrides — hidden products never appear.
      .not("hidden_from_filters", "is", true);

    // Department cutover: when the URL is a top-level department, scope
    // by the normalized primary category from products_clean and skip the
    // legacy Woo slug filter entirely (Woo categorization is unreliable).
    if (departmentKey) {
      q = q.eq("clean_primary_category", departmentKey);
      slugFilter = null;
    }

    // Costume audience routing: mens/womens/kids sub-URLs → scope to
    // Costumes dept + name/audience keyword match.
    if (costumeAudience) {
      q = q.eq("clean_primary_category", "Costumes");
      q = q.filter("name", "imatch", costumeAudience.include);
      if (costumeAudience.exclude) {
        q = q.not("name", "imatch", costumeAudience.exclude);
      }
      slugFilter = null;
    }

    // Phase 3: apply override-driven clean taxonomy scoping.
    if (slugOverride) {
      if (slugOverride.parent_department) {
        q = q.eq("clean_primary_category", slugOverride.parent_department);
      }
      if (slugOverride.clean_subcategory) {
        q = q.eq("clean_subcategory", slugOverride.clean_subcategory);
      }
      const arrayCleanCols: Array<[string, string]> = [
        ["clean_product_type", "clean_product_type"],
        ["clean_color_family", "clean_color_family"],
        ["clean_theme", "clean_theme"],
        ["clean_occasion", "clean_occasion"],
        ["clean_character", "clean_character"],
        ["clean_holiday", "clean_holiday"],
        ["clean_balloon_type", "clean_balloon_type"],
        ["clean_balloon_size", "clean_balloon_size"],
        ["clean_audience", "clean_audience"],
      ];
      const quote = (s: string) => `"${s.replace(/"/g, '\\"')}"`;
      for (const [field, col] of arrayCleanCols) {
        const vals: string[] = slugOverride[field] ?? [];
        if (vals && vals.length) {
          const inList = vals.map(quote).join(",");
          q = q.in(col, vals);
          void inList;
        }
      }
      // 'replace' mode discards the Woo slug match; 'augment' keeps it
      // so clean filters intersect with the Woo categorization.
      if (slugOverride.match_mode === "replace") {
        slugFilter = null;
      }
    }

    if (slugFilter) {
      // Tier slugs (standard / super-shape / jumbo / jumbo-plus / airloonz-airwalker)
      // are authoritative in `derived_category_slugs` — Woo's `category_slugs`
      // for tiers is often wrong (e.g. a 36" balloon stuck in `jumbo-plus` in WP).
      // Match tier slugs against derived only; match non-tier slugs against either.
      const tierFilters = slugFilter.filter((s) => TIER_SLUGS.has(s));
      const otherFilters = slugFilter.filter((s) => !TIER_SLUGS.has(s));
      const quote = (s: string) => `"${s.replace(/"/g, '\\"')}"`;
      const assignedClause = assignedWooIds.length
        ? `,woo_id.in.(${assignedWooIds.join(",")})`
        : "";
      if (tierFilters.length && otherFilters.length) {
        const tList = tierFilters.map(quote).join(",");
        const oList = otherFilters.map(quote).join(",");
        q = q
          .filter("derived_category_slugs", "ov", `{${tList}}`)
          .or(`category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}${assignedClause}`);
      } else if (tierFilters.length) {
        const tList = tierFilters.map(quote).join(",");
        if (assignedClause) {
          q = q.or(`derived_category_slugs.ov.{${tList}}${assignedClause}`);
        } else {
          q = q.filter("derived_category_slugs", "ov", `{${tList}}`);
        }
      } else {
        const oList = otherFilters.map(quote).join(",");
        q = q.or(`category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}${assignedClause}`);
      }
    }
    // Hide builder-only products from storefront grids/search — but only
    // when the shopper isn't explicitly browsing a real storefront category.
    // Many products live in BOTH a builder pool (e.g. balloon-numbers-toppers)
    // AND a real storefront category (e.g. number-balloons); those should
    // appear when the shopper opens the storefront category.
    const browsingRealCategory =
      slugFilter && slugFilter.some((s) => !HIDDEN_BUILDER_SLUGS.includes(s));
    if (!browsingRealCategory) {
      q = q.not("category_slugs", "ov", `{${HIDDEN_BUILDER_SLUGS.join(",")}}`);
    }
    // Note: products with only "uncategorized" or empty categories used to be
    // hidden here. The shop now shows them so nothing disappears just because
    // Woo never assigned a category — the classifier fills derived categories
    // for organization, but visibility is unconditional.
    if (hiddenWooIds.length) q = q.not("woo_id", "in", `(${hiddenWooIds.join(",")})`);
    if (featured) q = q.eq("featured", true);
    if (onSale) q = q.eq("on_sale", true);
    if (saleHub) q = q.eq("on_sale", true);
    if (search) {
      // Tokenized search: every word in the query must appear in either
      // the product name or SKU (case-insensitive). This makes multi-word
      // queries like "happy birthday balloon" match products regardless of
      // word order, and lets the dropdown find products live as the
      // shopper types.
      const cleaned = search.replace(/[,()*%]/g, " ").trim();
      const tokens = cleaned.split(/\s+/).filter((t) => t.length > 0).slice(0, 6);
      for (const token of tokens) {
        const safe = token.replace(/[\\]/g, "\\\\");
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
          const list = vals.map((v) => `"${v.replace(/"/g, '\\"')}"`).join(",");
          q = q.or(
            `size_norm.ov.{${list}},variation_sizes.ov.{${list}}`,
          );
        } else if (FACET_CLEAN_COLUMN[key]) {
          // Match the legacy array column OR the normalized clean column.
          const list = vals.map((v) => `"${v.replace(/"/g, '\\"')}"`).join(",");
          const cleanCol = FACET_CLEAN_COLUMN[key];
          const inList = vals.map((v) => `"${v.replace(/"/g, '\\"')}"`).join(",");
          q = q.or(`${key}.ov.{${list}},${cleanCol}.in.(${inList})`);
        } else {
          q = q.overlaps(key, vals);
        }
      } else if (key === "pack_count") {
        q = q.in(key, vals.map((v) => Number(v)).filter((n) => !Number.isNaN(n)));
      } else if (SCALAR_FACET_CLEAN_COLUMN[key]) {
        const cleanCol = SCALAR_FACET_CLEAN_COLUMN[key];
        const inList = vals.map((v) => `"${v.replace(/"/g, '\\"')}"`).join(",");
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

    // Virtual rows live at the very top of the listing across pagination so
    // the "grouped" cards are discoverable. Adjust the range we ask Postgres
    // for accordingly.
    const virtualCount = virtualRows.length;
    const productOffset = (page - 1) * perPage;
    const productSliceStart = Math.max(0, productOffset - virtualCount);
    const virtualSlice = virtualRows.slice(
      Math.max(0, productOffset),
      Math.max(0, productOffset) + perPage,
    );
    const productsNeeded = perPage - virtualSlice.length;
    if (productsNeeded > 0) {
      q = q.range(productSliceStart, productSliceStart + productsNeeded - 1);
    } else {
      // No product rows needed for this page — ask for an empty slice but
      // keep the count query running.
      q = q.range(0, -1);
    }

    const { data, error, count } = await q;
    if (error) {
      // Postgrest returns a 416-style "Requested range not satisfiable" when
      // page * perPage exceeds the row count. Treat that as an empty page
      // instead of a 500.
      const code = (error as any).code;
      if (code === "PGRST103") {
        const payload = {
          products: virtualSlice,
          total: (count ?? 0) + virtualRows.length,
          page,
          per_page: perPage,
          total_pages: Math.ceil(((count ?? 0) + virtualRows.length) / perPage),
          category: resolvedCategory,
          virtual_count: virtualRows.length,
          hidden_source_count: hiddenWooIds.length,
          elapsed_ms: Date.now() - t0,
          source: "db",
          count_mode: countMode ?? (resolvedCategory ? "precomputed" : "none"),
        };
        CACHE.set(cacheKey2, { at: Date.now(), payload });
        return json(200, payload);
      }
      throw error;
    }
    const productRows = data ?? [];
    const merged = [...virtualSlice, ...productRows];

    // Always run a head-only exact count that mirrors the row query's
    // visibility filters — including the builder-only category exclusion —
    // so "Showing X of Y" matches the actual storefront grid. Precomputed
    // category counts can't be trusted here because they still include the
    // hidden builder products (toppers, weights, latex, etc.).
    let total = count ?? 0;
    if (!hasExtraFilters) {
      const headKey = JSON.stringify({
        slugFilter,
        departmentKey,
        browsingRealCategory,
        hiddenWooIds: hiddenWooIds.length,
      });
      const hcHit = HEAD_COUNT_CACHE.get(headKey);
      if (hcHit && Date.now() - hcHit.at < HEAD_TTL_MS) {
        total = hcHit.count;
      } else {
      let hq = supabase
        .from("v_storefront_products")
        .select("id", { count: "exact", head: true })
        .eq("status", "publish")
        .in("catalog_visibility", ["visible", "catalog"])
        .neq("stock_status", "outofstock")
        .not("hidden_from_filters", "is", true)
        .not("category_slugs", "eq", "{}")
        .not("category_slugs", "ov", "{uncategorized,Uncategorized}");
      if (departmentKey) {
        hq = hq.eq("clean_primary_category", departmentKey);
      }
      if (!browsingRealCategory) {
        hq = hq.not("category_slugs", "ov", `{${HIDDEN_BUILDER_SLUGS.join(",")}}`);
      }
      if (slugFilter && !departmentKey) {
        const tierFilters = slugFilter.filter((s) => TIER_SLUGS.has(s));
        const otherFilters = slugFilter.filter((s) => !TIER_SLUGS.has(s));
        const quote = (s: string) => `"${s.replace(/"/g, '\\"')}"`;
        if (tierFilters.length && otherFilters.length) {
          const tList = tierFilters.map(quote).join(",");
          const oList = otherFilters.map(quote).join(",");
          hq = hq
            .filter("derived_category_slugs", "ov", `{${tList}}`)
            .or(`category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}`);
        } else if (tierFilters.length) {
          const tList = tierFilters.map(quote).join(",");
          hq = hq.filter("derived_category_slugs", "ov", `{${tList}}`);
        } else {
          const oList = otherFilters.map(quote).join(",");
          hq = hq.or(`category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}`);
        }
      }
      if (hiddenWooIds.length) hq = hq.not("woo_id", "in", `(${hiddenWooIds.join(",")})`);
      const { count: headCount } = await hq;
      total = headCount ?? 0;
      HEAD_COUNT_CACHE.set(headKey, { at: Date.now(), count: total });
      }
    }

    // Total combines virtual rows + real products (real total already
    // excludes hidden source products via the NOT IN filter).
    const totalCombined = total + virtualCount;

    const payload = {
      products: merged,
      total: totalCombined,
      page,
      per_page: perPage,
      total_pages: totalCombined ? Math.ceil(totalCombined / perPage) : 0,
      category: resolvedCategory,
      virtual_count: virtualCount,
      hidden_source_count: hiddenWooIds.length,
      elapsed_ms: Date.now() - t0,
      source: "db",
      count_mode: countMode ?? (resolvedCategory ? "precomputed" : "none"),
    };
    console.log(`[products-list] ${cacheKey} → ${payload.products.length}/${payload.total} in ${payload.elapsed_ms}ms`);
    CACHE.set(cacheKey2, { at: Date.now(), payload });
    return json(200, payload);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : typeof err === "object" && err !== null
          ? JSON.stringify(err)
          : String(err);
    console.error("[products-list] error:", message);
    return json(500, { error: message, products: [], total: 0 });
  }
});