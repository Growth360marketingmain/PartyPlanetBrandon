// Apply classification rules site-wide — confidence-gated, never guessing.
//
// Priority order (per spec):
//   1. Existing WooCommerce categories
//   2. Existing WooCommerce attributes
//   3. Existing WooCommerce variations
//   4. Existing WooCommerce tags
//   5. Dictionary / synonym mappings
//   6. Title parsing
//   7. Lovable AI classification (only when uncertain AND ai=1)
//
// Rules:
//   - Never overwrite Woo categories. Derived slugs are additive only.
//   - Each derived slug carries a confidence (0..1) from the source above.
//   - Slugs below `min_conf` (default 0.6) never get written; they go to the
//     classification_review_queue with the reasons.
//   - AI is opt-in per request (`ai=1`). When used, AI choices must come from
//     an approved slug allow-list. Anything outside it is logged as
//     "needs_review" and discarded.
//   - Normalized attribute columns are still refreshed from the dictionary,
//     since those are dictionary-bounded and safe.
//
// POST ?page=1&per_page=200&min_conf=0.6&ai=0
//   Returns next_page so the admin UI can chain until done.
// Auth: admin bearer OR x-sync-secret (cron).

import { createClient } from "npm:@supabase/supabase-js@2";
import { loadDictionaries, normalizeProductWithDict } from "../_shared/normalizer_v2.ts";
import { deriveMylarTierSlug, deriveShapeLeafSlugs } from "../_shared/mylarTierRules.ts";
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

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Curated allow-list of editorial slugs derived from the catalog spec.
// AI may only pick from this set; title parsing maps keywords into it.
const ALLOWED_DERIVED_SLUGS = new Set<string>([
  // Top-level editorial buckets
  "balloons", "balloon-bouquets", "costumes", "costume-accessories",
  "party-supplies", "tableware", "decorations", "candy-favors",
  "birthdays", "weddings", "graduation", "baby-shower", "anniversary",
  "retirement", "seasonal", "custom-printing",
  // Holidays
  "halloween", "christmas", "easter", "valentines-day", "thanksgiving",
  "fourth-of-july", "st-patricks-day", "new-years",
]);

type Source =
  | "woo_category" | "woo_attribute" | "woo_variation" | "woo_tag"
  | "dictionary" | "title" | "ai";

type SlugProposal = { slug: string; confidence: number; source: Source; reason: string };

const SOURCE_CONFIDENCE: Record<Source, number> = {
  woo_category: 1.0,
  woo_attribute: 0.9,
  woo_variation: 0.9,
  woo_tag: 0.8,
  dictionary: 0.75,
  title: 0.55,
  ai: 0.5, // capped — AI must be confirmed by overlap to count
};

const TITLE_KEYWORDS: Array<{ kw: RegExp; slug: string }> = [
  { kw: /\bballoons?\b/, slug: "balloons" },
  { kw: /\bbouquets?\b/, slug: "balloon-bouquets" },
  { kw: /\bcostumes?\b/, slug: "costumes" },
  { kw: /\b(plates?|napkins?|cups?|tableware|cutlery|utensils?)\b/, slug: "tableware" },
  { kw: /\b(plates?|napkins?|cups?|tableware|cutlery|utensils?)\b/, slug: "party-supplies" },
  { kw: /\b(decor|banner|garland|backdrop|centerpiece|streamer)\b/, slug: "decorations" },
  { kw: /\b(candy|favors?|gift bags?)\b/, slug: "candy-favors" },
  { kw: /\bbirthdays?\b/, slug: "birthdays" },
  { kw: /\bweddings?\b/, slug: "weddings" },
  { kw: /\bgraduations?\b/, slug: "graduation" },
  { kw: /baby[\s-]?shower/, slug: "baby-shower" },
  { kw: /\b(halloween|spooky)\b/, slug: "halloween" },
  { kw: /\b(christmas|xmas|holiday)\b/, slug: "christmas" },
  { kw: /\beaster\b/, slug: "easter" },
  { kw: /\bvalentines?\b/, slug: "valentines-day" },
  { kw: /\bthanksgiving\b/, slug: "thanksgiving" },
  { kw: /\b(4th of july|fourth of july|independence day)\b/, slug: "fourth-of-july" },
];

function collectProposals(opts: {
  product: any;
  currentSlugs: string[];
  currentNames: string[];
  norm: any;
  aiResult: { categories: string[]; confidence: number } | null;
}): { proposals: SlugProposal[]; reasons: string[] } {
  const { product, currentSlugs, currentNames, norm, aiResult } = opts;
  const proposals = new Map<string, SlugProposal>();
  const reasons: string[] = [];

  const add = (slug: string, source: Source, reason: string, conf?: number) => {
    if (!slug || !ALLOWED_DERIVED_SLUGS.has(slug)) return;
    if (currentSlugs.includes(slug)) return; // already a real Woo category
    const c = conf ?? SOURCE_CONFIDENCE[source];
    const prev = proposals.get(slug);
    if (!prev || c > prev.confidence) {
      proposals.set(slug, { slug, confidence: c, source, reason });
    }
  };

  // 1. Existing Woo categories — only used to seed roll-ups, never overwritten.
  for (const s of currentSlugs) {
    for (const k of TITLE_KEYWORDS) {
      if (k.kw.test(s)) add(k.slug, "woo_category", `from category "${s}"`);
    }
  }

  // 2. Existing Woo attributes
  const attrs: any[] = Array.isArray(product?.attributes) ? product.attributes : [];
  for (const a of attrs) {
    const text = `${a?.name ?? ""} ${(a?.options ?? []).join(" ")}`.toLowerCase();
    for (const k of TITLE_KEYWORDS) {
      if (k.kw.test(text)) add(k.slug, "woo_attribute", `attribute "${a?.name}"`);
    }
  }

  // 3. Existing Woo variations (presence indicates variable product — boosts the parent bucket)
  if (Array.isArray(product?.variations) && product.variations.length > 0) {
    for (const k of TITLE_KEYWORDS) {
      const titleText = `${product?.name ?? ""}`.toLowerCase();
      if (k.kw.test(titleText)) add(k.slug, "woo_variation", "confirmed by variation");
    }
  }

  // 4. Existing Woo tags
  const tags: any[] = Array.isArray(product?.tags) ? product.tags : [];
  for (const t of tags) {
    const tn = (t?.name ?? "").toLowerCase();
    for (const k of TITLE_KEYWORDS) {
      if (k.kw.test(tn)) add(k.slug, "woo_tag", `tag "${t?.name}"`);
    }
  }

  // 5. Dictionary mappings (already extracted into norm.*)
  for (const o of norm.occasion ?? []) {
    const slug = slugify(o);
    if (ALLOWED_DERIVED_SLUGS.has(slug)) add(slug, "dictionary", `occasion: ${o}`);
  }
  for (const h of norm.holiday ?? []) {
    const slug = slugify(h);
    if (ALLOWED_DERIVED_SLUGS.has(slug)) add(slug, "dictionary", `holiday: ${h}`);
    add("seasonal", "dictionary", `holiday: ${h}`);
  }

  // 6. Title parsing
  const title = (product?.name ?? "").toLowerCase();
  for (const k of TITLE_KEYWORDS) {
    if (k.kw.test(title)) add(k.slug, "title", `title matches /${k.kw.source}/`);
  }

  // 7. AI — only counts if it overlaps a slug already proposed by another
  // source, OR if AI confidence is high (>=0.7). Otherwise log as review hint.
  if (aiResult && Array.isArray(aiResult.categories)) {
    const aiConf = Math.min(0.85, Math.max(0, Number(aiResult.confidence) || 0));
    for (const raw of aiResult.categories) {
      const slug = slugify(String(raw));
      if (!ALLOWED_DERIVED_SLUGS.has(slug)) {
        reasons.push(`AI suggested "${slug}" (not in approved slug list)`);
        continue;
      }
      if (proposals.has(slug)) {
        // Confirm — bump confidence slightly
        const p = proposals.get(slug)!;
        proposals.set(slug, { ...p, confidence: Math.min(1, p.confidence + 0.1), reason: `${p.reason} (+ AI confirms)` });
      } else if (aiConf >= 0.7) {
        add(slug, "ai", `AI only (conf ${aiConf.toFixed(2)})`, aiConf);
      } else {
        reasons.push(`AI suggested "${slug}" with low confidence ${aiConf.toFixed(2)}`);
      }
    }
  }

  return { proposals: Array.from(proposals.values()), reasons };
}

async function maybeAiSuggest(productName: string, currentCats: string[], norm: any) {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return null;
  const allowed = Array.from(ALLOWED_DERIVED_SLUGS).join(", ");
  const sys = `You classify party-supply products into a fixed set of editorial categories.
You MUST only return slugs from this approved list: ${allowed}.
Return an empty list if you are not confident.`;
  const user = `Product: ${productName}
Current Woo categories: ${currentCats.join(", ") || "(none)"}
Detected attributes: ${JSON.stringify({
    color_family: norm.color_family, theme: norm.theme,
    occasion: norm.occasion, holiday: norm.holiday,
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
        name: "classify",
        description: "Choose categories from the approved list only.",
        parameters: {
          type: "object",
          properties: {
            categories: { type: "array", items: { type: "string" } },
            confidence: { type: "number" },
          },
          required: ["categories", "confidence"],
          additionalProperties: false,
        },
      },
    }],
    tool_choice: { type: "function", function: { name: "classify" } },
  };
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) return null;
    return JSON.parse(args);
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Auth
  const cronSecret = (Deno.env.get("WOO_SYNC_SECRET") ?? "").trim();
  const headerSecret = (req.headers.get("x-sync-secret") ?? "").trim();
  const isCron = !!cronSecret && headerSecret === cronSecret;
  if (!isCron) {
    const gate = await requireAdmin(req, corsHeaders);
    if (gate instanceof Response) return gate;
  }

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const perPage = Math.min(500, Math.max(50, parseInt(url.searchParams.get("per_page") || "200", 10)));
  const minConf = Math.max(0, Math.min(1, parseFloat(url.searchParams.get("min_conf") || "0.6")));
  const useAi = url.searchParams.get("ai") === "1";
  const aiBudget = Math.max(0, parseInt(url.searchParams.get("ai_budget") || "20", 10));
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const t0 = Date.now();

  try {
    const dict = await loadDictionaries(supabase);
    const { data: rows, error: rErr, count } = await supabase
      .from("products")
      .select("woo_id,name,category_slugs,full_payload", { count: "exact" })
      .order("woo_id", { ascending: true })
      .range(from, to);
    if (rErr) throw new Error("fetch: " + rErr.message);

    let updated = 0;
    let queued = 0;
    let aiCalls = 0;
    for (const r of rows ?? []) {
      const norm = normalizeProductWithDict(r.full_payload ?? {}, r.category_slugs ?? [], dict);

      // First pass: collect proposals from sources 1–6 (no AI).
      const first = collectProposals({
        product: r.full_payload ?? { name: r.name },
        currentSlugs: r.category_slugs ?? [],
        currentNames: [],
        norm,
        aiResult: null,
      });

      // Decide if AI is needed: nothing confident enough yet, and budget remains.
      const haveConfident = first.proposals.some((p) => p.confidence >= minConf);
      let aiResult: any = null;
      if (useAi && !haveConfident && aiCalls < aiBudget) {
        aiCalls += 1;
        aiResult = await maybeAiSuggest(r.name ?? "", r.category_slugs ?? [], norm);
      }

      const final = aiResult
        ? collectProposals({
            product: r.full_payload ?? { name: r.name },
            currentSlugs: r.category_slugs ?? [],
            currentNames: [],
            norm,
            aiResult,
          })
        : first;

      const confident = final.proposals.filter((p) => p.confidence >= minConf);
      const uncertain = final.proposals.filter((p) => p.confidence < minConf);
      const derivedSet = new Set<string>(confident.map((p) => p.slug));
      const tier = deriveMylarTierSlug({ name: r.name, categorySlugs: r.category_slugs ?? [] });
      if (tier) derivedSet.add(tier);
      for (const leaf of deriveShapeLeafSlugs({ name: r.name, categorySlugs: r.category_slugs ?? [] })) {
        derivedSet.add(leaf);
      }
      const derived = Array.from(derivedSet);
      const overallConf = confident.length
        ? confident.reduce((a, b) => a + b.confidence, 0) / confident.length
        : 0;

      // Always refresh normalized attributes (dictionary-bounded, safe).
      const { error: uErr } = await supabase.from("products").update({
        derived_category_slugs: derived,
        sku: norm.sku,
        brand: norm.brand,
        product_type_norm: norm.product_type_norm,
        color_family: norm.color_family,
        color_exact: norm.color_exact,
        size_norm: norm.size_norm,
        size_group: norm.size_group,
        pack_count: norm.pack_count,
        material: norm.material,
        theme: norm.theme,
        character_name: norm.character_name,
        license: norm.license,
        occasion: norm.occasion,
        holiday: norm.holiday,
        audience_gender: norm.audience_gender,
        age_group: norm.age_group,
        balloon_type: norm.balloon_type,
        inflation_type: norm.inflation_type,
        tags_norm: norm.tags_norm,
      }).eq("woo_id", r.woo_id);
      if (!uErr) updated++;

      // Queue for review when nothing confident OR AI was used OR there are
      // uncertain leftovers worth a human glance.
      const needsReview = derived.length === 0 || uncertain.length > 0 || !!aiResult;
      if (needsReview) {
        const reasons: string[] = [...final.reasons];
        if (derived.length === 0) reasons.push(`No proposal reached confidence ${minConf}`);
        if (uncertain.length) reasons.push(`Uncertain: ${uncertain.map((u) => `${u.slug}@${u.confidence.toFixed(2)}`).join(", ")}`);
        if (aiResult) reasons.push(`AI consulted (conf ${(Number(aiResult.confidence) || 0).toFixed(2)})`);

        await supabase.from("classification_review_queue").upsert({
          woo_id: r.woo_id,
          product_name: r.name ?? "",
          current_categories: r.category_slugs ?? [],
          current_tags: ((r.full_payload?.tags ?? []) as any[]).map((t) => t?.name).filter(Boolean),
          current_attributes: ((r.full_payload?.attributes ?? []) as any[]).map((a) => ({
            name: a?.name, options: a?.options, variation: !!a?.variation,
          })),
          proposed_derived_slugs: final.proposals,
          proposed_attributes: {
            theme: norm.theme, character: norm.character_name, license: norm.license,
            occasion: norm.occasion, holiday: norm.holiday,
            color_family: norm.color_family, product_type: norm.product_type_norm,
          },
          reasons,
          confidence: overallConf,
          ai_used: !!aiResult,
          status: "pending",
          source: "apply",
          updated_at: new Date().toISOString(),
        }, { onConflict: "woo_id" });
        queued += 1;
      } else {
        // Clear any prior pending entry for this product if we're now confident.
        await supabase.from("classification_review_queue")
          .delete()
          .eq("woo_id", r.woo_id)
          .eq("status", "pending");
      }
    }

    const total = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const done = page >= totalPages;
    return json(200, {
      ok: true,
      page,
      per_page: perPage,
      min_conf: minConf,
      ai_used: useAi,
      ai_calls: aiCalls,
      total,
      total_pages: totalPages,
      updated,
      queued_for_review: queued,
      next_page: done ? null : page + 1,
      done,
      elapsed_ms: Date.now() - t0,
    });
  } catch (e) {
    return json(500, { error: e instanceof Error ? e.message : String(e) });
  }
});