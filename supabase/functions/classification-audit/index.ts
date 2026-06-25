// Catalog classification audit.
//
// POST ?op=run&per_bucket=25  -> runs a fresh audit batch
// GET  ?op=latest              -> returns the latest run + items
//
// Strategy:
//  1. For each bucket (Balloons, Costumes, Tableware, ...) sample N products
//     where category_slugs or name match the bucket pattern.
//  2. Run the dictionary-driven normalizer to extract attributes.
//  3. Build recommended categories using:
//        - existing Woo categories (kept)
//        - editorial roll-up slugs (Balloons, Birthdays, Costumes, ...)
//        - shop-by-color slugs (color-pink, color-gold, ...)
//        - theme/character/license/holiday/occasion slugs
//  4. If confidence < 0.4 OR no recommendations beyond the existing categories,
//     call Lovable AI Gateway (gemini-3-flash-preview) for one structured
//     suggestion per product. Result is merged and ai_used=true is recorded.
//  5. Build recommended_filters per bucket using a static map (matches the
//     spec the user provided).
//  6. Build recommended_variation_selectors from the product's existing Woo
//     variations + a "suggestion" when size/color exists as a non-variable
//     attribute.
//  7. Persist into classification_runs + classification_audit.

import { createClient } from "npm:@supabase/supabase-js@2";
import { loadDictionaries, normalizeProductWithDict } from "../_shared/normalizer_v2.ts";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// 13 buckets covering the full catalog
const BUCKETS: Array<{ label: string; matchers: string[] }> = [
  { label: "Balloons", matchers: ["balloon"] },
  { label: "Balloon Bouquets", matchers: ["bouquet"] },
  { label: "Birthday Themes", matchers: ["birthday"] },
  { label: "Costumes", matchers: ["costume"] },
  { label: "Costume Accessories", matchers: ["wig", "mask", "hat", "accessor"] },
  { label: "Party Supplies", matchers: ["party-supplies", "party supply"] },
  { label: "Tableware / Catering", matchers: ["plate", "napkin", "cup", "tableware", "cutlery"] },
  { label: "Decorations", matchers: ["decor", "banner", "garland", "backdrop", "centerpiece"] },
  { label: "Candy / Favors", matchers: ["candy", "favor"] },
  { label: "Seasonal", matchers: ["halloween", "christmas", "easter", "valentine", "thanksgiving", "fourth-of-july"] },
  { label: "Shop by Color", matchers: ["pink", "gold", "silver", "black", "white", "red"] },
  { label: "Themes & Occasions", matchers: ["graduation", "wedding", "anniversary", "baby-shower", "retirement"] },
  { label: "Custom Printing", matchers: ["custom", "personalized", "print"] },
];

const FILTERS_BY_BUCKET: Record<string, string[]> = {
  "Balloons": ["Balloon Type","Size","Shape","Material","Finish","Brand","Color","Occasion","Theme / Character","Inflation Type","Pack Count"],
  "Balloon Bouquets": ["Occasion","Theme","Color","Bouquet Size","Number of Balloons","Balloon Type","Customizable","Pickup / Delivery"],
  "Birthday Themes": ["Theme","Character / License","Color","Age Group","Audience / Gender","Product Type"],
  "Costumes": ["Audience / Gender","Age Group","Size","Theme","Character / License","Costume Type","Color","Decade","Occasion"],
  "Costume Accessories": ["Accessory Type","Theme","Character","Color","Audience","Occasion"],
  "Party Supplies": ["Product Type","Color","Occasion","Theme","Pack Count","Material","Size"],
  "Tableware / Catering": ["Item Type","Color","Pack Count","Material","Size","Shape","Occasion","Theme"],
  "Decorations": ["Decoration Type","Color","Occasion","Theme","Material","Size","Indoor / Outdoor","Placement"],
  "Candy / Favors": ["Favor Type","Candy Type","Color","Flavor","Pack Count","Theme","Occasion","Age Group"],
  "Seasonal": ["Holiday","Product Type","Theme","Color","Indoor / Outdoor","Occasion"],
  "Shop by Color": ["Color Family","Exact Color","Product Type","Occasion","Theme","Price"],
  "Themes & Occasions": ["Occasion","Theme","Product Type","Color","Character / License","Price"],
  "Custom Printing": ["Print Product Type","Print Size","Print Material","Turnaround Time","Customizable"],
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function buildRecommendedCategories(p: any, norm: any, currentSlugs: string[]): { slug: string; reason: string }[] {
  const out = new Map<string, string>();
  // keep existing
  for (const s of currentSlugs) out.set(s, "kept from WooCommerce");

  const title = (p?.name ?? "").toLowerCase();
  const has = (kw: string) => title.includes(kw) || currentSlugs.some((s) => s.includes(kw));

  // Editorial roll-ups
  if (has("balloon")) out.set("balloons", "balloon product");
  if (has("costume")) out.set("costumes", "costume product");
  if (has("plate") || has("napkin") || has("cup") || has("tableware") || has("cutlery")) {
    out.set("party-supplies", "tableware item");
    out.set("tableware", "tableware item");
  }
  if (has("decor") || has("banner") || has("garland") || has("backdrop") || has("centerpiece")) {
    out.set("decorations", "decor item");
  }
  if (has("candy") || has("favor")) out.set("candy-favors", "candy/favor item");
  if (has("birthday")) out.set("birthdays", "birthday product");

  // Themes / characters / licenses
  for (const t of norm.theme ?? []) out.set(`theme-${slugify(t)}`, `theme: ${t}`);
  for (const c of norm.character_name ?? []) out.set(slugify(c), `character: ${c}`);
  for (const l of norm.license ?? []) out.set(slugify(l), `license: ${l}`);

  // Occasions / holidays
  for (const o of norm.occasion ?? []) out.set(slugify(o), `occasion: ${o}`);
  for (const h of norm.holiday ?? []) {
    out.set(slugify(h), `holiday: ${h}`);
    out.set("seasonal", `holiday: ${h}`);
  }

  // Shop by color
  for (const fam of norm.color_family ?? []) out.set(`color-${slugify(fam)}`, `color: ${fam}`);

  return Array.from(out.entries()).map(([slug, reason]) => ({ slug, reason }));
}

function buildVariationSelectors(p: any): { name: string; options: string[]; source: "woo_variation" | "suggestion" }[] {
  const out: { name: string; options: string[]; source: "woo_variation" | "suggestion" }[] = [];
  const attrs: any[] = Array.isArray(p?.attributes) ? p.attributes : [];
  for (const a of attrs) {
    const name = String(a?.name ?? "");
    const opts = Array.isArray(a?.options) ? a.options.map(String) : [];
    if (!name || opts.length === 0) continue;
    const isVar = !!(a?.variation);
    const isSizeOrColor = /size|color|colour|pack/i.test(name);
    if (isVar) {
      out.push({ name, options: opts, source: "woo_variation" });
    } else if (isSizeOrColor && opts.length > 1) {
      out.push({ name: `${name} (suggest making variable)`, options: opts, source: "suggestion" });
    }
  }
  return out;
}

async function maybeAiSuggest(productName: string, currentCats: string[], norm: any) {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return null;
  const sys = `You are classifying a party-supply product for a multi-faceted ecommerce catalog.
Return concise category slugs (kebab-case) where a customer would browse for this product.
Examples: balloons, costumes, party-supplies, tableware, decorations, birthdays, halloween, bluey, color-pink, graduation, gasparilla.
Also propose normalized attribute values where confident.`;
  const user = `Product: ${productName}
Current Woo categories: ${currentCats.join(", ") || "(none)"}
Detected attributes: ${JSON.stringify({
    color_family: norm.color_family, theme: norm.theme, character: norm.character_name,
    license: norm.license, occasion: norm.occasion, holiday: norm.holiday,
    product_type: norm.product_type_norm,
  })}`;
  const body = {
    model: "google/gemini-3-flash-preview",
    messages: [
      { role: "system", content: sys },
      { role: "user", content: user },
    ],
    tools: [{
      type: "function",
      function: {
        name: "suggest_classification",
        description: "Return recommended category slugs and attribute values",
        parameters: {
          type: "object",
          properties: {
            categories: { type: "array", items: { type: "string" } },
            theme: { type: "array", items: { type: "string" } },
            character: { type: "array", items: { type: "string" } },
            occasion: { type: "array", items: { type: "string" } },
            color_family: { type: "array", items: { type: "string" } },
            confidence: { type: "number" },
            notes: { type: "string" },
          },
          required: ["categories", "confidence"],
          additionalProperties: false,
        },
      },
    }],
    tool_choice: { type: "function", function: { name: "suggest_classification" } },
  };
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { error: `ai ${res.status}` };
    const data = await res.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) return null;
    return JSON.parse(args);
  } catch (e) {
    return { error: String(e) };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Auth: admin OR sync secret
  const cronSecret = (Deno.env.get("WOO_SYNC_SECRET") ?? "").trim();
  const headerSecret = (req.headers.get("x-sync-secret") ?? "").trim();
  const isCron = !!cronSecret && headerSecret === cronSecret;
  if (!isCron) {
    const gate = await requireAdmin(req, corsHeaders);
    if (gate instanceof Response) return gate;
  }

  const url = new URL(req.url);
  const op = url.searchParams.get("op") ?? "run";

  if (op === "latest") {
    const { data: run } = await supabase
      .from("classification_runs").select("*")
      .order("started_at", { ascending: false }).limit(1).maybeSingle();
    if (!run) return json(200, { run: null, items: [] });
    const { data: items } = await supabase
      .from("classification_audit").select("*")
      .eq("run_id", run.id).order("bucket", { ascending: true });
    return json(200, { run, items: items ?? [] });
  }

  if (op !== "run") return json(400, { error: "unknown op" });

  const perBucket = Math.min(50, Math.max(5, parseInt(url.searchParams.get("per_bucket") || "25", 10)));
  const useAi = url.searchParams.get("ai") !== "0";
  const aiThreshold = parseFloat(url.searchParams.get("ai_threshold") || "0.4");

  const { data: runRow, error: runErr } = await supabase
    .from("classification_runs")
    .insert({ status: "running", sample_size: 0, notes: `per_bucket=${perBucket}, ai=${useAi}` })
    .select().single();
  if (runErr || !runRow) return json(500, { error: runErr?.message ?? "run insert failed" });

  const dict = await loadDictionaries(supabase);
  let total = 0;
  let aiCalls = 0;

  for (const bucket of BUCKETS) {
    // Build OR clause across all matchers
    const orParts: string[] = [];
    for (const m of bucket.matchers) {
      orParts.push(`name.ilike.%${m}%`);
      orParts.push(`category_slugs.cs.{${m}}`);
    }
    const { data: rows } = await supabase
      .from("products")
      .select("woo_id,name,category_slugs,category_names,full_payload")
      .or(orParts.join(","))
      .limit(perBucket);

    for (const r of rows ?? []) {
      const p = r.full_payload ?? {};
      const norm = normalizeProductWithDict(p, r.category_slugs ?? [], dict);
      const recommended = buildRecommendedCategories(p, norm, r.category_slugs ?? []);
      const variations = buildVariationSelectors(p);

      const newSlugs = recommended.filter((c) => !(r.category_slugs ?? []).includes(c.slug));
      let aiUsed = false;
      let aiResult: any = null;
      const lowConfidence = norm.confidence < aiThreshold || newSlugs.length === 0;
      if (useAi && lowConfidence) {
        aiCalls += 1;
        aiResult = await maybeAiSuggest(r.name, r.category_names ?? [], norm);
        if (aiResult && !aiResult.error && Array.isArray(aiResult.categories)) {
          aiUsed = true;
          for (const c of aiResult.categories) {
            const slug = slugify(String(c));
            if (slug && !recommended.find((x) => x.slug === slug)) {
              recommended.push({ slug, reason: "AI suggestion" });
            }
          }
        }
      }

      const needsReview: string[] = [];
      if (norm.unmapped.length) needsReview.push(`${norm.unmapped.length} unmapped attribute value(s)`);
      if (recommended.length === (r.category_slugs ?? []).length) needsReview.push("No new categories suggested");
      if (norm.confidence < 0.3) needsReview.push("Low confidence");
      if (aiResult?.error) needsReview.push(`AI error: ${aiResult.error}`);

      await supabase.from("classification_audit").insert({
        run_id: runRow.id,
        bucket: bucket.label,
        woo_id: r.woo_id,
        product_name: r.name,
        current_categories: r.category_names ?? [],
        current_tags: (p.tags ?? []).map((t: any) => t?.name).filter(Boolean),
        current_attributes: (p.attributes ?? []).map((a: any) => ({
          name: a?.name, options: a?.options, variation: !!a?.variation,
        })),
        current_variations: Array.isArray(p.variations) ? p.variations : [],
        recommended_categories: recommended,
        recommended_attributes: {
          color_family: norm.color_family,
          color_exact: norm.color_exact,
          size: norm.size_norm,
          pack_count: norm.pack_count,
          material: norm.material,
          theme: norm.theme,
          character: norm.character_name,
          license: norm.license,
          occasion: norm.occasion,
          holiday: norm.holiday,
          audience: norm.audience_gender,
          age_group: norm.age_group,
          balloon_type: norm.balloon_type,
          inflation_type: norm.inflation_type,
          brand: norm.brand,
          product_type: norm.product_type_norm,
          ai_extra: aiUsed ? {
            theme: aiResult?.theme, character: aiResult?.character,
            occasion: aiResult?.occasion, color_family: aiResult?.color_family,
          } : null,
        },
        recommended_filters: FILTERS_BY_BUCKET[bucket.label] ?? [],
        recommended_variation_selectors: variations,
        multi_category: recommended.length > (r.category_slugs ?? []).length,
        ai_used: aiUsed,
        confidence: aiUsed && aiResult?.confidence ? Math.max(norm.confidence, aiResult.confidence) : norm.confidence,
        needs_review: needsReview,
        status: "pending",
      });
      total += 1;
    }
  }

  await supabase.from("classification_runs").update({
    status: "completed", sample_size: total, finished_at: new Date().toISOString(),
    notes: `per_bucket=${perBucket}, ai_calls=${aiCalls}`,
  }).eq("id", runRow.id);

  return json(200, { ok: true, run_id: runRow.id, total, ai_calls: aiCalls });
});