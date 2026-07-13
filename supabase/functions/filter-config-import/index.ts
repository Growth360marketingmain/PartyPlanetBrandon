// Seeds category_filter_config, filter_taxonomy, normalization_dictionary and
// filter_review_queue from the approved xlsx filter plan. Admin-only, idempotent.
import { createClient } from "npm:@supabase/supabase-js@2";
import plan from "./plan.json" with { type: "json" };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (s: number, b: unknown) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// Map from the xlsx "Filter Name" (human) to storefront facet_key.
const FACET_MAP: Record<string, string> = {
  "Color": "color_family",
  "Size": "size_norm",
  "Balloon Type": "balloon_type",
  "Occasion": "occasion",
  "Theme": "theme",
  "Character": "character_name",
  "Age / Milestone": "age_group",
  "Age Group": "age_group",
  "Audience": "audience_gender",
  "Pack Size": "pack_count",
  "Product Type": "product_type_norm",
  "Shape": "shape",
  "Material": "material",
  "Finish / Style": "finish",
  "Brand / License": "license",
  "Brand": "license",
  "License": "license",
  "Holiday": "holiday",
  "Sport": "tags_norm",
  "Balloon Compatibility": "balloon_type",
  "Costume Type": "product_type_norm",
  "Tableware Type": "product_type_norm",
  "Decoration Type": "product_type_norm",
  "Favor Type": "product_type_norm",
  "Gift Wrap Type": "product_type_norm",
  "Military Branch": "tags_norm",
  "Decade": "decade",
  "Season": "season",
  "Inflation Type": "inflation_type",
  "Use / Placement": "placement",
  "Placement": "placement",
  "School": "tags_norm",
  "School Type": "tags_norm",
  "Graduation Year": "tags_norm",
  "Pattern": "finish",
  "Price": "price",
  "Stock Status": "__stock",
};
// Filter group key used inside filter_taxonomy / normalization_dictionary.
const GROUP_FOR_FACET: Record<string, string> = {
  color_family: "color",
  size_norm: "size",
  balloon_type: "balloon_type",
  occasion: "occasion",
  theme: "theme",
  character_name: "character",
  age_group: "age_group",
  audience_gender: "audience",
  pack_count: "pack_size",
  product_type_norm: "product_type",
  shape: "shape",
  material: "material",
  finish: "finish",
  license: "license",
  holiday: "holiday",
  decade: "decade",
  season: "season",
  inflation_type: "inflation_type",
  placement: "placement",
  tags_norm: "tags",
};

function slugify(s: string): string {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
function pathToSlug(path: string): string {
  const leaf = String(path).split(">").pop()?.trim() ?? "";
  return slugify(leaf);
}
// Detect which facet the category itself already fixes → add to suppressed_facets.
function suppressedFor(path: string, note: string): string[] {
  const leaf = String(path).split(">").pop()?.trim().toLowerCase() ?? "";
  const out = new Set<string>();
  const n = (note ?? "").toLowerCase();
  if (/omit size/.test(n) || /size is fixed/.test(n) || /^\d+\s*inch/.test(leaf)) out.add("size_norm");
  if (/omit shape/.test(n) || /shape is fixed/.test(n)) out.add("shape");
  if (/omit character/.test(n) || /character is fixed/.test(n)) out.add("character_name");
  if (/omit color/.test(n) || /color is fixed/.test(n)) out.add("color_family");
  // shop-by-color children fix a color; specific character categories fix character.
  if (path.toLowerCase().includes("shop by color >")) out.add("color_family");
  return Array.from(out);
}

async function requireAdmin(req: Request, supabase: ReturnType<typeof createClient>) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json(401, { error: "unauthorized" });
  const { data: userData } = await supabase.auth.getUser(auth.slice(7));
  const uid = userData?.user?.id;
  if (!uid) return json(401, { error: "unauthorized" });
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
  if (!role) return json(403, { error: "forbidden" });
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method not allowed" });
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const unauthorized = await requireAdmin(req, supabase);
  if (unauthorized) return unauthorized;

  const stats = { config_rows: 0, taxonomy_rows: 0, dict_rows: 0, review_rows: 0 };

  // 1) category_filter_config from Category Filter Plan sheet
  type PlanRow = Record<string, unknown>;
  const configRows: Array<Record<string, unknown>> = [];
  for (const raw of (plan as { plan: PlanRow[] }).plan) {
    const path = String(raw["Full Category Path"] ?? "");
    if (!path) continue;
    const slug = pathToSlug(path);
    const notes = String(raw["Implementation Notes"] ?? "");
    const suppressed = suppressedFor(path, notes);
    const filters: string[] = [];
    for (let i = 1; i <= 6; i++) {
      const name = raw[`Filter ${i}`];
      if (!name) continue;
      const facet = FACET_MAP[String(name).trim()];
      if (facet) filters.push(facet);
    }
    // Always append Stock Status conceptually — hidden facet reserved for future.
    filters.forEach((facet, idx) => {
      configRows.push({
        category_slug: slug,
        category_path: path,
        applies_to_root: null,
        facet_key: facet,
        facet_label: facet.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        display: facet === "price" ? "range" : "checkbox",
        position: idx + 1,
        enabled: true,
        options: {},
        suppressed_facets: suppressed,
        notes: notes || null,
      });
    });
  }
  if (configRows.length) {
    // Dedupe within the plan itself: many category paths collapse to the same
    // leaf slug (e.g. multiple parents have a "kids-birthday" child). Keep the
    // deepest / most specific note per (slug, facet).
    const seen = new Map<string, Record<string, unknown>>();
    for (const r of configRows) {
      const key = `${r.category_slug}::${r.facet_key}`;
      if (!seen.has(key)) seen.set(key, r);
    }
    const deduped = Array.from(seen.values());
    const slugs = Array.from(new Set(deduped.map((r) => r.category_slug as string)));
    for (let i = 0; i < slugs.length; i += 100) {
      const batch = slugs.slice(i, i + 100);
      await supabase.from("category_filter_config").delete().in("category_slug", batch);
    }
    for (let i = 0; i < deduped.length; i += 500) {
      const batch = deduped.slice(i, i + 500);
      const { error } = await supabase.from("category_filter_config").insert(batch);
      if (error) return json(500, { error: `category_filter_config insert: ${error.message}` });
      stats.config_rows += batch.length;
    }
  }

  // 2) filter_taxonomy + normalization_dictionary from "Filter Values" sheet.
  const taxonomyRows: Array<Record<string, unknown>> = [];
  const dictRows: Array<Record<string, unknown>> = [];
  const seenTax = new Set<string>();
  const seenDict = new Set<string>();
  for (const v of (plan as { values: PlanRow[] }).values) {
    const filterName = String(v["Filter Name"] ?? "");
    const facet = FACET_MAP[filterName.trim()];
    if (!facet || facet === "price" || facet === "__stock") continue;
    const group = GROUP_FOR_FACET[facet];
    if (!group) continue;
    const suggested = String(v["Suggested Values or Dynamic Rule"] ?? "");
    // Extract comma / semicolon / slash separated candidate values.
    const candidates = suggested
      .split(/[,;]|(?<!\d)\/(?!\d)/)
      .map((s) => s.replace(/[.\uFEFF]+$/, "").trim())
      .filter((s) => s && !/^(where|use|hide|show|create|do not|normalize|only|dynamic|slider)/i.test(s) && s.length < 60);
    for (const raw of candidates) {
      const val = raw.replace(/\s+/g, " ").replace(/^and\s+/i, "").trim();
      if (!val) continue;
      const slug = slugify(val);
      const taxKey = `${group}::${val.toLowerCase()}`;
      if (!seenTax.has(taxKey)) {
        seenTax.add(taxKey);
        taxonomyRows.push({
          filter_group: group,
          filter_value: val,
          display_label: val,
          slug,
          is_active: true,
          sort_order: 100,
        });
      }
      const dictKey = `${group}::${val.toLowerCase()}`;
      if (!seenDict.has(dictKey)) {
        seenDict.add(dictKey);
        dictRows.push({
          kind: group,
          raw_value: val,
          normalized_value: val,
          normalized_group: group,
          source: "plan_import",
          confidence: 1.0,
          reviewed: true,
        });
      }
    }
  }
  // Bulk-friendly path: fetch existing (group, lower(value)) keys once, then
  // insert only the missing rows. Handles the case-insensitive unique index.
  const { data: existingTax } = await supabase.from("filter_taxonomy").select("filter_group,filter_value");
  const existingTaxKeys = new Set<string>((existingTax ?? []).map((r: any) => `${r.filter_group}::${String(r.filter_value).toLowerCase()}`));
  const taxToInsert = taxonomyRows.filter((r) => {
    const k = `${r.filter_group}::${String(r.filter_value).toLowerCase()}`;
    if (existingTaxKeys.has(k)) return false;
    existingTaxKeys.add(k);
    return true;
  });
  for (let i = 0; i < taxToInsert.length; i += 500) {
    const batch = taxToInsert.slice(i, i + 500);
    const { error } = await supabase.from("filter_taxonomy").insert(batch);
    if (error) return json(500, { error: `filter_taxonomy insert: ${error.message}` });
    stats.taxonomy_rows += batch.length;
  }

  const { data: existingDict } = await supabase.from("normalization_dictionary").select("kind,raw_value");
  const existingDictKeys = new Set<string>((existingDict ?? []).map((r: any) => `${r.kind}::${String(r.raw_value).toLowerCase()}`));
  const dictToInsert = dictRows.filter((r) => {
    const k = `${r.kind}::${String(r.raw_value).toLowerCase()}`;
    if (existingDictKeys.has(k)) return false;
    existingDictKeys.add(k);
    return true;
  });
  for (let i = 0; i < dictToInsert.length; i += 500) {
    const batch = dictToInsert.slice(i, i + 500);
    const { error } = await supabase.from("normalization_dictionary").insert(batch);
    if (error) return json(500, { error: `normalization_dictionary insert: ${error.message}` });
    stats.dict_rows += batch.length;
  }

  // 3) Cleanup flags → review queue (pending).
  const reviewRows: Array<Record<string, unknown>> = [];
  for (const f of (plan as { cleanup: PlanRow[] }).cleanup) {
    const pid = Number(f["Product ID"] ?? 0);
    if (!Number.isFinite(pid) || pid <= 0) continue;
    reviewRows.push({
      woo_product_id: pid,
      sku: f["SKU"] ? String(f["SKU"]) : null,
      product_name: f["Product Name"] ? String(f["Product Name"]) : null,
      category_path: f["Category Assignment"] ? String(f["Category Assignment"]) : null,
      filter_group: null,
      suggested_value: null,
      confidence: null,
      reason: `${f["Reason Flagged"] ?? ""} — ${f["Recommended Action"] ?? ""}`.trim(),
      status: "pending",
    });
  }
  if (reviewRows.length) {
    const { error } = await supabase.from("filter_review_queue").upsert(reviewRows, { ignoreDuplicates: true });
    if (error) console.error("[filter-config-import] review upsert:", error.message);
    else stats.review_rows = reviewRows.length;
  }

  return json(200, { ok: true, ...stats });
});
