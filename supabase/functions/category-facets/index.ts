import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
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
  holidays: "seasonal",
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
const TTL = 120_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = new URL(req.url);
  const categorySlug = (url.searchParams.get("category") || "").toLowerCase().trim();
  const editorial = (url.searchParams.get("editorial") || "").toLowerCase().trim();
  const includeChildren = url.searchParams.get("include_children") === "1";
  const refresh = url.searchParams.get("refresh") === "1";

  const cacheKey = JSON.stringify({ categorySlug, editorial, includeChildren });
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
      .select("category_slug,applies_to_root,facet_key,facet_label,display,position,enabled,options")
      .eq("enabled", true)
      .or(
        [
          categorySlug ? `category_slug.eq.${categorySlug}` : null,
          `applies_to_root.eq.${rootKey}`,
          `applies_to_root.eq.*`,
        ].filter(Boolean).join(","),
      );

    const byKey = new Map<string, Cfg>();
    // Priority: exact category > root > "*"
    const score = (r: { category_slug: string | null; applies_to_root: string | null }) =>
      r.category_slug === categorySlug && categorySlug ? 3 : r.applies_to_root === rootKey ? 2 : 1;
    for (const r of (cfgRows ?? []).sort((a, b) => score(a) - score(b))) {
      byKey.set(r.facet_key, {
        facet_key: r.facet_key, facet_label: r.facet_label, display: r.display,
        position: r.position, options: (r.options as Record<string, unknown>) ?? {},
      });
    }
    const facets: Cfg[] = Array.from(byKey.values()).sort((a, b) => a.position - b.position);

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
    const cols = ["id", ...(needPrice ? ["price"] : []), ...facetCols].join(",");

    let q = supabase
      .from("products")
      .select(cols)
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"])
      .limit(5000);
    if (slugFilter) q = q.overlaps("category_slugs", slugFilter);
    const { data: rows, error } = await q;
    if (error) throw error;

    const counts: Record<string, Record<string, number>> = {};
    let priceMin = Infinity, priceMax = -Infinity;
    for (const row of (rows ?? []) as Array<Record<string, unknown>>) {
      if (needPrice && typeof row.price === "number") {
        if (row.price < priceMin) priceMin = row.price;
        if (row.price > priceMax) priceMax = row.price;
      }
      for (const key of facetCols) {
        const v = row[key];
        if (v == null) continue;
        if (Array.isArray(v)) {
          for (const item of v) {
            const s = String(item);
            if (!s) continue;
            (counts[key] ??= {})[s] = ((counts[key] ?? {})[s] ?? 0) + 1;
          }
        } else {
          const s = String(v);
          if (!s) continue;
          (counts[key] ??= {})[s] = ((counts[key] ?? {})[s] ?? 0) + 1;
        }
      }
    }

    const facetsOut = facets.map((f) => {
      if (f.facet_key === "price") {
        return {
          ...f,
          values: [],
          range: priceMin === Infinity
            ? null
            : { min: Math.floor(priceMin), max: Math.ceil(priceMax) },
        };
      }
      const map = counts[f.facet_key] ?? {};
      const values = Object.entries(map)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);
      return { ...f, values, range: null };
    });

    const payload = {
      category: resolvedCategory,
      root: rootKey,
      facets: facetsOut,
      sample_size: rows?.length ?? 0,
    };
    CACHE.set(cacheKey, { at: Date.now(), payload });
    return json(200, payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[category-facets] error:", message);
    return json(500, { error: message, facets: [] });
  }
});