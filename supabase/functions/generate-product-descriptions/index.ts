// Generate high-quality short + long descriptions for products with missing/thin copy.
// Writes results to public.products (short_description + full_payload.description) and
// pushes both fields back to WooCommerce via the connector gateway.
//
// Endpoints:
//   GET  ?status=1                 -> { running, processed, failed, remaining, run_id }
//   POST ?start=1  body: {limit?}  -> kicks off background run, returns immediately
//
// Resumable: each run selects products that still have empty/thin short_description, so
// re-running picks up where the last one stopped.

import { createClient } from "npm:@supabase/supabase-js@2";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const WOO_KEY = Deno.env.get("WOOCOMMERCE_API_KEY")!;
const GATEWAY = "https://connector-gateway.lovable.dev";
const AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.1-flash-lite";

const THIN = 40; // chars

type ProductRow = {
  id: string;
  woo_id: number;
  name: string;
  category_names: string[] | null;
  category_paths: string[] | null;
  brand: string | null;
  theme: string[] | null;
  character_name: string[] | null;
  occasion: string[] | null;
  holiday: string[] | null;
  color_family: string[] | null;
  size_norm: string[] | null;
  size_group: string | null;
  material: string[] | null;
  pack_count: number | null;
  balloon_type: string | null;
  inflation_type: string | null;
  shape: string | null;
  audience_gender: string | null;
  age_group: string | null;
  license: string[] | null;
};

function buildAttrLines(p: ProductRow): string[] {
  const out: string[] = [];
  const add = (label: string, v: unknown) => {
    if (v == null) return;
    if (Array.isArray(v)) {
      const cleaned = v.filter(Boolean);
      if (cleaned.length) out.push(`${label}: ${cleaned.join(", ")}`);
    } else {
      const s = String(v).trim();
      if (s) out.push(`${label}: ${s}`);
    }
  };
  add("Category", p.category_names?.slice(-3));
  add("Brand", p.brand);
  add("Color", p.color_family);
  add("Size", p.size_norm?.length ? p.size_norm : p.size_group);
  add("Shape", p.shape);
  add("Material", p.material);
  add("Pack count", p.pack_count);
  add("Balloon type", p.balloon_type);
  add("Inflation", p.inflation_type);
  add("Theme", p.theme);
  add("Character", p.character_name);
  add("Licensed brand", p.license);
  add("Occasion", p.occasion);
  add("Holiday", p.holiday);
  add("Audience", p.audience_gender);
  add("Age group", p.age_group);
  return out;
}

const SYSTEM_PROMPT = `You are a senior e-commerce copywriter for a party-supply retailer.
You write clean, factual, benefit-led product copy.
Rules:
- Use ONLY the attributes provided. Never invent specs, sizes, counts, or themes that are not listed.
- No emojis. No ALL-CAPS. No exclamation marks. No hype words like "amazing" / "perfect".
- US English. Plain retail tone.
- Return strict JSON matching the requested schema. No code fences, no extra prose.`;

function userPrompt(p: ProductRow): string {
  const attrs = buildAttrLines(p);
  return [
    `Product name: ${p.name}`,
    attrs.length ? `Attributes:\n- ${attrs.join("\n- ")}` : "Attributes: (none provided)",
    ``,
    `Write two pieces of copy and return JSON with keys "short_description" and "description".`,
    ``,
    `"short_description": 1-2 sentences, 140-220 characters, plain text, no HTML.`,
    `   Lead with what the product is and the most relevant occasion or theme.`,
    ``,
    `"description": valid HTML, 350-700 characters total.`,
    `   Structure: one <p> with 2-3 sentences describing the product and ideal use,`,
    `   followed by a <ul> with 3-5 <li> bullets listing the supplied specs`,
    `   (e.g. color, size, pack count, material, theme, occasion).`,
    `   Do not output any spec you were not given.`,
  ].join("\n");
}

async function callAi(p: ProductRow, signal: AbortSignal): Promise<{ short_description: string; description: string } | null> {
  const body = {
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt(p) },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "product_copy",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["short_description", "description"],
          properties: {
            short_description: { type: "string" },
            description: { type: "string" },
          },
        },
      },
    },
  };
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": LOVABLE_API_KEY,
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
    },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`ai ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  if (!content) return null;
  try {
    const parsed = JSON.parse(content);
    if (
      typeof parsed?.short_description === "string" &&
      typeof parsed?.description === "string" &&
      parsed.short_description.trim().length >= 40 &&
      parsed.description.trim().length >= 80
    ) {
      return parsed;
    }
  } catch {
    // fallthrough
  }
  return null;
}

async function pushToWoo(wooId: number, short_description: string, description: string): Promise<void> {
  const res = await fetch(`${GATEWAY}/woocommerce/products/${wooId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": WOO_KEY,
    },
    body: JSON.stringify({ short_description, description }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`woo ${res.status}: ${text.slice(0, 200)}`);
  }
  await res.text();
}

async function runJob(supabase: ReturnType<typeof createClient>, runId: string, limit: number | null, controller: AbortController) {
  const startedAt = Date.now();
  let processed = 0;
  let failed = 0;
  let aiFailed = 0;
  let wooFailed = 0;
  let lastError: string | null = null;

  const BATCH = 25;
  const CONCURRENCY = 5;
  const cap = limit ?? Number.POSITIVE_INFINITY;
  let cursor = 0; // woo_id cursor to avoid re-fetching rows that failed this run

  try {
    while (processed + failed < cap) {
      const { data: rows, error } = await supabase
        .from("products")
        .select(
          "id,woo_id,name,category_names,category_paths,brand,theme,character_name,occasion,holiday,color_family,size_norm,size_group,material,pack_count,balloon_type,inflation_type,shape,audience_gender,age_group,license,short_description,full_payload",
        )
        .eq("status", "publish")
        .gt("woo_id", cursor)
        .order("woo_id", { ascending: true })
        .limit(BATCH);
      if (error) throw new Error(`select: ${error.message}`);
      const all = rows ?? [];
      if (all.length === 0) break;
      cursor = Number(all[all.length - 1].woo_id) || cursor;
      const batch = all.filter(
        (r: any) => !r.short_description || String(r.short_description).trim().length < THIN,
      ) as (ProductRow & { short_description: string | null; full_payload: Record<string, unknown> | null })[];
      if (batch.length === 0) continue;

      // Process with limited concurrency.
      let idx = 0;
      async function worker() {
        while (true) {
          if (controller.signal.aborted) return;
          const i = idx++;
          if (i >= batch.length) return;
          if (processed + failed >= cap) return;
          const p = batch[i];
          try {
            const copy = await callAi(p, controller.signal);
            if (!copy) {
              aiFailed++;
              failed++;
              continue;
            }
            const short = copy.short_description.trim();
            const long = copy.description.trim();
            // Merge into existing full_payload so we don't clobber Woo's other fields.
            const mergedPayload = {
              ...((p as any).full_payload && typeof (p as any).full_payload === "object" ? (p as any).full_payload : {}),
              description: long,
              short_description: short,
            };
            const { error: dbErr } = await supabase
              .from("products")
              .update({ short_description: short, full_payload: mergedPayload as any })
              .eq("id", p.id);
            if (dbErr) throw new Error(`db: ${dbErr.message}`);
            // Push to Woo (don't fail the row if Woo errors).
            try {
              await pushToWoo(p.woo_id, short, long);
            } catch (e) {
              wooFailed++;
              lastError = (e as Error).message;
            }
            processed++;
          } catch (e) {
            failed++;
            lastError = (e as Error).message;
          }
        }
      }
      await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

      // Heartbeat status row.
      await supabase
        .from("sync_runs")
        .update({
          products_synced: processed,
          error_message: lastError
            ? `failed=${failed} ai_failed=${aiFailed} woo_failed=${wooFailed} last=${lastError}`
            : null,
        })
        .eq("id", runId);

      if (controller.signal.aborted) break;
    }

    await supabase
      .from("sync_runs")
      .update({
        status: "success",
        products_synced: processed,
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
        error_message: failed
          ? `done with failures: failed=${failed} ai_failed=${aiFailed} woo_failed=${wooFailed} last=${lastError ?? ""}`
          : null,
      })
      .eq("id", runId);
  } catch (e) {
    await supabase
      .from("sync_runs")
      .update({
        status: "error",
        products_synced: processed,
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
        error_message: (e as Error).message,
      })
      .eq("id", runId);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  if (!LOVABLE_API_KEY || !WOO_KEY) {
    return json(500, { error: "missing LOVABLE_API_KEY or WOOCOMMERCE_API_KEY" });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);
  const url = new URL(req.url);

  // Status endpoint.
  if (req.method === "GET" || url.searchParams.get("status") === "1") {
    const { data: run } = await supabase
      .from("sync_runs")
      .select("id,status,products_synced,started_at,finished_at,error_message,duration_ms")
      .eq("kind", "product-descriptions")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { count: remaining } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "publish")
      .or(`short_description.is.null,short_description.eq.`);

    return json(200, { run, remaining: remaining ?? null });
  }

  // Start endpoint.
  if (req.method === "POST") {
    const body = await req.json().catch(() => ({} as any));
    const limit: number | null =
      typeof body?.limit === "number" && body.limit > 0 ? Math.floor(body.limit) : null;

    // Refuse if a run is already in progress.
    const { data: active } = await supabase
      .from("sync_runs")
      .select("id,started_at")
      .eq("kind", "product-descriptions")
      .eq("status", "running")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (active) {
      // Auto-stale after 30 min with no completion.
      const ageMs = Date.now() - new Date(active.started_at).getTime();
      if (ageMs < 30 * 60_000) {
        return json(409, { error: "a run is already in progress", run_id: active.id });
      }
      await supabase
        .from("sync_runs")
        .update({ status: "error", error_message: "stale; superseded", finished_at: new Date().toISOString() })
        .eq("id", active.id);
    }

    const { data: inserted, error: insErr } = await supabase
      .from("sync_runs")
      .insert({
        kind: "product-descriptions",
        status: "running",
        started_at: new Date().toISOString(),
        products_synced: 0,
      })
      .select("id")
      .single();
    if (insErr || !inserted) return json(500, { error: insErr?.message ?? "could not start run" });

    const controller = new AbortController();
    // @ts-expect-error EdgeRuntime is provided by Supabase Edge Runtime.
    EdgeRuntime.waitUntil(runJob(supabase, inserted.id, limit, controller));

    return json(202, { ok: true, run_id: inserted.id, limit });
  }

  return json(405, { error: "method not allowed" });
});