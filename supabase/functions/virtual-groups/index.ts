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
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// ---------- size detection ----------
function normalizeForMatch(s: string) {
  return s.toLowerCase().replace(/[\s\-_/]+/g, " ").replace(/\s+/g, " ").trim();
}

// Costume size detection. Loosely scans the whole title (not just the end), captures
// every size/audience token it finds, then strips them to leave a base name.
const COSTUME_LETTER_SIZE = /\b(xxs|xs|s|m|l|xl|xxl|2xl|3xl|4xl|5xl|small|medium|large|x-?large|xx-?large)\b/gi;
const COSTUME_NUMERIC_RANGE = /\b\d{1,2}\s*(?:t|to|–|—|-)\s*\d{1,2}\s*x?\b/gi; // 7-8, 10 to 12, 4-6X, 3T-4T (handled below)
const COSTUME_TODDLER_T = /\b\d{1,2}t(?:\s*[-–—]\s*\d{1,2}t)?\b/gi;            // 3T or 3T-4T
const COSTUME_AUDIENCE  = /\b(adult|adults|child|children|kid|kids|youth|toddler|infant|newborn|teen|baby|men'?s|mens|women'?s|womens|boy'?s|boys|girl'?s|girls)\b/gi;
const COSTUME_QUALIFIER = /\b(deluxe|classic|standard|std|one\s*size|onesize|os|plus\s*size|plus)\b/gi;
const COSTUME_TRAILING_NUMS = /\s*\d{2,3}\s*[-–to]+\s*\d{2,3}\s*$/i; // "42 to 46"

function detectCostumeSizes(name: string): string[] {
  const sizes = new Set<string>();
  for (const m of name.matchAll(COSTUME_LETTER_SIZE)) sizes.add(m[0].toUpperCase().replace(/\s+/g, "").replace("X-LARGE","XL").replace("XX-LARGE","XXL"));
  for (const m of name.matchAll(COSTUME_TODDLER_T)) sizes.add(m[0].toUpperCase().replace(/\s+/g, ""));
  for (const m of name.matchAll(COSTUME_NUMERIC_RANGE)) {
    const cleaned = m[0].toUpperCase().replace(/\s*TO\s*/i, "-").replace(/\s+/g, "");
    if (/T/.test(cleaned)) continue; // already captured via COSTUME_TODDLER_T
    sizes.add(cleaned);
  }
  if (/\bone\s*size\b|\bos\b/i.test(name)) sizes.add("OS");
  if (/\bplus\s*size\b/i.test(name)) sizes.add("PLUS");
  return [...sizes];
}

function stripCostumeSize(name: string): { base: string; sizeLabel: string | null; sizeNorm: string | null } {
  const sizes = detectCostumeSizes(name);
  if (!sizes.length) return { base: name.trim(), sizeLabel: null, sizeNorm: null };

  // Build a human size label: prefer letter+range (e.g. "M 7-8"); else any.
  const letter = sizes.find((s) => /^(XXS|XS|S|M|L|XL|XXL|2XL|3XL|4XL|5XL|SMALL|MEDIUM|LARGE)$/.test(s));
  const range  = sizes.find((s) => /^\d/.test(s));
  const sizeLabel = [letter, range].filter(Boolean).join(" ") || sizes[0];

  // Strip every detected size + audience + qualifier + "Costume" + trailing numeric ranges
  let base = name;
  base = base.replace(COSTUME_LETTER_SIZE, " ");
  base = base.replace(COSTUME_TODDLER_T, " ");
  base = base.replace(COSTUME_NUMERIC_RANGE, " ");
  base = base.replace(COSTUME_AUDIENCE, " ");
  base = base.replace(COSTUME_QUALIFIER, " ");
  base = base.replace(COSTUME_TRAILING_NUMS, " ");
  base = base.replace(/\bcostume\b/gi, " ");
  base = base.replace(/[\s\-–—,()]+/g, " ").replace(/\s+/g, " ").trim();
  if (base.length < 3) return { base: name.trim(), sizeLabel: null, sizeNorm: null };
  return { base, sizeLabel, sizeNorm: normalizeForMatch(sizeLabel) };
}

// Balloon size detection: scans the whole title for inch sizes and Q-form sizes.
// NOTE: no trailing \b after the unit because " and ” are non-word characters.
const BALLOON_INCH = /\b(\d{1,2})\s*(?:inches?|inch|in\b|"|”|''|'')/gi;
const BALLOON_Q    = /\b(160|260|350)\s*[qb]?\b/gi;
const BALLOON_SHAPE_TOKEN = /\b(jumbo|super\s*shape|supershape|microfoil|standard|round|heart|star)\b/gi;

function detectBalloonSizes(name: string, slugs: string[] = []): string[] {
  const sizes = new Set<string>();
  for (const m of name.matchAll(BALLOON_INCH)) {
    const n = parseInt(m[1], 10);
    if (n >= 3 && n <= 60) sizes.add(`${n} inch`);
  }
  for (const m of name.matchAll(BALLOON_Q)) sizes.add(`${m[1]}Q`);
  if (/\bjumbo\b/i.test(name)) sizes.add("Jumbo");
  // Fallback: infer size from category slugs (e.g. "260q", "5-inch", "11-inch")
  if (sizes.size === 0) {
    for (const s of slugs.map((x) => x.toLowerCase())) {
      const inch = s.match(/^(\d{1,2})-inch$/);
      if (inch) { sizes.add(`${parseInt(inch[1], 10)} inch`); continue; }
      const q = s.match(/^(160|260|350)q$/);
      if (q) { sizes.add(`${q[1]}Q`); continue; }
    }
  }
  return [...sizes];
}

function stripBalloonSize(name: string, slugs: string[] = []): { base: string; sizeLabel: string | null; sizeNorm: string | null } {
  const sizes = detectBalloonSizes(name, slugs);
  if (!sizes.length) return { base: name.trim(), sizeLabel: null, sizeNorm: null };
  const sizeLabel = sizes[0];
  let base = name;
  base = base.replace(BALLOON_INCH, " ");
  base = base.replace(BALLOON_Q, " ");
  // Don't kill words like "Latex Balloon" — those are part of base. Just normalize.
  base = base.replace(/\b(\d{1,3})\s*(?:ct|pk|pack|count)\.?/gi, " ");
  base = base.replace(/[\s\-–—,()&]+/g, " ").replace(/\s+/g, " ").trim();
  if (base.length < 3) return { base: name.trim(), sizeLabel, sizeNorm: sizeLabel };
  return { base, sizeLabel, sizeNorm: sizeLabel };
}

function sizeSortKey(label: string): number {
  const l = label.toLowerCase();
  const inch = l.match(/(\d+)\s*(?:inch|in|")/);
  if (inch) return parseInt(inch[1], 10);
  const q = l.match(/^(\d+)\s*q$/);
  if (q) return 1000 + parseInt(q[1], 10);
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
  if (slugs.some((s) => s.includes("latex") || s === "260q" || s.endsWith("-inch") || s === "balloons")) {
    // Only count if also clearly a latex SKU (not a mask, etc.)
    if (/\blatex\b/i.test(p.name) || slugs.some((s) => s.includes("latex") || s === "260q")) return true;
  }
  return /\blatex\s+balloon/i.test(p.name);
}

// Color detection from multiple signals (title, normalized fields, slugs).
const COLOR_WORDS = [
  "white","black","silver","gold","rose gold","red","crimson","burgundy","maroon",
  "pink","hot pink","light pink","fuchsia","magenta","coral","peach","salmon",
  "orange","yellow","mustard","cream","ivory","beige","tan","brown","chocolate",
  "green","lime","mint","sage","emerald","forest","teal","turquoise","aqua",
  "blue","navy","royal blue","baby blue","sky blue","light blue","cobalt",
  "purple","lavender","lilac","violet","plum","mauve","grey","gray","clear","assorted","multi","rainbow",
];
function detectColor(p: ProductRow): { exact: string | null; family: string | null } {
  const exact = (p.color_exact && p.color_exact[0]) || null;
  const family = (p.color_family && p.color_family[0]) || null;
  if (exact || family) return { exact, family };
  const lname = p.name.toLowerCase();
  for (const c of COLOR_WORDS) {
    if (new RegExp(`\\b${c.replace(/ /g, "\\s+")}\\b`, "i").test(lname)) {
      return { exact: c.replace(/\b\w/g, (x) => x.toUpperCase()), family: null };
    }
  }
  // From "shop by color" style slugs
  const slugs = [...(p.category_slugs || []), ...(p.derived_category_slugs || [])];
  for (const s of slugs) {
    const m = s.match(/^(?:color-|shop-by-color-)?([a-z]+(?:-[a-z]+)?)$/);
    if (m && COLOR_WORDS.includes(m[1].replace(/-/g, " "))) {
      const c = m[1].replace(/-/g, " ");
      return { exact: c.replace(/\b\w/g, (x) => x.toUpperCase()), family: null };
    }
  }
  return { exact: null, family: null };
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

type Reject = { woo_id: number; name: string; reason: string };

function buildSimpleSizeGroups(
  products: ProductRow[],
  productType: "costume" | "latex_balloon",
  debug: { rejects: Reject[]; stats: Record<string, number> },
): Proposal[] {
  const stripFn = (p: ProductRow) =>
    productType === "costume"
      ? stripCostumeSize(p.name)
      : stripBalloonSize(p.name, [...(p.category_slugs || []), ...(p.derived_category_slugs || [])]);
  type Item = { p: ProductRow; sizeLabel: string; color?: { exact: string|null; family: string|null } };
  const buckets = new Map<string, { base: string; items: Item[] }>();

  for (const p of products) {
    if (p.product_type === "variable") {
      debug.stats[`${productType}_variable_skipped`] = (debug.stats[`${productType}_variable_skipped`] || 0) + 1;
      continue;
    }
    debug.stats[`${productType}_simple_scanned`] = (debug.stats[`${productType}_simple_scanned`] || 0) + 1;
    const { base, sizeLabel } = stripFn(p);
    if (!sizeLabel) {
      debug.rejects.push({ woo_id: p.woo_id, name: p.name, reason: "no size token detected in title" });
      continue;
    }
    debug.stats[`${productType}_size_detected`] = (debug.stats[`${productType}_size_detected`] || 0) + 1;

    let key: string;
    let color: { exact: string|null; family: string|null } | undefined;
    if (productType === "latex_balloon") {
      color = detectColor(p);
      if (color.exact || color.family) {
        debug.stats.latex_color_detected = (debug.stats.latex_color_detected || 0) + 1;
      } else {
        debug.rejects.push({ woo_id: p.woo_id, name: p.name, reason: "latex: no color detected from title/category/attribute" });
        continue;
      }
      // form: 260Q vs round inch latex
      const isQ = /\b(160|260|350)\s*[qb]\b/i.test(p.name);
      const form = isQ ? "Q" : "ROUND";
      const colorKey = (color.exact || color.family || "").toLowerCase();
      key = `latex|${form}|${colorKey}`;
    } else {
      key = `costume|${groupKey(base)}`;
    }
    if (!key) continue;
    if (!buckets.has(key)) buckets.set(key, { base, items: [] });
    buckets.get(key)!.items.push({ p, sizeLabel, color });
  }

  const proposals: Proposal[] = [];
  for (const { base, items } of buckets.values()) {
    if (items.length < 2) {
      if (items.length === 1) {
        debug.rejects.push({ woo_id: items[0].p.woo_id, name: items[0].p.name, reason: "only 1 size in candidate group (need 2+)" });
      }
      continue;
    }
    // De-dup identical sizes within a bucket
    const bySize = new Map<string, Item>();
    for (const it of items) if (!bySize.has(it.sizeLabel)) bySize.set(it.sizeLabel, it);
    const uniqItems = [...bySize.values()];
    if (uniqItems.length < 2) {
      debug.rejects.push({ woo_id: items[0].p.woo_id, name: items[0].p.name, reason: "all candidates collapsed to one unique size" });
      continue;
    }
    const reasons: string[] = [];
    const warnings: string[] = [];
    let confidence = 0.5;

    // Confidence boosters: shared category slugs, shared image domain, similar prices.
    const allSlugs = uniqItems.map((i) => new Set(i.p.category_slugs || []));
    const sharedSlugs = [...allSlugs[0]].filter((s) => allSlugs.every((set) => set.has(s)));
    if (sharedSlugs.length) { confidence += 0.15; reasons.push(`shared categories: ${sharedSlugs.join(", ")}`); }
    else { warnings.push("source products do not share any WooCommerce category"); }

    const prices = uniqItems.map((i) => Number(i.p.price ?? i.p.regular_price ?? 0)).filter((n) => n > 0);
    if (prices.length >= 2) {
      const med = median(prices);
      const spread = (Math.max(...prices) - Math.min(...prices)) / Math.max(med, 1);
      if (spread <= 0.4) { confidence += 0.1; reasons.push(`price spread ${(spread*100).toFixed(0)}%`); }
      else { warnings.push(`price spread ${(spread*100).toFixed(0)}% across sizes — review`); confidence -= 0.05; }
    }

    if (uniqItems.length >= 3) { confidence += 0.05; reasons.push(`${uniqItems.length} sizes detected`); }
    confidence = Math.max(0, Math.min(1, confidence));

    const effectiveCats = Array.from(new Set(uniqItems.flatMap((i) => i.p.category_slugs || [])));
    const sortedItems = uniqItems.slice().sort((a, b) => sizeSortKey(a.sizeLabel) - sizeSortKey(b.sizeLabel));
    const firstImg = sortedItems.find((i) => i.p.main_image_url)?.p.main_image_url || null;

    // Build a friendlier display name for latex groups: "<Color> Latex Balloon"
    let displayName = base;
    if (productType === "latex_balloon") {
      const c = sortedItems[0].color;
      const colorLabel = c?.exact || c?.family || "";
      const isQ = /\b(160|260|350)\s*[qb]\b/i.test(sortedItems[0].p.name);
      displayName = `${colorLabel} ${isQ ? "Q-Twist Latex Balloon" : "Latex Balloon"}`.replace(/\s+/g, " ").trim();
    }

    proposals.push({
      base_name: base,
      display_name: displayName,
      product_type: productType,
      grouping_type: "by_size",
      primary_category_slugs: sharedSlugs,
      effective_category_slugs: effectiveCats,
      image_url: firstImg,
      shared_attributes: {},
      confidence,
      reasons,
      warnings,
      slug: slugify(`${productType}-${displayName}`),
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
  const debug = { rejects: [] as Reject[], stats: {} as Record<string, number> };
  debug.stats[`${productType}_total_scanned`] = filtered.length;
  debug.stats.all_products_scanned = all.length;

  const simple = buildSimpleSizeGroups(filtered, productType, debug);
  const variable = buildVariableGroups(filtered, productType);
  debug.stats[`${productType}_simple_groups`] = simple.length;
  debug.stats[`${productType}_variable_groups`] = variable.length;

  const proposals = [...simple, ...variable].sort((a, b) => b.confidence - a.confidence);

  // Cap rejects to first 200 to keep response small
  const rejectedSample = debug.rejects.slice(0, 200);

  if (dryRun) {
    return {
      proposals,
      counts: { candidates: filtered.length, simple_groups: simple.length, variable_groups: variable.length },
      debug: { stats: debug.stats, rejected: rejectedSample, rejected_total: debug.rejects.length },
    };
  }

  // Persist as suggestions. Bulk-load existing slugs once to dedupe.
  const { data: existingRows } = await supabase
    .from("virtual_product_groups")
    .select("slug")
    .in("slug", proposals.map((p) => p.slug));
  const existingSlugs = new Set((existingRows || []).map((r: any) => r.slug));
  const fresh = proposals.filter((p) => !existingSlugs.has(p.slug));

  let inserted = 0;
  // Insert groups in batches of 50 with .select() to recover ids, then bulk-insert options.
  for (let i = 0; i < fresh.length; i += 50) {
    const batch = fresh.slice(i, i + 50);
    const { data: insGroups, error: gErr } = await supabase
      .from("virtual_product_groups")
      .insert(batch.map((p) => ({
        display_name: p.display_name,
        base_name: p.base_name,
        product_type: p.product_type,
        grouping_type: p.grouping_type,
        primary_category_slugs: p.primary_category_slugs,
        effective_category_slugs: p.effective_category_slugs,
        image_url: p.image_url,
        shared_attributes: p.shared_attributes,
        confidence: p.confidence,
        reasons: p.reasons,
        warnings: p.warnings,
        slug: p.slug,
        status: "suggested",
        approved: false,
      })))
      .select("id,slug");
    if (gErr || !insGroups) continue;
    const slugToId = new Map<string, string>(insGroups.map((g: any) => [g.slug, g.id]));
    const optionRows: any[] = [];
    for (const p of batch) {
      const gid = slugToId.get(p.slug);
      if (!gid) continue;
      for (const o of p.options) optionRows.push({ ...o, virtual_group_id: gid });
    }
    if (optionRows.length) {
      // Insert options in chunks to stay under request limits.
      for (let j = 0; j < optionRows.length; j += 500) {
        await supabase.from("virtual_product_options").insert(optionRows.slice(j, j + 500));
      }
    }
    inserted += insGroups.length;
  }
  return {
    inserted,
    total_proposals: proposals.length,
    counts: { candidates: filtered.length },
    debug: { stats: debug.stats, rejected: rejectedSample, rejected_total: debug.rejects.length },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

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