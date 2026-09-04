// Website-only AI product descriptions.
//
// Writes to public.products.ai_description / ai_meta_description ONLY.
// WooCommerce is never modified — the Woo description (full_payload.description)
// always wins on the storefront when it exists.
//
// Endpoints:
//   GET                        -> queue status (admin)
//   POST { action: "enqueue" } -> refill the queue from products missing copy (admin)
//   POST { action: "resume" }  -> clear a paused state (admin)
//   POST { wooId }             -> regenerate a single product (admin)
//   POST (cron, x-sync-secret) -> process one bounded batch
//
// Background-job safety: bounded batch per run, DB lease single-flight lock,
// idempotent per-item marking, backoff on 429/5xx, hard pause on 402/403 with a
// paused-state guard at every entry point.

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY") ?? "";
const AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.1-flash-lite";
const VERSION = "2026-09-04.1";

const BATCH = 25;
const CONCURRENCY = 4;
const MAX_ATTEMPTS = 3;
const LEASE_MS = 5 * 60_000;

type ProductRow = {
  id: string;
  woo_id: number;
  name: string;
  price: number | null;
  sku: string | null;
  stock_status: string | null;
  category_names: string[] | null;
  category_slugs: string[] | null;
  brand: string | null;
  theme: string[] | null;
  character_name: string[] | null;
  occasion: string[] | null;
  holiday: string[] | null;
  color_family: string[] | null;
  color_exact: string[] | null;
  size_norm: string[] | null;
  size_group: string | null;
  material: string[] | null;
  pack_count: number | null;
  balloon_type: string | null;
  inflation_type: string | null;
  shape: string | null;
  finish: string | null;
  audience_gender: string | null;
  age_group: string | null;
  license: string[] | null;
};

const PRODUCT_FIELDS =
  "id,woo_id,name,price,sku,stock_status,category_names,category_slugs,brand,theme,character_name,occasion,holiday,color_family,color_exact,size_norm,size_group,material,pack_count,balloon_type,inflation_type,shape,finish,audience_gender,age_group,license";

// ---------------------------------------------------------------- prompt ----

const FINAL_SALE_RE =
  /(balloon|costume|wig|mask|prop|animatronic|fog\s*(machine|juice)|blood|custom)/i;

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
  add("Exact color", p.color_exact);
  add("Size", p.size_norm?.length ? p.size_norm : p.size_group);
  add("Shape", p.shape);
  add("Finish", p.finish);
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
  add("Item number", p.sku);
  if (p.price != null) add("Price (USD)", Number(p.price).toFixed(2));
  return out;
}

function fulfillmentLine(p: ProductRow): string {
  const slugs = (p.category_slugs ?? []).join(" ");
  const isBalloon = /balloon/i.test(`${slugs} ${p.name}`) || !!p.balloon_type;
  const isLatex = /latex/i.test(`${p.balloon_type ?? ""} ${p.name}`);
  const isMylar = /mylar|foil/i.test(`${p.balloon_type ?? ""} ${p.name}`);
  const parts: string[] = [];
  if (isLatex) {
    parts.push("Latex balloons are sold by the bag only.");
    parts.push("Available for shipping or in-store pickup at our Brandon store — no local delivery.");
  } else if (isMylar) {
    parts.push(
      "Choose non-inflated for shipping or pickup, or add helium inflation for in-store pickup at our Brandon store (inflated balloons cannot ship).",
    );
  } else if (isBalloon) {
    parts.push("Available for shipping or in-store pickup at our Brandon store — no local delivery.");
  } else {
    parts.push("Available for shipping or same-day in-store pickup at our Brandon, FL store.");
  }
  if (FINAL_SALE_RE.test(`${p.name} ${slugs}`)) {
    parts.push("All sales are final on this item.");
  }
  return parts.join(" ");
}

const SYSTEM_PROMPT = `You are a senior e-commerce SEO copywriter for Party Planet, a party-supply store at 939 Oakfield Dr, Brandon, FL 33511, serving Brandon and the greater Tampa area.
You write clean, factual, search-friendly product copy.
Rules:
- Use ONLY the attributes provided. Never invent specs, sizes, counts, materials, safety claims, ratings, reviews, or themes that are not listed.
- Naturally use the words a shopper would search for (product type, character/theme, occasion, size).
- No emojis. No ALL-CAPS. No exclamation marks. No hype words such as "amazing", "perfect", "must-have".
- US English, plain retail tone, second person where natural.
- Return strict JSON matching the requested schema. No code fences, no extra prose.`;

function userPrompt(p: ProductRow): string {
  const attrs = buildAttrLines(p);
  return [
    `Product name: ${p.name}`,
    attrs.length ? `Attributes:\n- ${attrs.join("\n- ")}` : "Attributes: (none provided)",
    `Fulfillment sentence to include verbatim as the final paragraph: "${fulfillmentLine(p)}"`,
    ``,
    `Return JSON with keys "description" and "meta_description".`,
    ``,
    `"description": valid HTML, 700-1200 characters.`,
    `  1) One <p> of 2-3 sentences describing what the product is and who or what it suits, leading with the searchable product phrase.`,
    `  2) <h3>What you get</h3> followed by a <ul> with 3-6 <li> bullets listing ONLY supplied specs (size, pack count, color, material, finish, theme, character).`,
    `  3) One <p> starting with "Perfect for" that names the occasions, themes or party types this fits, based only on supplied attributes.`,
    `  4) A final <p> containing the fulfillment sentence given above, unchanged.`,
    `  Do not output any spec you were not given. Do not include the price.`,
    ``,
    `"meta_description": plain text, 120-155 characters, one sentence a shopper would click in Google search results. Mention the product and Brandon, FL. No quotes, no HTML.`,
  ].join("\n");
}

class AiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function callAi(p: ProductRow): Promise<{ description: string; meta_description: string }> {
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": LOVABLE_API_KEY,
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
    },
    body: JSON.stringify({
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
            required: ["description", "meta_description"],
            properties: {
              description: { type: "string" },
              meta_description: { type: "string" },
            },
          },
        },
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AiError(res.status, `ai ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  let parsed: { description?: unknown; meta_description?: unknown };
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new AiError(0, "ai returned unparsable JSON");
  }
  const description = typeof parsed.description === "string" ? parsed.description.trim() : "";
  const meta = typeof parsed.meta_description === "string" ? parsed.meta_description.trim() : "";
  if (description.length < 150 || meta.length < 40) {
    throw new AiError(0, "ai returned copy that was too short");
  }
  return { description, meta_description: meta.slice(0, 300) };
}

// ------------------------------------------------------------- job state ----

type JobState = {
  paused: boolean;
  pause_reason: string | null;
  lease_until: string | null;
  processed_total: number;
  failed_total: number;
  last_run_at: string | null;
  last_error: string | null;
};

async function readState(db: SupabaseClient): Promise<JobState> {
  const { data } = await db
    .from("product_description_job_state")
    .select("paused,pause_reason,lease_until,processed_total,failed_total,last_run_at,last_error")
    .eq("id", 1)
    .maybeSingle();
  return (data as JobState) ?? {
    paused: false,
    pause_reason: null,
    lease_until: null,
    processed_total: 0,
    failed_total: 0,
    last_run_at: null,
    last_error: null,
  };
}

/** Single-flight lease: only succeeds when no live lease exists. */
async function acquireLease(db: SupabaseClient): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const until = new Date(Date.now() + LEASE_MS).toISOString();
  const { data } = await db
    .from("product_description_job_state")
    .update({ lease_until: until, last_run_at: nowIso, updated_at: nowIso })
    .eq("id", 1)
    .or(`lease_until.is.null,lease_until.lt.${nowIso}`)
    .select("id");
  return Array.isArray(data) && data.length > 0;
}

async function releaseLease(db: SupabaseClient, patch: Record<string, unknown> = {}) {
  await db
    .from("product_description_job_state")
    .update({ lease_until: null, updated_at: new Date().toISOString(), ...patch })
    .eq("id", 1);
}

async function pauseJob(db: SupabaseClient, reason: string) {
  await db
    .from("product_description_job_state")
    .update({ paused: true, pause_reason: reason, lease_until: null, updated_at: new Date().toISOString() })
    .eq("id", 1);
}

// --------------------------------------------------------------- worker -----

async function writeCopy(db: SupabaseClient, p: ProductRow, copy: { description: string; meta_description: string }) {
  const { error } = await db
    .from("products")
    .update({
      ai_description: copy.description,
      ai_meta_description: copy.meta_description,
      ai_description_generated_at: new Date().toISOString(),
      ai_description_version: VERSION,
    })
    .eq("id", p.id);
  if (error) throw new Error(`db: ${error.message}`);
}

/**
 * Process one bounded batch. `probe` limits the run to a single item — used to
 * detect out-of-band recovery while the job is paused on 402/403.
 */
async function processBatch(db: SupabaseClient, probe = false) {
  const size = probe ? 1 : BATCH;
  const { data: jobs, error } = await db
    .from("product_description_jobs")
    .select("id,woo_id,attempts")
    .eq("status", "pending")
    .order("priority", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(size);
  if (error) throw new Error(`queue: ${error.message}`);
  const queue = jobs ?? [];
  if (queue.length === 0) return { processed: 0, failed: 0, remaining: 0, paused: false };

  const ids = queue.map((j) => j.id);
  await db
    .from("product_description_jobs")
    .update({ status: "processing", locked_at: new Date().toISOString() })
    .in("id", ids);

  const { data: products } = await db
    .from("products")
    .select(PRODUCT_FIELDS)
    .in("woo_id", queue.map((j) => j.woo_id));
  const byWooId = new Map<number, ProductRow>();
  for (const row of (products ?? []) as ProductRow[]) byWooId.set(Number(row.woo_id), row);

  let processed = 0;
  let failed = 0;
  let paused = false;
  let lastError: string | null = null;
  let idx = 0;

  async function worker() {
    while (!paused) {
      const i = idx++;
      if (i >= queue.length) return;
      const job = queue[i];
      const product = byWooId.get(Number(job.woo_id));
      if (!product) {
        await db
          .from("product_description_jobs")
          .update({ status: "skipped", error: "product not found", completed_at: new Date().toISOString() })
          .eq("id", job.id);
        continue;
      }
      try {
        const copy = await callAi(product);
        await writeCopy(db, product, copy);
        await db
          .from("product_description_jobs")
          .update({ status: "done", error: null, completed_at: new Date().toISOString() })
          .eq("id", job.id);
        processed++;
      } catch (e) {
        const err = e as Error;
        lastError = err.message;
        const status = e instanceof AiError ? e.status : 0;
        // Circuit breaker: credits / policy — stop the whole run.
        if (status === 402 || status === 403) {
          paused = true;
          await db
            .from("product_description_jobs")
            .update({ status: "pending", locked_at: null, error: err.message })
            .eq("id", job.id);
          await pauseJob(db, err.message);
          return;
        }
        const attempts = (job.attempts ?? 0) + 1;
        const giveUp = attempts >= MAX_ATTEMPTS && status !== 429 && status < 500;
        await db
          .from("product_description_jobs")
          .update({
            status: giveUp ? "failed" : "pending",
            attempts,
            locked_at: null,
            error: err.message.slice(0, 500),
            completed_at: giveUp ? new Date().toISOString() : null,
          })
          .eq("id", job.id);
        failed++;
        if (status === 429 || status >= 500) {
          // Transient: slow the whole pipeline and stop this run.
          paused = false;
          idx = queue.length;
          return;
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker()));

  // Anything still 'processing' (worker aborted) goes back to pending.
  await db
    .from("product_description_jobs")
    .update({ status: "pending", locked_at: null })
    .in("id", ids)
    .eq("status", "processing");

  const { count: remaining } = await db
    .from("product_description_jobs")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  if (!paused) {
    const state = await readState(db);
    await releaseLease(db, {
      processed_total: (state.processed_total ?? 0) + processed,
      failed_total: (state.failed_total ?? 0) + failed,
      last_error: lastError,
      ...(probe && processed > 0 ? { paused: false, pause_reason: null } : {}),
    });
  }

  return { processed, failed, remaining: remaining ?? 0, paused };
}

// --------------------------------------------------------------- handler ----

function normalizeSecret(v: string | null | undefined): string {
  return (v ?? "").trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (!LOVABLE_API_KEY) return json(500, { error: "missing LOVABLE_API_KEY" });

  const db = createClient(SUPABASE_URL, SERVICE_ROLE);

  const cronSecret = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET_V2")) ||
    normalizeSecret(Deno.env.get("WOO_SYNC_SECRET"));
  const isCron = !!cronSecret && normalizeSecret(req.headers.get("x-sync-secret")) === cronSecret;

  if (!isCron) {
    const gate = await requireAdmin(req, corsHeaders);
    if (gate instanceof Response) return gate;
  }

  // ------------------------------------------------------------ status ------
  if (req.method === "GET") {
    const state = await readState(db);
    const counts: Record<string, number> = {};
    for (const status of ["pending", "processing", "done", "failed", "skipped"]) {
      const { count } = await db
        .from("product_description_jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", status);
      counts[status] = count ?? 0;
    }
    const { count: withCopy } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "publish")
      .not("ai_description", "is", null);
    const { count: published } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "publish");
    const { data: failures } = await db
      .from("product_description_jobs")
      .select("woo_id,attempts,error,updated_at")
      .eq("status", "failed")
      .order("updated_at", { ascending: false })
      .limit(10);
    return json(200, { state, counts, withCopy: withCopy ?? 0, published: published ?? 0, failures: failures ?? [] });
  }

  if (req.method !== "POST") return json(405, { error: "method not allowed" });

  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const action = typeof body?.action === "string" ? body.action : null;

  // ------------------------------------------------------ admin actions -----
  if (action === "enqueue") {
    const limit = typeof body?.limit === "number" && body.limit > 0 ? Math.floor(body.limit) : 5000;
    const { data, error } = await db.rpc("enqueue_missing_product_descriptions", { _limit: limit });
    if (error) return json(500, { error: error.message });
    return json(200, { enqueued: data ?? 0 });
  }

  if (action === "resume") {
    await db
      .from("product_description_job_state")
      .update({ paused: false, pause_reason: null, lease_until: null, updated_at: new Date().toISOString() })
      .eq("id", 1);
    await db
      .from("product_description_jobs")
      .update({ status: "pending", attempts: 0, error: null, locked_at: null, completed_at: null })
      .eq("status", "failed");
    return json(200, { ok: true });
  }

  // Regenerate a single product on demand (admin only).
  const wooId = typeof body?.wooId === "number" ? Math.floor(body.wooId) : null;
  if (wooId) {
    const { data: product } = await db
      .from("products")
      .select(PRODUCT_FIELDS)
      .eq("woo_id", wooId)
      .maybeSingle();
    if (!product) return json(404, { error: "product not found" });
    try {
      const copy = await callAi(product as ProductRow);
      await writeCopy(db, product as ProductRow, copy);
      await db
        .from("product_description_jobs")
        .update({ status: "done", error: null, attempts: 0, completed_at: new Date().toISOString() })
        .eq("woo_id", wooId);
      return json(200, { ok: true, ...copy });
    } catch (e) {
      const err = e as Error;
      const status = e instanceof AiError ? e.status : 500;
      return json(status && status >= 400 ? status : 500, { error: err.message });
    }
  }

  // ---------------------------------------------------------- batch run -----
  const state = await readState(db);
  if (state.paused) {
    // Paused-state guard: allow at most one probe item per run to detect recovery.
    if (!(await acquireLease(db))) return json(200, { skipped: "locked", paused: true });
    try {
      const result = await processBatch(db, true);
      return json(200, { ...result, probe: true, pause_reason: state.pause_reason });
    } catch (e) {
      await releaseLease(db, { last_error: (e as Error).message });
      return json(500, { error: (e as Error).message });
    }
  }

  if (!(await acquireLease(db))) return json(200, { skipped: "locked" });
  try {
    const result = await processBatch(db);
    return json(200, result);
  } catch (e) {
    await releaseLease(db, { last_error: (e as Error).message });
    return json(500, { error: (e as Error).message });
  }
});
