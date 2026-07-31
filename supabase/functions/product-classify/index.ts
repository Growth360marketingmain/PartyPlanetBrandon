// Automatic filter-value classifier. Idempotent, invoked from woo-webhook and
// from the admin dashboard. Reads a product + its variations from the local
// mirror (no Woo API calls — mirror is already the source of truth for the
// classifier), matches text signals against the approved filter_taxonomy /
// normalization_dictionary, and writes derived values into products_clean.
// High-confidence matches are applied; medium go into products_clean with
// needs_review=true; low-confidence unknown terms are logged for admin review.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (s: number, b: unknown) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// Map filter_group → the clean_* column(s) it fills on products_clean.
// First entry is the scalar target; second (optional) is an array secondary column.
const GROUP_TO_CLEAN: Record<string, { scalar: string; array?: string }> = {
  color: { scalar: "clean_color_family", array: "clean_color_secondary" },
  size: { scalar: "clean_size" },
  balloon_type: { scalar: "clean_balloon_type" },
  occasion: { scalar: "clean_occasion" },
  theme: { scalar: "clean_theme" },
  character: { scalar: "clean_character" },
  age_group: { scalar: "clean_audience" },
  audience: { scalar: "clean_audience" },
  pack_size: { scalar: "clean_pack_size" },
  product_type: { scalar: "clean_product_type" },
  shape: { scalar: "clean_shape" },
  material: { scalar: "clean_material" },
  holiday: { scalar: "clean_holiday" },
  balloon_size: { scalar: "clean_balloon_size" },
  brand: { scalar: "clean_brand" },
};

type Product = {
  woo_id: number; name: string; slug: string; sku: string | null; brand: string | null;
  short_description: string | null; category_slugs: string[] | null; category_names: string[] | null;
  category_paths: string[] | null; product_type: string | null; full_payload: any;
};

type DictEntry = { kind: string; raw_value: string; normalized_value: string; normalized_group: string | null };

const HIGH = 0.85;
const MED = 0.55;

function tokens(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9\s\-\/']/g, " ").split(/\s+/).filter(Boolean);
}
function buildText(p: Product, variations: Array<{ full_payload: any }>): string {
  const desc = (p.full_payload?.description ?? "") + " " + (p.short_description ?? "");
  const tags = Array.isArray(p.full_payload?.tags) ? p.full_payload.tags.map((t: any) => t?.name ?? "").join(" ") : "";
  const attrs = Array.isArray(p.full_payload?.attributes)
    ? p.full_payload.attributes
        .map((a: any) => `${a?.name ?? ""} ${Array.isArray(a?.options) ? a.options.join(" ") : ""}`)
        .join(" ")
    : "";
  const varAttrs = variations
    .flatMap((v) => Array.isArray(v.full_payload?.attributes) ? v.full_payload.attributes.map((a: any) => `${a?.name ?? ""} ${a?.option ?? ""}`) : [])
    .join(" ");
  return [
    p.name, p.sku, p.brand, desc, tags, attrs, varAttrs,
    (p.category_names ?? []).join(" "), (p.category_paths ?? []).join(" "),
  ].filter(Boolean).join(" ").replace(/<[^>]+>/g, " ");
}

function matchGroup(text: string, dictForGroup: DictEntry[]): Array<{ value: string; confidence: number; matched: string }> {
  const t = text.toLowerCase();
  const hits: Array<{ value: string; confidence: number; matched: string }> = [];
  const seen = new Set<string>();
  for (const d of dictForGroup) {
    const raw = d.raw_value.toLowerCase();
    if (!raw || raw.length < 2) continue;
    // Word-boundary match for multi-token, plain includes for single word (safer for slugs).
    const isMulti = raw.includes(" ");
    const pattern = isMulti
      ? new RegExp(`(^|[^a-z0-9])${raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i")
      : new RegExp(`(^|[^a-z0-9])${raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i");
    if (pattern.test(t)) {
      const value = d.normalized_value;
      if (seen.has(value.toLowerCase())) continue;
      seen.add(value.toLowerCase());
      // Confidence: exact normalized-value match = high; slug/synonym = medium+.
      const confidence = raw === value.toLowerCase() ? 0.95 : 0.8;
      hits.push({ value, confidence, matched: d.raw_value });
    }
  }
  return hits;
}

async function classifyOne(supabase: ReturnType<typeof createClient>, woo_id: number) {
  const { data: p } = await supabase.from("products").select(
    "woo_id,name,slug,sku,brand,short_description,category_slugs,category_names,category_paths,product_type,full_payload",
  ).eq("woo_id", woo_id).maybeSingle<Product>();
  if (!p) return { woo_id, skipped: "not_found" };
  const { data: vars } = await supabase.from("product_variations").select("full_payload").eq("woo_product_id", woo_id);
  const text = buildText(p, vars ?? []);

  // Pull dictionary + taxonomy once.
  const { data: dict } = await supabase.from("normalization_dictionary").select("kind,raw_value,normalized_value,normalized_group");
  const dictByGroup = new Map<string, DictEntry[]>();
  for (const d of (dict ?? []) as DictEntry[]) {
    const arr = dictByGroup.get(d.kind) ?? [];
    arr.push(d);
    dictByGroup.set(d.kind, arr);
  }
  const { data: tax } = await supabase.from("filter_taxonomy").select("filter_group,filter_value,is_active");
  const taxByGroup = new Map<string, Set<string>>();
  for (const t of tax ?? []) {
    if (!(t as any).is_active) continue;
    const arr = taxByGroup.get((t as any).filter_group) ?? new Set<string>();
    arr.add(String((t as any).filter_value).toLowerCase());
    taxByGroup.set((t as any).filter_group, arr);
  }

  const cleanUpdate: Record<string, unknown> = {
    woo_product_id: woo_id,
    sku: p.sku,
    raw_name: p.name,
    clean_title: p.name,
    last_cleaned_at: new Date().toISOString(),
  };
  const reviewInserts: Array<Record<string, unknown>> = [];
  const scoreParts: number[] = [];
  let needsReview = false;
  const reviewReasons: string[] = [];

  for (const [group, target] of Object.entries(GROUP_TO_CLEAN)) {
    const dictForGroup = dictByGroup.get(group) ?? [];
    if (!dictForGroup.length) continue;
    const approved = taxByGroup.get(group);
    const hits = matchGroup(text, dictForGroup).filter((h) =>
      // Require the normalized value to be in the approved taxonomy (safety net).
      approved ? approved.has(h.value.toLowerCase()) : true,
    );
    if (hits.length === 0) continue;
    hits.sort((a, b) => b.confidence - a.confidence);
    const best = hits[0];
    if (best.confidence >= HIGH) {
      cleanUpdate[target.scalar] = best.value;
      if (target.array && hits.length > 1) {
        cleanUpdate[target.array] = hits.slice(1, 6).map((h) => h.value);
      }
      scoreParts.push(best.confidence);
    } else if (best.confidence >= MED) {
      cleanUpdate[target.scalar] = best.value;
      needsReview = true;
      reviewReasons.push(`${group}: medium confidence`);
      reviewInserts.push({
        woo_product_id: p.woo_id, sku: p.sku, product_name: p.name,
        category_path: (p.category_paths ?? [])[0] ?? null,
        filter_group: group, suggested_value: best.value,
        confidence: best.confidence, reason: `Matched "${best.matched}" (medium)`,
        status: "pending",
      });
      scoreParts.push(best.confidence);
    } else {
      needsReview = true;
      reviewInserts.push({
        woo_product_id: p.woo_id, sku: p.sku, product_name: p.name,
        category_path: (p.category_paths ?? [])[0] ?? null,
        filter_group: group, suggested_value: best.value,
        confidence: best.confidence, reason: `Low-confidence "${best.matched}"`,
        status: "pending",
      });
    }
  }

  cleanUpdate.confidence_score = scoreParts.length ? scoreParts.reduce((a, b) => a + b, 0) / scoreParts.length : null;
  cleanUpdate.needs_review = needsReview;
  cleanUpdate.review_reason = reviewReasons.length ? reviewReasons.join("; ") : null;

  const { error: upErr } = await supabase.from("products_clean").upsert(cleanUpdate, { onConflict: "woo_product_id" });
  if (upErr) {
    await supabase.from("filter_sync_errors").insert({ woo_product_id: woo_id, phase: "upsert", error: upErr.message });
    return { woo_id, error: upErr.message };
  }
  if (reviewInserts.length) {
    // upsert on the partial unique index (woo_product_id, filter_group, suggested_value) where status='pending'
    for (const r of reviewInserts) {
      await supabase.from("filter_review_queue").upsert(r, {
        onConflict: "woo_product_id,filter_group,suggested_value",
        ignoreDuplicates: true,
      });
    }
  }
  return { woo_id, matched: Object.keys(cleanUpdate).filter((k) => k.startsWith("clean_") && k !== "clean_title").length, needs_review: needsReview };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method not allowed" });
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);

  // Auth gate: only internal service-role callers (woo-webhook, filter-admin)
  // or signed-in admins may trigger (re)classification.
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return json(401, { error: "unauthorized" });
  const token = authHeader.slice(7).trim();
  if (token !== serviceKey) {
    const { data: userData } = await supabase.auth.getUser(token);
    const uid = userData?.user?.id;
    if (!uid) return json(401, { error: "unauthorized" });
    const { data: role } = await supabase
      .from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
    if (!role) return json(403, { error: "forbidden" });
  }

  let body: any = {};
  try { body = await req.json(); } catch { /* ignore */ }
  let ids: number[] = [];
  if (Array.isArray(body.woo_ids)) ids = body.woo_ids.map((n: any) => Number(n)).filter(Number.isFinite);
  else if (Number.isFinite(Number(body.woo_id))) ids = [Number(body.woo_id)];
  else if (body.all === true) {
    const { data } = await supabase.from("products").select("woo_id").limit(20000);
    ids = (data ?? []).map((r: any) => Number(r.woo_id)).filter(Number.isFinite);
  }
  if (!ids.length) return json(400, { error: "provide woo_id, woo_ids, or all:true" });

  const results: Array<Record<string, unknown>> = [];
  // Process serially in small batches so a bad row doesn't block the rest.
  for (const id of ids.slice(0, 500)) {
    try { results.push(await classifyOne(supabase, id)); }
    catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await supabase.from("filter_sync_errors").insert({ woo_product_id: id, phase: "classify", error: msg });
      results.push({ woo_id: id, error: msg });
    }
  }
  return json(200, { ok: true, processed: results.length, results: results.slice(0, 100) });
});
