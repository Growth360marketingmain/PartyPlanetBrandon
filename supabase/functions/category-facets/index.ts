import { createClient } from "npm:@supabase/supabase-js@2";
import EDITORIAL_TO_WOO from "../_shared/editorialCategories.json" with { type: "json" };
import { pgQuote } from "../_shared/postgrest.ts";
import { blockedCrawlerResponse, isBlockedCrawler } from "../_shared/crawlers.ts";
import { gateRefusedResponse, passesStorefrontGate } from "../_shared/storefrontGate.ts";
import { resolveListSource } from "../_shared/storefrontSource.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

// Successful filter lists are browser-cacheable for a minute (shared caches
// longer); errors are never cached.
const PUBLIC_CACHE = "public, max-age=60, s-maxage=600, stale-while-revalidate=1200";
const json = (status: number, body: unknown, cache = status === 200 ? PUBLIC_CACHE : "no-store") =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": cache },
  });

// Map root editorial slugs (URL prefix) -> applies_to_root value in config table
const EDITORIAL_TO_ROOT: Record<string, string> = {
  balloons: "balloons",
  costumes: "costumes",
  tableware: "tableware",
  decor: "decor",
  decorations: "decor",
  candy: "candy",
  favors: "candy",
  seasonal: "seasonal",
  "seasonal-holiday": "seasonal",
  holidays: "seasonal",
  birthdays: "birthdays",
  birthday: "birthdays",
  "themes-occasions": "themes-occasions",
  "party-supplies": "party-supplies",
  "shop-by-color": "shop-by-color",
  "custom-printing": "party-supplies",
  "party-rentals": "party-supplies",
  graduation: "graduation",
  "balloon-bouquets": "balloon-bouquets",
  sale: "sale",
};

// Phase 2: department slug → normalized primary category (products_clean).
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

// Map of legacy facet key → its scalar clean column on the view. When
// counting facet buckets we union the legacy + clean values per row so
// products only tagged by the classifier still contribute to counts.
const FACET_CLEAN_COLUMN: Record<string, string> = {
  color_family: "clean_color_family",
  theme: "clean_theme",
  occasion: "clean_occasion",
  holiday: "clean_holiday",
  character_name: "clean_character",
  balloon_type: "clean_balloon_type",
  age_group: "clean_audience",
  size_group: "clean_balloon_size",
  product_type_norm: "clean_product_type",
};

const ARRAY_FACETS = new Set([
  "color_family", "color_exact", "size_norm", "material", "theme",
  "character_name", "license", "occasion", "holiday", "tags_norm",
  "dietary", "flavor",
]);
const SCALAR_FACETS = new Set([
  "balloon_type", "inflation_type", "size_group", "shape", "finish",
  "audience_gender", "age_group", "brand", "season", "decade",
  "indoor_outdoor", "placement", "reusable_disposable", "product_type_norm",
  "pack_count",
]);

type Cfg = { facet_key: string; facet_label: string; display: string; position: number; options: Record<string, unknown> };

const CACHE = new Map<string, { at: number; payload: unknown }>();
const TTL = 15_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Skip database work and response bytes for crawlers we don't serve.
  if (isBlockedCrawler(req)) return blockedCrawlerResponse(corsHeaders);
  if (!(await passesStorefrontGate(req))) return gateRefusedResponse(corsHeaders);
  const url = new URL(req.url);
  // Category slugs are lowercase letters, digits and dashes only; anything
  // else is ignored so it can never alter the filter-config query.
  const rawCategory = (url.searchParams.get("category") || "").toLowerCase().trim();
  const categorySlug = /^[a-z0-9-]{1,120}$/.test(rawCategory) ? rawCategory : "";
  const editorial = (url.searchParams.get("editorial") || "").toLowerCase().trim();
  const includeChildren = url.searchParams.get("include_children") === "1";
  const refresh = url.searchParams.get("refresh") === "1";

  // Active filter selection — used to narrow value counts (leave-one-out per facet)
  const selected: Record<string, string[]> = {};
  for (const [k, v] of url.searchParams.entries()) {
    if (k.startsWith("f_") && v) selected[k.slice(2)] = v.split(",").filter(Boolean);
  }
  const onSale = url.searchParams.get("sale") === "1";
  const minPrice = url.searchParams.get("min") ? Number(url.searchParams.get("min")) : null;
  const maxPrice = url.searchParams.get("max") ? Number(url.searchParams.get("max")) : null;
  const searchQ = (url.searchParams.get("q") || "").trim().toLowerCase();
  // Availability: out-of-stock is always excluded; this also drops
  // backorder-only items so counts match an "In stock only" product list.
  const inStockOnly = url.searchParams.get("stock") === "1";
  // Search results have no single category, so the search page asks for a
  // synthetic "Department" facet built from the normalized primary category.
  const wantDepartment = url.searchParams.get("with_department") === "1";

  const cacheKey = JSON.stringify({
    categorySlug, editorial, includeChildren, selected, onSale, minPrice, maxPrice, searchQ,
    inStockOnly, wantDepartment,
  });
  if (!refresh) {
    const hit = CACHE.get(cacheKey);
    if (hit && Date.now() - hit.at < TTL) return json(200, { ...(hit.payload as object), cached: true });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // 1) Resolve which root family applies (for config lookup)
    let rootKey = "*";
    let resolvedCategory: { id: number; slug: string; name: string; ancestor_slugs: string[] } | null = null;
    if (categorySlug) {
      const { data: cat } = await supabase
        .from("woo_categories")
        .select("id,slug,name,ancestor_slugs")
        .eq("slug", categorySlug)
        .maybeSingle();
      if (cat) {
        resolvedCategory = cat;
        const chain = [...(cat.ancestor_slugs ?? []), cat.slug];
        const found = chain.find((s) => EDITORIAL_TO_ROOT[s]);
        if (found) rootKey = EDITORIAL_TO_ROOT[found];
      }
    } else if (editorial && EDITORIAL_TO_ROOT[editorial]) {
      rootKey = EDITORIAL_TO_ROOT[editorial];
    }

    // 2) Load filter config (category-specific overrides root, root overrides "*")
    const { data: cfgRows } = await supabase
      .from("category_filter_config")
      .select("category_slug,applies_to_root,facet_key,facet_label,display,position,enabled,options,suppressed_facets")
      .eq("enabled", true)
      .or(
        [
          categorySlug ? `category_slug.eq.${pgQuote(categorySlug)}` : null,
          `applies_to_root.eq.${pgQuote(rootKey)}`,
          `applies_to_root.eq.*`,
        ].filter(Boolean).join(","),
      );

    const byKey = new Map<string, Cfg>();
    const suppressed = new Set<string>();
    // Priority: exact category > root > "*"
    const score = (r: { category_slug: string | null; applies_to_root: string | null }) =>
      r.category_slug === categorySlug && categorySlug ? 3 : r.applies_to_root === rootKey ? 2 : 1;
    for (const r of (cfgRows ?? []).sort((a, b) => score(a) - score(b))) {
      byKey.set(r.facet_key, {
        facet_key: r.facet_key, facet_label: r.facet_label, display: r.display,
        position: r.position, options: (r.options as Record<string, unknown>) ?? {},
      });
      const sf = (r as any).suppressed_facets as string[] | null;
      if (Array.isArray(sf)) sf.forEach((k) => suppressed.add(k));
    }
    // Hard-disabled facets (per product decision): no brand, no exact-color, no on-sale toggle.
    const DISABLED = new Set(["brand", "color_exact", "on_sale"]);
    // Category-driven suppression: hide filters the category already fixes
    // (e.g. Color on Shop-by-Color pages, Size on 11 Inch Latex).
    for (const s of suppressed) DISABLED.add(s);
    let facets: Cfg[] = Array.from(byKey.values())
      .filter((f) => !DISABLED.has(f.facet_key) && f.display !== "toggle")
      .sort((a, b) => a.position - b.position);

    // Search results (and any listing without a curated config) get a generic
    // set so shoppers still get real filters instead of an empty panel.
    // Groups with 0-1 options are dropped client-side.
    if (facets.length === 0) {
      const GENERIC: Array<[string, string, string]> = [
        ["color_family", "Color", "swatches"],
        ["size_norm", "Size", "chips"],
        ["product_type_norm", "Product type", "checkboxes"],
        ["theme", "Theme", "chips"],
        ["occasion", "Occasion", "chips"],
        ["character_name", "Character", "chips"],
        ["age_group", "Age", "chips"],
        ["audience_gender", "Gender", "chips"],
        ["balloon_type", "Balloon type", "chips"],
        ["material", "Material", "chips"],
        ["price", "Price", "range"],
      ];
      facets = GENERIC.filter(([k]) => !DISABLED.has(k)).map(([key, label, display], i) => ({
        facet_key: key,
        facet_label: label,
        display,
        position: i,
        options: {},
      }));
    }

    // 3) Compute value counts within the current product set
    let slugFilter: string[] | null = null;
    if (resolvedCategory) {
      slugFilter = [resolvedCategory.slug];
      if (includeChildren) {
        const { data: desc } = await supabase
          .from("woo_categories")
          .select("slug")
          .contains("ancestor_ids", [resolvedCategory.id]);
        if (desc?.length) slugFilter = [resolvedCategory.slug, ...desc.map((d) => d.slug)];
      }
    }

    // Pull only columns we need for facet aggregation
    const facetCols = facets
      .map((f) => f.facet_key)
      .filter((k) => ARRAY_FACETS.has(k) || SCALAR_FACETS.has(k));
    const needPrice = facets.some((f) => f.facet_key === "price");
    const extraCols = new Set<string>(["id", "price", "on_sale", "name", "sku"]);
    const needsSize = facetCols.includes("size_norm");
    const cols = Array.from(new Set([
      "id",
      ...(needPrice ? ["price"] : []),
      "on_sale", "name", "sku",
      ...facetCols,
      ...(needsSize ? ["variation_sizes"] : []),
    ])).join(",");
    void extraCols;

    const extraCleanCols = Array.from(new Set(
      facetCols.map((k) => FACET_CLEAN_COLUMN[k]).filter(Boolean),
    ));
    const colsWithClean = Array.from(new Set([
      ...cols.split(","),
      ...extraCleanCols,
      "clean_primary_category",
    ])).join(",");

    // Editorial hubs (e.g. /shop/party-supplies) have no single Woo category;
    // scope them to their mapped Woo slugs so facets reflect the hub, not the
    // entire catalog.
    if (!slugFilter && editorial) {
      const aliases = (EDITORIAL_TO_WOO as Record<string, string[]>)[editorial]
        ?? (EDITORIAL_TO_WOO as Record<string, string[]>)[rootKey];
      if (aliases?.length) slugFilter = aliases;
    }

    const departmentKey = categorySlug && DEPARTMENT_MAP[categorySlug];
    const facetSource = await resolveListSource(supabase);
    const buildQuery = () => {
      let q = supabase
      .from(facetSource)
      .select(colsWithClean)
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"])
      .neq("stock_status", "outofstock")
      .not("hidden_from_filters", "is", true);
    if (inStockOnly) q = q.eq("stock_status", "instock");
    if (departmentKey) {
      q = q.eq("clean_primary_category", departmentKey);
    } else if (slugFilter) {
      const TIER_SLUGS = new Set(["standard", "super-shape", "jumbo", "jumbo-plus", "airloonz-airwalker"]);
      const tierFilters = slugFilter.filter((s) => TIER_SLUGS.has(s));
      const otherFilters = slugFilter.filter((s) => !TIER_SLUGS.has(s));
      const quote = pgQuote;
      if (tierFilters.length && otherFilters.length) {
        const tList = tierFilters.map(quote).join(",");
        const oList = otherFilters.map(quote).join(",");
        q = q.or(
          `derived_category_slugs.ov.{${tList}},category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}`,
        );
      } else if (tierFilters.length) {
        const tList = tierFilters.map(quote).join(",");
        q = q.filter("derived_category_slugs", "ov", `{${tList}}`);
      } else {
        const oList = otherFilters.map(quote).join(",");
        q = q.or(`category_slugs.ov.{${oList}},derived_category_slugs.ov.{${oList}}`);
      }
    }
    // Exclude builder-only categories — these products live exclusively
    // inside the bouquet builder and must never affect storefront facets.
    const HIDDEN_BUILDER_SLUGS = [
      "balloon-numbers-toppers",
      "balloon-shapes-bouquet",
      "standard-bouquet-toppers",
      "super-shape-bouquet-toppers",
      "latex-balloons-builder",
      "balloon-weights",
      "balloon-weights-bouquet",
    ];
      q = q.not("category_slugs", "ov", `{${HIDDEN_BUILDER_SLUGS.join(",")}}`);
      return q;
    };

    // Search results come from the ranked search function (typo tolerance,
    // synonyms, keywords), so the filter panel has to be built from exactly
    // that match set — a plain name/SKU substring match would show counts for
    // a different set of products, or no filters at all for loose spellings.
    let rankedIds: string[] | null = null;
    if (searchQ) {
      const { data: ranked, error: rankErr } = await supabase.rpc("search_product_ids", {
        q: searchQ,
        max_results: 1000,
      });
      if (rankErr) {
        console.error("[category-facets] search rpc failed:", rankErr.message);
      } else {
        const ids = ((ranked ?? []) as { id: string }[]).map((r) => r.id);
        if (ids.length > 0) rankedIds = ids;
      }
    }
    const rankedSet = rankedIds ? new Set(rankedIds) : null;

    // PostgREST caps a single response at 1000 rows, which previously made
    // facet counts reflect only the first page of a large category. Page
    // through the full result set so every product contributes.
    const PAGE = 1000;
    const MAX_ROWS = 12000;
    const allRows: Array<Record<string, unknown>> = [];
    if (rankedIds) {
      // Scoped scan: only the matched products, in URL-safe id batches.
      const CHUNK = 120;
      for (let i = 0; i < rankedIds.length; i += CHUNK) {
        const batch = rankedIds.slice(i, i + CHUNK);
        const { data: chunk, error } = await buildQuery().in("id", batch).limit(CHUNK);
        if (error) throw error;
        allRows.push(...((chunk ?? []) as unknown as Array<Record<string, unknown>>));
      }
    } else {
      for (let from = 0; from < MAX_ROWS; from += PAGE) {
        const { data: chunk, error } = await buildQuery()
          .order("id", { ascending: true })
          .range(from, from + PAGE - 1);
        if (error) throw error;
        const list = (chunk ?? []) as unknown as Array<Record<string, unknown>>;
        allRows.push(...list);
        if (list.length < PAGE) break;
      }
    }

    // Per-row pass/fail per filter dimension. Leave-one-out: when counting facet X,
    // exclude rowMatches[X] from the AND product so users can broaden a single facet
    // without seeing every other value collapse to zero.
    type Mask = Record<string, boolean>;
    const matches: Mask[] = new Array(allRows.length);

    const matchFacet = (row: Record<string, unknown>, key: string, vals: string[]): boolean => {
      if (!vals.length) return true;
      const collect: string[] = [];
      // `department` is a virtual facet backed by the normalized primary
      // category column, so read that instead of a same-named column.
      const v = key === "department" ? row["clean_primary_category"] : row[key];
      if (Array.isArray(v)) collect.push(...v.map(String));
      else if (v != null) collect.push(String(v));
      // Phase 2: union the normalized clean column value into the
      // matchable set so cleaner data still counts.
      const cleanCol = FACET_CLEAN_COLUMN[key];
      if (cleanCol) {
        const cv = row[cleanCol];
        if (Array.isArray(cv)) collect.push(...cv.map(String));
        else if (cv != null) collect.push(String(cv));
      }
      // Variation-aware size matching
      if (key === "size_norm") {
        const vs = row["variation_sizes"];
        if (Array.isArray(vs)) collect.push(...vs.map(String));
      }
      if (collect.length === 0) return false;
      const set = new Set(collect);
      return vals.some((sel) => set.has(sel));
    };

    for (let i = 0; i < allRows.length; i++) {
      const row = allRows[i];
      const m: Mask = {};
      // facet selections
      for (const [key, vals] of Object.entries(selected)) m[key] = matchFacet(row, key, vals);
      // price + sale + search treated as separate dims (not leave-one-out for facet groups)
      m.__price =
        (minPrice == null || (typeof row.price === "number" && row.price >= minPrice)) &&
        (maxPrice == null || (typeof row.price === "number" && row.price <= maxPrice));
      m.__sale = !onSale || row.on_sale === true;
      m.__search =
        !searchQ ||
        (rankedSet
          ? rankedSet.has(String(row.id))
          : String(row.name ?? "").toLowerCase().includes(searchQ) ||
            String(row.sku ?? "").toLowerCase().includes(searchQ));
      matches[i] = m;
    }

    const passesAllExcept = (m: Mask, exceptKey: string | null): boolean => {
      for (const k of Object.keys(m)) {
        if (k === exceptKey) continue;
        if (!m[k]) return false;
      }
      return true;
    };

    const counts: Record<string, Record<string, number>> = {};
    let priceMin = Infinity, priceMax = -Infinity;

    for (let i = 0; i < allRows.length; i++) {
      const row = allRows[i];
      const m = matches[i];
      // price range derived from rows passing every dim except price
      if (needPrice && typeof row.price === "number" && passesAllExcept(m, "__price")) {
        if (row.price < priceMin) priceMin = row.price;
        if (row.price > priceMax) priceMax = row.price;
      }
      for (const key of facetCols) {
        if (!passesAllExcept(m, key)) continue;
        const seenForRow = new Set<string>();
        const pushVal = (raw: unknown) => {
          if (raw == null) return;
          const s = String(raw);
          if (!s || seenForRow.has(s)) return;
          seenForRow.add(s);
          (counts[key] ??= {})[s] = ((counts[key] ?? {})[s] ?? 0) + 1;
        };
        const v = row[key];
        if (Array.isArray(v)) v.forEach(pushVal);
        else pushVal(v);
        // Phase 2: also count the normalized clean column value
        const cleanCol = FACET_CLEAN_COLUMN[key];
        if (cleanCol) {
          const cv = row[cleanCol];
          if (Array.isArray(cv)) cv.forEach(pushVal);
          else pushVal(cv);
        }
        if (key === "size_norm") {
          const vs = row["variation_sizes"];
          if (Array.isArray(vs)) vs.forEach(pushVal);
        }
      }
      // Virtual "Department" bucket (search page only).
      if (wantDepartment && passesAllExcept(m, "department")) {
        const dept = row["clean_primary_category"];
        if (dept != null && String(dept)) {
          const s = String(dept);
          (counts.department ??= {})[s] = (counts.department[s] ?? 0) + 1;
        }
      }
    }

    type FacetOut = Cfg & {
      values: { value: string; count: number }[];
      range: { min: number; max: number } | null;
    };
    const facetsOut: FacetOut[] = facets.flatMap((f): FacetOut[] => {
      if (f.facet_key === "price") {
        if (priceMin === Infinity) return []; // hide if no products
        return [{ ...f, values: [], range: { min: Math.floor(priceMin), max: Math.ceil(priceMax) } }];
      }
      if (f.facet_key === "on_sale" || f.display === "toggle") {
        // Always allow user to flip the on-sale toggle
        return [{ ...f, values: [], range: null }];
      }
      const map = counts[f.facet_key] ?? {};
      const sel = new Set(selected[f.facet_key] ?? []);
      const values = Object.entries(map)
        .filter(([value, count]) => count > 0 || sel.has(value))
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);
      // Hide entire group if no values remain
      if (values.length === 0) return [];
      return [{ ...f, values, range: null }];
    });

    if (wantDepartment) {
      const sel = new Set(selected.department ?? []);
      const values = Object.entries(counts.department ?? {})
        .filter(([value, count]) => count > 0 || sel.has(value))
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);
      if (values.length > 1 || sel.size) {
        facetsOut.unshift({
          facet_key: "department",
          facet_label: "Department",
          display: "chips",
          position: -1,
          options: {},
          values,
          range: null,
        });
      }
    }

    const payload = {
      category: resolvedCategory,
      root: rootKey,
      facets: facetsOut,
      sample_size: allRows.length,
    };
    CACHE.set(cacheKey, { at: Date.now(), payload });
    return json(200, payload, refresh ? "no-store" : PUBLIC_CACHE);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[category-facets] error:", message);
    return json(500, { error: message, facets: [] });
  }
});