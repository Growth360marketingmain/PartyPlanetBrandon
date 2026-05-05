// Virtual product group suggestor + admin actions.
// Actions:
//   GET  ?action=list&status=suggested|approved|rejected|all
//   POST { action: "suggest", product_type: "costume"|"latex_balloon", limit?: number, dry_run?: boolean }
//   POST { action: "approve", id }
//   POST { action: "reject",  id }
//   POST { action: "delete",  id }
//
// Suggest is non-destructive when dry_run=true (returns proposals without writing).
// When dry_run=false (default), proposals are inserted as status='suggested', approved=false.
// Admin must approve before they affect the storefront (Pass 2 wires storefront).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// ---------- size detection ----------
const COSTUME_SIZE_TOKENS = [
  "xxs","xs","s","m","l","xl","xxl","2xl","3xl","4xl","5xl",
  "small","medium","large","x-large","xlarge","one size","onesize","os",
  "infant","toddler","child","kids","kid","youth","adult","plus",
  "newborn","0-3m","3-6m","6-9m","9-12m","12-18m","18-24m",
  "2t","3t","4t","2t-3t","3t-4t","4-6","4-6x","4-7","6-7","7-8","8-10","10-12","12-14","14-16","16-18",
];

const BALLOON_SIZE_TOKENS = [
  "5 inch","9 inch","11 inch","12 inch","16 inch","17 inch","18 inch","24 inch","36 inch",
  "5\"","9\"","11\"","12\"","16\"","17\"","18\"","24\"","36\"",
  "5in","9in","11in","12in","16in","17in","18in","24in","36in",
];

function normalizeForMatch(s: string) {
  return s.toLowerCase().replace(/[\s\-_/]+/g, " ").replace(/\s+/g, " ").trim();
}

// Find a trailing size suffix and return { base, sizeLabel, sizeNorm }.
function stripCostumeSize(name: string): { base: string; sizeLabel: string | null; sizeNorm: string | null } {
  const original = name.trim();
  // Try matching common costume size patterns at the end.
  // Patterns: "Size M", "M 7-8", "Adult XL", "Child Medium", "12-14", "XL", "Plus Size", "One Size", "3T-4T"
  const patterns: RegExp[] = [
    /\s*[\-–—,]?\s*(adult|child|kids?|youth|toddler|infant)\s+(xx?s|xx?l|s|m|l|xl|2xl|3xl|small|medium|large|x-?large|one\s*size)\b\s*$/i,
    /\s*[\-–—,]?\s*(xx?s|xx?l|s|m|l|xl|2xl|3xl|4xl)\s+\d{1,2}\s*[-–]\s*\d{1,2}\s*$/i, // "M 7-8"
    /\s*[\-–—,]?\s*\d{1,2}\s*[-–]\s*\d{1,2}\s*$/i,                                       // "7-8"
    /\s*[\-–—,]?\s*\d{1,2}\s*[-–]\s*\d{1,2}\s*x?\s*$/i,                                  // "4-6X"
    /\s*[\-–—,]?\s*\d{1,2}\s*t\s*[-–]\s*\d{1,2}\s*t\s*$/i,                               // "3T-4T"
    /\s*[\-–—,]?\s*\d{1,2}\s*t\s*$/i,                                                    // "4T"
    /\s*[\-–—,]?\s*(plus\s*size|one\s*size|os)\s*$/i,
    /\s*[\-–—,]?\s*(x-?large|xx-?large|small|medium|large)\s*$/i,
    /\s*[\-–—,]?\s*(xx?s|xx?l|s|m|l|xl|2xl|3xl|4xl|5xl)\s*$/i,
  ];
  for (const p of patterns) {
    const m = original.match(p);
    if (m) {
      const sizeLabel = m[0].replace(/^[\s,\-–—]+/, "").trim();
      const base = original.slice(0, original.length - m[0].length).replace(/[\s,\-–—]+$/, "").trim();
      if (base.length >= 4) {
        return { base, sizeLabel, sizeNorm: normalizeForMatch(sizeLabel) };
      }
    }
  }
  return { base: original, sizeLabel: null, sizeNorm: null };
}

function stripBalloonSize(name: string): { base: string; sizeLabel: string | null; sizeNorm: string | null } {
  const original = name.trim();
  const patterns: RegExp[] = [
    /\s*[\-–—,]?\s*(\d{1,2})\s*(?:inch|in|"|”)\s*$/i,
    /\s*[\-–—,]?\s*(\d{1,2})\s*(?:inch|in|"|”)\s*(?:latex)?\s*balloons?\s*$/i,
  ];
  for (const p of patterns) {
    const m = original.match(p);
    if (m) {
      const inches = m[1];
      const sizeLabel = `${inches} inch`;
      const base = original.slice(0, m.index!).replace(/[\s,\-–—]+$/, "").trim();
      if (base.length >= 3) {
        return { base, sizeLabel, sizeNorm: sizeLabel };
      }
    }
  }
  return { base: original, sizeLabel: null, sizeNorm: null };
}

function sizeSortKey(label: string): number {
  const l = label.toLowerCase();
  // balloon inches
  const inch = l.match(/(\d+)\s*(?:inch|in|")/);
  if (inch) return parseInt(inch[1], 10);
  const order = ["xxs","xs","s","small","m","medium","l","large","xl","x-large","xxl","2xl","3xl","4xl","5xl"];
  for (let i = 0; i < order.length; i++) if (l === order[i] || l.startsWith(order[i] + " ")) return 100 + i;
  const num = l.match(/^(\d+)/);
  if (num) return 200 + parseInt(num[1], 10);
  return 999;
}

// ---------- DB types (loose) ----------
type ProductRow = {
  id: string;
  woo_id: number;
  name: string;
  product_type: string | null;
  status: string | null;
  catalog_visibility: string | null;
  stock_status: string | null;
  stock_quantity?: number | null;
  price: number | null;
  regular_price: number | null;
  sale_price: number | null;
  sku: string | null;
  main_image_url: string | null;
  category_slugs: string[] | null;
  derived_category_slugs: string[] | null;
  color_family: string[] | null;
  color_exact: string[] | null;
  full_payload: any;
};

function isCostume(p: ProductRow): boolean {
  const slugs = [...(p.category_slugs || []), ...(p.derived_category_slugs || [])].map((x) => x.toLowerCase());
  return slugs.some((s) => s.includes("costume"));
}

function isLatexBalloon(p: ProductRow): boolean {
  const slugs = [...(p.category_slugs || []), ...(p.derived_category_slugs || [])].map((x) => x.toLowerCase());
  if (slugs.some((s) => s.includes("latex"))) return true;
  return /\blatex\b/i.test(p.name);
}

// Group key normalization: lower, strip non-alnum
function groupKey(base: string): string {
  return base.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

type Proposal = {
  base_name: string;
  display_name: string;
  product_type: "costume" | "latex_balloon";
  grouping_type: "by_size";
  primary_category_slugs: string[];
  effective_category_slugs: string[];
  image_url: string | null;
  shared_attributes: Record<string, any>;
  confidence: number;
  reasons: string[];
  warnings: string[];
  slug: string;
  options: Array<{
    option_type: "size";
    option_label: string;
    position: number;
    normalized_size: string | null;
    normalized_color_family: string | null;
    normalized_color_exact: string | null;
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

function median(nums: number[]): number {
  const a = nums.filter((n) => Number.isFinite(n)).sort((x, y) => x - y);
  if (!a.length) return 0;
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

function buildSimpleSizeGroups(
  products: ProductRow[],
  productType: "costume" | "latex_balloon",
): Proposal[] {
  const stripper = productType === "costume" ? stripCostumeSize : stripBalloonSize;
  const buckets = new Map<string, { base: string; items: Array<{ p: ProductRow; sizeLabel: string }> }>();

  for (const p of products) {
    if (p.product_type === "variable") continue; // handled in variable path
    const { base, sizeLabel } = stripper(p.name);
    if (!sizeLabel) continue;
    const key = groupKey(base);
    if (!key) continue;
    if (!buckets.has(key)) buckets.set(key, { base, items: [] });
    buckets.get(key)!.items.push({ p, sizeLabel });
  }

  const proposals: Proposal[] = [];
  for (const { base, items } of buckets.values()) {
    if (items.length < 2) continue;
    const reasons: string[] = [];
    const warnings: string[] = [];
    let confidence = 0.5;

    // Confidence boosters: shared category slugs, shared image domain, similar prices.
    const allSlugs = items.map((i) => new Set(i.p.category_slugs || []));
    const sharedSlugs = [...allSlugs[0]].filter((s) => allSlugs.every((set) => set.has(s)));
    if (sharedSlugs.length) { confidence += 0.15; reasons.push(`shared categories: ${sharedSlugs.join(", ")}`); }
    else { warnings.push("source products do not share any WooCommerce category"); }

    const prices = items.map((i) => Number(i.p.price ?? i.p.regular_price ?? 0)).filter((n) => n > 0);
    if (prices.length >= 2) {
      const med = median(prices);
      const spread = (Math.max(...prices) - Math.min(...prices)) / Math.max(med, 1);
      if (spread <= 0.4) { confidence += 0.1; reasons.push(`price spread ${(spread*100).toFixed(0)}%`); }
      else { warnings.push(`price spread ${(spread*100).toFixed(0)}% across sizes — review`); confidence -= 0.05; }
    }

    if (items.length >= 3) { confidence += 0.05; reasons.push(`${items.length} sizes detected`); }
    confidence = Math.max(0, Math.min(1, confidence));

    const effectiveCats = Array.from(new Set(items.flatMap((i) => i.p.category_slugs || [])));
    const sortedItems = items.slice().sort((a, b) => sizeSortKey(a.sizeLabel) - sizeSortKey(b.sizeLabel));
    const firstImg = sortedItems.find((i) => i.p.main_image_url)?.p.main_image_url || null;

    proposals.push({
      base_name: base,
      display_name: base,
      product_type: productType,
      grouping_type: "by_size",
      primary_category_slugs: sharedSlugs,
      effective_category_slugs: effectiveCats,
      image_url: firstImg,
      shared_attributes: {},
      confidence,
      reasons,
      warnings,
      slug: slugify(`${productType}-${base}`),
      options: sortedItems.map((i, idx) => ({
        option_type: "size",
        option_label: i.sizeLabel,
        position: idx,
        normalized_size: i.sizeLabel,
        normalized_color_family: (i.p.color_family && i.p.color_family[0]) || null,
        normalized_color_exact: (i.p.color_exact && i.p.color_exact[0]) || null,
        woo_product_id: i.p.woo_id,
        woo_variation_id: null,
        sku: i.p.sku,
        price: i.p.price ?? i.p.regular_price ?? null,
        sale_price: i.p.sale_price ?? null,
        stock_status: i.p.stock_status,
        stock_quantity: i.p.stock_quantity ?? null,
        image_url: i.p.main_image_url,
        source_product_title: i.p.name,
        source_type: "simple" as const,
      })),
    });
  }
  return proposals;
}

// Build groups for variable Woo products (one product = one group; options are its variations).
function buildVariableGroups(products: ProductRow[], productType: "costume" | "latex_balloon"): Proposal[] {
  const out: Proposal[] = [];
  for (const p of products) {
    if (p.product_type !== "variable") continue;
    const variations: any[] = Array.isArray(p.full_payload?.variations_detail)
      ? p.full_payload.variations_detail
      : Array.isArray(p.full_payload?.variations)
      ? p.full_payload.variations
      : [];
    // We expect variations_detail to have attribute info; if not, skip and let suggestor flag it.
    if (!variations.length) continue;
    const sizeOpts: Proposal["options"] = [];
    variations.forEach((v: any, idx: number) => {
      const attrs: any[] = Array.isArray(v.attributes) ? v.attributes : [];
      const sizeAttr = attrs.find((a) =>
        ["size","pa_size","attribute_pa_size"].includes(String(a.name || a.key || "").toLowerCase())
        || /size/i.test(String(a.name || a.key || "")),
      );
      const sizeLabel = sizeAttr ? String(sizeAttr.option || sizeAttr.value || "").trim() : null;
      if (!sizeLabel) return;
      sizeOpts.push({
        option_type: "size",
        option_label: sizeLabel,
        position: idx,
        normalized_size: sizeLabel,
        normalized_color_family: null,
        normalized_color_exact: null,
        woo_product_id: p.woo_id,
        woo_variation_id: Number(v.id),
        sku: v.sku || null,
        price: v.price != null ? Number(v.price) : (p.price ?? null),
        sale_price: v.sale_price != null ? Number(v.sale_price) : null,
        stock_status: v.stock_status || p.stock_status,
        stock_quantity: v.stock_quantity ?? null,
        image_url: v.image?.src || p.main_image_url,
        source_product_title: p.name + (sizeLabel ? ` — ${sizeLabel}` : ""),
        source_type: "variation",
      });
    });
    if (sizeOpts.length < 2) continue;
    sizeOpts.sort((a, b) => sizeSortKey(a.option_label) - sizeSortKey(b.option_label));
    out.push({
      base_name: p.name,
      display_name: p.name,
      product_type: productType,
      grouping_type: "by_size",
      primary_category_slugs: p.category_slugs || [],
      effective_category_slugs: p.category_slugs || [],
      image_url: p.main_image_url,
      shared_attributes: {},
      confidence: 0.95,
      reasons: ["existing Woo variable product with size variations"],
      warnings: [],
      slug: slugify(`${productType}-${p.name}-${p.woo_id}`),
      options: sizeOpts,
    });
  }
  return out;
}

async function suggest(supabase: any, productType: "costume" | "latex_balloon", limit = 2000, dryRun = false) {
  // Pull candidate products in batches.
  const all: ProductRow[] = [];
  let from = 0;
  const batch = 1000;
  while (all.length < limit) {
    const { data, error } = await supabase
      .from("products")
      .select("id,woo_id,name,product_type,status,catalog_visibility,stock_status,price,regular_price,sale_price,sku,main_image_url,category_slugs,derived_category_slugs,color_family,color_exact,full_payload")
      .eq("status", "publish")
      .range(from, from + batch - 1);
    if (error) throw error;
    if (!data || !data.length) break;
    all.push(...(data as any));
    if (data.length < batch) break;
    from += batch;
  }

  const filtered = all.filter((p) => productType === "costume" ? isCostume(p) : isLatexBalloon(p));

  const simple = buildSimpleSizeGroups(filtered, productType);
  const variable = buildVariableGroups(filtered, productType);
  const proposals = [...simple, ...variable].sort((a, b) => b.confidence - a.confidence);

  if (dryRun) {
    return { proposals, counts: { candidates: filtered.length, simple_groups: simple.length, variable_groups: variable.length } };
  }

  // Persist as suggestions (only if a group with the same slug doesn't already exist).
  let inserted = 0;
  for (const prop of proposals) {
    const { data: existing } = await supabase
      .from("virtual_product_groups")
      .select("id")
      .eq("slug", prop.slug)
      .maybeSingle();
    if (existing?.id) continue;
    const { data: g, error: gErr } = await supabase
      .from("virtual_product_groups")
      .insert({
        display_name: prop.display_name,
        base_name: prop.base_name,
        product_type: prop.product_type,
        grouping_type: prop.grouping_type,
        primary_category_slugs: prop.primary_category_slugs,
        effective_category_slugs: prop.effective_category_slugs,
        image_url: prop.image_url,
        shared_attributes: prop.shared_attributes,
        confidence: prop.confidence,
        reasons: prop.reasons,
        warnings: prop.warnings,
        slug: prop.slug,
        status: "suggested",
        approved: false,
      })
      .select("id")
      .single();
    if (gErr || !g) continue;
    const rows = prop.options.map((o) => ({ ...o, virtual_group_id: g.id }));
    await supabase.from("virtual_product_options").insert(rows);
    inserted++;
  }
  return { inserted, total_proposals: proposals.length, counts: { candidates: filtered.length } };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);
  const url = new URL(req.url);

  try {
    if (req.method === "GET") {
      const status = url.searchParams.get("status") || "suggested";
      let q = supabase
        .from("virtual_product_groups")
        .select("*, virtual_product_options(*)")
        .order("confidence", { ascending: false })
        .limit(500);
      if (status !== "all") q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw error;
      return new Response(JSON.stringify({ groups: data || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action;

    if (action === "suggest") {
      const productType = body.product_type === "latex_balloon" ? "latex_balloon" : "costume";
      const dryRun = body.dry_run === true;
      const limit = Math.min(Number(body.limit) || 2000, 10000);
      const result = await suggest(supabase, productType, limit, dryRun);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "approve" || action === "reject") {
      const id = body.id;
      if (!id) return new Response(JSON.stringify({ error: "id required" }), { status: 400, headers: corsHeaders });
      const update = action === "approve"
        ? { status: "approved", approved: true, reviewed: true }
        : { status: "rejected", approved: false, reviewed: true };
      const { error } = await supabase.from("virtual_product_groups").update(update).eq("id", id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "delete") {
      const id = body.id;
      if (!id) return new Response(JSON.stringify({ error: "id required" }), { status: 400, headers: corsHeaders });
      const { error } = await supabase.from("virtual_product_groups").delete().eq("id", id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "unknown action" }), { status: 400, headers: corsHeaders });
  } catch (e) {
    console.error("virtual-groups error", e);
    return new Response(JSON.stringify({ error: String((e as Error).message || e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});