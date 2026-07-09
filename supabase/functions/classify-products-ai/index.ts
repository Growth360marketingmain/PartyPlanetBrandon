// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MODEL = "google/gemini-2.5-flash";
const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

// Enum values loaded from filter_taxonomy but hardcoded here to keep the
// prompt deterministic; keep in sync with the taxonomy table.
const ENUMS = {
  primary_category: ["Balloons", "Costumes", "Tableware", "Party Supplies", "Themes & Occasions", "Seasonal & Holiday", "Accessories"],
  product_type: ["Balloon Weights","Balloons","Candles","Confetti","Costume Accessories","Costumes","Cups","Decorations","Foil Balloons","Forks","Gift Bags","Hats","Knives","Latex Balloons","Letter Balloons","Makeup","Masks","Napkins","Number Balloons","Party Favors","Pinatas","Plates","Props","Ribbon","Spoons","Streamers","Table Covers","Wigs"],
  color_family: ["Assorted","Black","Blue","Brown","Clear","Gold","Green","Hot Pink","Lavender","Light Blue","Lime Green","Multicolor","Navy Blue","Orange","Pink","Purple","Red","Rose Gold","Silver","Tan","White","Yellow"],
  theme: ["Beach & Tropical","Casino","Decades","Dinosaur","Fiesta","Funny","Hollywood","Horror","Luau","Mermaid","Movie & TV","Pirate","Princess","Rainbow","Sports","Superhero","Unicorn","Western"],
  occasion: ["Anniversary","Baby Shower","Bachelorette","Birthday","First Birthday","Game Day","General Party","Graduation","Quinceañera","Religious","Retirement","Sweet 16","Wedding"],
  holiday: ["4th of July","Christmas","Easter","Father's Day","Halloween","Hanukkah","Mother's Day","New Year's","St. Patrick's Day","Thanksgiving","Valentine's Day"],
  audience: ["Adult","Baby","Boys","Girls","Kids","Men","Pet","Teen","Toddlers","Unisex","Women"],
  balloon_type: ["Airloonz","Airwalker","Balloon Accessory","Cube","Diamond","Foil","Latex","Letter","Mylar","Number","Orb","Shape"],
  balloon_size: ['5"','11"','17"','24"','36"','260Q','Standard 15–18"','Supershape 19–34"','Jumbo 35–43"','Jumbo Plus 44"+'],
  material: ["Cardboard","Fabric","Foil","Latex","Metallic","Mixed","Paper","Plastic","Rubber","Vinyl"],
  size: ["Adult","Child","Infant","Large","Medium","One Size","Plus Size","Small","Teen","Toddler","XL","XS","XXL"],
  pack_size: ["Single","2 Count","4 Count","6 Count","8 Count","10 Count","12 Count","16 Count","20 Count","24 Count","25 Count","50 Count","100 Count","Assorted Pack"],
};

const SYSTEM_PROMPT = `You classify party-supply products for an e-commerce store (balloons, costumes, tableware, decorations).
For EACH product return a JSON object with these exact keys. Use ONLY values from the provided enums, or null if unknown. Be aggressive about picking a subcategory — never leave a product uncategorized when a reasonable match exists. Costumes for "men"/"male"/"guy" → audience "Men". Costumes for "women"/"lady"/"female"/"princess"/"bride" → audience "Women". Anything for kids/boys/girls/toddler/baby → audience matches. Halloween-themed → holiday "Halloween". Christmas → "Christmas". Etc.

Enums:
${JSON.stringify(ENUMS, null, 2)}

Return ONLY a JSON array (no prose) matching the requested schema, one entry per input product, in the same order.`;

type Product = {
  woo_id: number;
  name: string;
  short_description?: string | null;
  tags?: string[] | null;
  categories?: string[] | null;
};

type Classification = {
  woo_id: number;
  primary_category: string | null;
  subcategory: string | null;
  product_type: string | null;
  color_family: string | null;
  color_secondary: string[] | null;
  theme: string | null;
  occasion: string | null;
  holiday: string | null;
  audience: string | null;
  character: string | null;
  brand: string | null;
  size: string | null;
  material: string | null;
  pack_size: string | null;
  balloon_type: string | null;
  balloon_size: string | null;
  keywords: string | null;
  confidence: number;
};

function buildUserMessage(batch: Product[]): string {
  const compact = batch.map((p) => ({
    woo_id: p.woo_id,
    name: p.name,
    description: (p.short_description || "").replace(/<[^>]+>/g, " ").slice(0, 400),
    tags: (p.tags || []).slice(0, 15),
    categories: (p.categories || []).slice(0, 10),
  }));
  return `Classify these ${batch.length} products. Return a JSON array of ${batch.length} classification objects with keys: woo_id, primary_category, subcategory, product_type, color_family, color_secondary (array), theme, occasion, holiday, audience, character, brand, size, material, pack_size, balloon_type, balloon_size, keywords (space-separated string), confidence (0-1).\n\nProducts:\n${JSON.stringify(compact)}`;
}

async function classifyBatch(batch: Product[], apiKey: string): Promise<Classification[]> {
  const body = {
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserMessage(batch) },
    ],
    response_format: { type: "json_object" },
  };

  for (let attempt = 0; attempt < 4; attempt++) {
    const resp = await fetch(GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (resp.status === 429 || resp.status === 503) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (resp.status === 402) {
      throw new Error("AI credits exhausted (402)");
    }
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`AI ${resp.status}: ${txt.slice(0, 300)}`);
    }
    const j = await resp.json();
    const content = j?.choices?.[0]?.message?.content ?? "";
    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error("AI returned non-JSON content");
    }
    // Model may return { classifications: [...] } or a bare array
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.classifications)
        ? parsed.classifications
        : Array.isArray(parsed?.results)
          ? parsed.results
          : Array.isArray(parsed?.products)
            ? parsed.products
            : null;
    if (!arr) throw new Error("AI response missing array");
    return arr as Classification[];
  }
  throw new Error("AI gateway retries exhausted");
}

function pickEnum(val: any, allowed: string[]): string | null {
  if (!val || typeof val !== "string") return null;
  const v = val.trim();
  const hit = allowed.find((a) => a.toLowerCase() === v.toLowerCase());
  return hit ?? null;
}

function categoryPath(primary: string | null, sub: string | null): string | null {
  if (!primary) return null;
  return sub ? `${primary} > ${sub}` : primary;
}

async function writeClassification(
  admin: any,
  p: Product,
  c: Classification,
): Promise<{ ok: boolean; error?: string }> {
  const primary = pickEnum(c.primary_category, ENUMS.primary_category);
  const productType = pickEnum(c.product_type, ENUMS.product_type);
  const color = pickEnum(c.color_family, ENUMS.color_family);
  const colorSecondary = Array.isArray(c.color_secondary)
    ? (c.color_secondary.map((x) => pickEnum(x, ENUMS.color_family)).filter(Boolean) as string[])
    : null;
  const theme = pickEnum(c.theme, ENUMS.theme);
  const occasion = pickEnum(c.occasion, ENUMS.occasion);
  const holiday = pickEnum(c.holiday, ENUMS.holiday);
  const audience = pickEnum(c.audience, ENUMS.audience);
  const size = pickEnum(c.size, ENUMS.size);
  const material = pickEnum(c.material, ENUMS.material);
  const packSize = pickEnum(c.pack_size, ENUMS.pack_size);
  const balloonType = pickEnum(c.balloon_type, ENUMS.balloon_type);
  const balloonSize = pickEnum(c.balloon_size, ENUMS.balloon_size);
  const sub = typeof c.subcategory === "string" ? c.subcategory.trim() || null : null;
  const confidence = typeof c.confidence === "number" ? Math.max(0, Math.min(1, c.confidence)) : 0.5;

  // Fulfillment defaults (mirrors classify_product logic)
  const isBalloonType = !!balloonType || (productType && /Balloon/.test(productType));
  const isLatex = balloonType === "Latex" || productType === "Latex Balloons";
  const isBouquet = /bouquet/i.test(p.name);
  let inflation_eligible = false, pickup_eligible = true, shipping_eligible = true, delivery_eligible = false;
  if (isBouquet) { inflation_eligible = true; delivery_eligible = true; shipping_eligible = false; }
  else if (isLatex) { inflation_eligible = false; }
  else if (isBalloonType) { inflation_eligible = true; }

  const keywords = (c.keywords || "").toString().toLowerCase().slice(0, 2000);
  const needsReview = confidence < 0.6 || !productType || !primary;

  const { error } = await admin
    .from("products_clean")
    .update({
      clean_primary_category: primary,
      clean_subcategory: sub,
      clean_category_path: categoryPath(primary, sub),
      clean_product_type: productType,
      clean_color_family: color,
      clean_color_secondary: colorSecondary,
      clean_theme: theme,
      clean_occasion: occasion,
      clean_holiday: holiday,
      clean_audience: audience,
      clean_character: c.character || null,
      clean_brand: c.brand || null,
      clean_size: size,
      clean_material: material,
      clean_pack_size: packSize,
      clean_balloon_type: balloonType,
      clean_balloon_size: balloonSize,
      clean_inflation_eligible: inflation_eligible,
      clean_pickup_eligible: pickup_eligible,
      clean_shipping_eligible: shipping_eligible,
      clean_delivery_eligible: delivery_eligible,
      clean_search_keywords: keywords,
      confidence_score: confidence,
      needs_review: needsReview,
      review_reason: needsReview ? (!productType ? "Missing product type" : !primary ? "Missing category" : "Low confidence") : null,
      last_cleaned_at: new Date().toISOString(),
    })
    .eq("woo_product_id", p.woo_id);

  if (error) return { ok: false, error: error.message };

  // Re-apply overrides so manual admin edits win
  await admin.rpc("apply_product_overrides", { _woo_id: p.woo_id }).catch(() => {});
  return { ok: true };
}

async function runJob(
  admin: any,
  apiKey: string,
  runId: string,
  mode: string,
  batchSize: number,
  limit: number | null,
) {
  const state = { processed: 0, errors: 0, batches: 0 };
  try {
    // Load candidate woo_ids
    let query = admin
      .from("products")
      .select("woo_id, name, short_description, tags_norm, category_names")
      .eq("status", "publish")
      .order("woo_id", { ascending: true });

    if (mode === "review") {
      const { data: revIds } = await admin
        .from("products_clean")
        .select("woo_product_id")
        .eq("needs_review", true)
        .limit(limit ?? 20000);
      const ids = (revIds || []).map((r: any) => r.woo_product_id);
      if (!ids.length) {
        await admin.from("classification_runs").update({ status: "completed", finished_at: new Date().toISOString(), notes: "no items" }).eq("id", runId);
        return;
      }
      // Fetch in chunks to avoid URL length limit
      const products: Product[] = [];
      for (let i = 0; i < ids.length; i += 500) {
        const { data } = await admin.from("products")
          .select("woo_id, name, short_description, tags_norm, category_names")
          .in("woo_id", ids.slice(i, i + 500));
        (data || []).forEach((r: any) => products.push({
          woo_id: r.woo_id, name: r.name,
          short_description: r.short_description, tags: r.tags_norm, categories: r.category_names,
        }));
      }
      await processProducts(admin, apiKey, runId, products, batchSize, state);
    } else if (mode === "uncategorized") {
      const { data } = await admin
        .from("products")
        .select("woo_id, name, short_description, tags_norm, category_names")
        .eq("status", "publish")
        .contains("category_names", ["Uncategorized"])
        .limit(limit ?? 20000);
      const products: Product[] = (data || []).map((r: any) => ({
        woo_id: r.woo_id, name: r.name,
        short_description: r.short_description, tags: r.tags_norm, categories: r.category_names,
      }));
      await processProducts(admin, apiKey, runId, products, batchSize, state);
    } else {
      // all
      if (limit) query = query.limit(limit);
      const { data } = await query;
      const products: Product[] = (data || []).map((r: any) => ({
        woo_id: r.woo_id, name: r.name,
        short_description: r.short_description, tags: r.tags_norm, categories: r.category_names,
      }));
      await processProducts(admin, apiKey, runId, products, batchSize, state);
    }

    // Refresh category coverage
    await admin.rpc("refresh_category_coverage").catch(() => {});

    await admin.from("classification_runs").update({
      status: "completed",
      finished_at: new Date().toISOString(),
      sample_size: state.processed,
      notes: `AI reclassify (${mode}): ${state.processed} processed, ${state.errors} errors, ${state.batches} batches`,
    }).eq("id", runId);
  } catch (e) {
    await admin.from("classification_runs").update({
      status: "failed",
      finished_at: new Date().toISOString(),
      sample_size: state.processed,
      notes: `AI reclassify (${mode}) failed at ${state.processed}: ${e instanceof Error ? e.message : String(e)}`,
    }).eq("id", runId);
  }
}

async function processProducts(
  admin: any, apiKey: string, runId: string,
  products: Product[], batchSize: number,
  state: { processed: number; errors: number; batches: number },
) {
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    state.batches++;
    try {
      const classifications = await classifyBatch(batch, apiKey);
      const byId = new Map<number, Classification>();
      classifications.forEach((c: any) => {
        if (c && typeof c.woo_id === "number") byId.set(c.woo_id, c as Classification);
      });
      for (const p of batch) {
        const c = byId.get(p.woo_id);
        if (!c) { state.errors++; continue; }
        const res = await writeClassification(admin, p, c);
        if (!res.ok) state.errors++;
        else state.processed++;
      }
      // Update progress on the run row every 5 batches
      if (state.batches % 5 === 0) {
        await admin.from("classification_runs").update({
          sample_size: state.processed,
          notes: `In progress: ${state.processed}/${products.length} (batch ${state.batches})`,
        }).eq("id", runId);
      }
    } catch (e) {
      state.errors += batch.length;
      console.error("Batch failed", e);
      // Backoff on failure
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authed = await requireAdmin(req, corsHeaders);
    if (authed instanceof Response) return authed;

    const url = new URL(req.url);
    const op = url.searchParams.get("op") || "status";

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (op === "status") {
      const { data } = await admin
        .from("classification_runs")
        .select("*")
        .order("started_at", { ascending: false })
        .limit(10);
      return new Response(JSON.stringify({ runs: data || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (op === "stats") {
      const [totalRes, reviewRes, uncatRes] = await Promise.all([
        admin.from("products").select("woo_id", { count: "exact", head: true }).eq("status", "publish"),
        admin.from("products_clean").select("woo_product_id", { count: "exact", head: true }).eq("needs_review", true),
        admin.from("products").select("woo_id", { count: "exact", head: true }).eq("status", "publish").contains("category_names", ["Uncategorized"]),
      ]);
      return new Response(JSON.stringify({
        total_published: totalRes.count ?? 0,
        needs_review: reviewRes.count ?? 0,
        uncategorized: uncatRes.count ?? 0,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (op === "start") {
      const body = await req.json().catch(() => ({}));
      const mode = (body.mode || "review") as string;
      const batchSize = Math.max(5, Math.min(40, Number(body.batch_size) || 20));
      const limit = body.limit ? Number(body.limit) : null;

      const apiKey = Deno.env.get("LOVABLE_API_KEY");
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "LOVABLE_API_KEY missing" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: runRow, error: runErr } = await admin
        .from("classification_runs")
        .insert({ status: "running", sample_size: 0, notes: `AI reclassify (${mode}) starting` })
        .select("id").single();
      if (runErr) {
        return new Response(JSON.stringify({ error: runErr.message }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // @ts-ignore EdgeRuntime.waitUntil is available in Supabase Edge Runtime
      EdgeRuntime.waitUntil(runJob(admin, apiKey, runRow.id, mode, batchSize, limit));

      return new Response(JSON.stringify({ run_id: runRow.id, mode, batchSize, limit }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown op" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});