import { createClient } from "jsr:@supabase/supabase-js@2";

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

const normalizeSecret = (v: string | null) => v?.trim() ?? "";

/**
 * woo-sync-runner
 * Drives the paginated batch sync via the woo-sync function.
 * - Reads/updates public.sync_state to track progress
 * - Each invocation runs up to MAX_BATCHES_PER_RUN batches, then returns
 * - Phases: idle/categories -> products (looping pages) -> recompute -> done -> idle
 */

const MAX_BATCHES_PER_RUN = 16; // ~16 * ~7s = ~110s, under 150s timeout
const SOFT_DEADLINE_MS = 120_000; // stop starting new batches after this

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const cronSecret = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET"));
  const requestSecret = normalizeSecret(req.headers.get("x-sync-secret"));
  // Platform-level JWT verification (verify_jwt=true) ensures only valid
  // Supabase JWTs (anon/service-role) can reach this function. We additionally
  // accept x-sync-secret for manual curl-driven runs.
  const isCronSecret = !!cronSecret && requestSecret === cronSecret;
  const hasAuth = !!req.headers.get("Authorization");
  if (!isCronSecret && !hasAuth) {
    return json(401, { error: "Unauthorized" });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const wooSyncUrl = `${supabaseUrl}/functions/v1/woo-sync`;

  const callWooSync = async (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${wooSyncUrl}?${qs}`, {
      method: "POST",
      headers: { "x-sync-secret": cronSecret },
    });
    const text = await res.text();
    let body: any;
    try { body = JSON.parse(text); } catch { body = { raw: text }; }
    return { ok: res.ok, status: res.status, body };
  };

  const startedAt = Date.now();
  const log: any[] = [];

  // Optional manual reset: ?reset=1 sets phase=categories, page=1
  const url = new URL(req.url);
  if (url.searchParams.get("reset") === "1") {
    await supabase.from("sync_state").update({
      phase: "categories",
      next_page: 1,
      total_pages: null,
      failed_pages: [],
      last_error: null,
      last_error_page: null,
    }).eq("id", 1);
  }

  // ===== ONE-SHOT: normalize all existing products via woo-sync kind=normalize
  // Runs sequential pages until done or soft deadline. Does not touch sync_state phase.
  if (url.searchParams.get("op") === "normalize") {
    const batchSize = parseInt(url.searchParams.get("per_page") || "300", 10);
    let page = parseInt(url.searchParams.get("page") || "1", 10);
    const out: any[] = [];
    let totalUpdated = 0;
    while ((Date.now() - startedAt) < SOFT_DEADLINE_MS) {
      const r = await callWooSync({ kind: "normalize", page: String(page), per_page: String(batchSize) });
      out.push({ page, status: r.status, updated: r.body?.updated, ms: r.body?.duration_ms, total_pages: r.body?.total_pages });
      if (!r.ok) break;
      totalUpdated += r.body?.updated ?? 0;
      if (r.body?.done) break;
      page = r.body?.next_page ?? page + 1;
    }
    return json(200, { ok: true, op: "normalize", duration_ms: Date.now() - startedAt, total_updated: totalUpdated, log: out });
  }

  // ===== ONE-SHOT: sample audit (no writes), proxies woo-sync kind=sample-audit
  if (url.searchParams.get("op") === "sample-audit") {
    const r = await callWooSync({ kind: "sample-audit" });
    return json(r.status, r.body);
  }

  const { data: stateRow, error: stateErr } = await supabase
    .from("sync_state").select("*").eq("id", 1).single();
  if (stateErr || !stateRow) return json(500, { error: "sync_state not initialized" });

  let phase = stateRow.phase as string;
  let nextPage = stateRow.next_page as number;
  const perPage = stateRow.per_page as number;
  let totalPages = stateRow.total_pages as number | null;
  let failedPages = (stateRow.failed_pages ?? []) as number[];

  // If idle, kick off a new full cycle starting with categories
  if (phase === "idle" || phase === "done") {
    phase = "categories";
    nextPage = 1;
    totalPages = null;
    failedPages = [];
  }

  await supabase.from("sync_state").update({
    phase,
    last_run_at: new Date().toISOString(),
  }).eq("id", 1);

  // ===== CATEGORIES =====
  if (phase === "categories") {
    const r = await callWooSync({ kind: "categories" });
    log.push({ step: "categories", status: r.status, body: r.body });
    if (!r.ok) {
      await supabase.from("sync_state").update({
        last_error: `categories: ${JSON.stringify(r.body)}`,
      }).eq("id", 1);
      return json(500, { phase, log });
    }
    phase = "products";
    nextPage = 1;
    await supabase.from("sync_state").update({
      phase, next_page: nextPage, last_success_at: new Date().toISOString(),
    }).eq("id", 1);
  }

  // ===== PRODUCTS (loop several batches) =====
  if (phase === "products") {
    let batches = 0;
    while (batches < MAX_BATCHES_PER_RUN && (Date.now() - startedAt) < SOFT_DEADLINE_MS) {
      const r = await callWooSync({
        kind: "products",
        page: String(nextPage),
        per_page: String(perPage),
      });
      log.push({
        step: "products",
        page: nextPage,
        status: r.status,
        ok: r.ok,
        synced: r.body?.products_synced,
        total_pages: r.body?.total_pages,
        ms: r.body?.duration_ms,
      });

      if (!r.ok) {
        // Log failed page, advance to next so we don't get stuck
        if (!failedPages.includes(nextPage)) failedPages.push(nextPage);
        await supabase.from("sync_state").update({
          last_error: `products page ${nextPage}: ${JSON.stringify(r.body).slice(0, 500)}`,
          last_error_page: nextPage,
          failed_pages: failedPages,
        }).eq("id", 1);
        nextPage += 1;
        await supabase.from("sync_state").update({ next_page: nextPage }).eq("id", 1);
        batches += 1;
        continue;
      }

      if (typeof r.body?.total_pages === "number") totalPages = r.body.total_pages;
      const done = r.body?.done === true;
      nextPage = done ? nextPage : (r.body?.next_page ?? nextPage + 1);
      batches += 1;

      await supabase.from("sync_state").update({
        next_page: nextPage,
        total_pages: totalPages,
        last_success_at: new Date().toISOString(),
      }).eq("id", 1);

      if (done) {
        phase = "recompute";
        await supabase.from("sync_state").update({ phase }).eq("id", 1);
        break;
      }
    }
  }

  // ===== RECOMPUTE =====
  if (phase === "recompute" && (Date.now() - startedAt) < SOFT_DEADLINE_MS) {
    const r = await callWooSync({ kind: "recompute" });
    log.push({ step: "recompute", status: r.status, body: r.body });
    if (r.ok) {
      await supabase.from("sync_state").update({
        phase: "done",
        next_page: 1,
        last_success_at: new Date().toISOString(),
      }).eq("id", 1);
    } else {
      await supabase.from("sync_state").update({
        last_error: `recompute: ${JSON.stringify(r.body)}`,
      }).eq("id", 1);
    }
  }

  const { data: finalState } = await supabase
    .from("sync_state").select("*").eq("id", 1).single();

  return json(200, {
    ok: true,
    duration_ms: Date.now() - startedAt,
    state: finalState,
    log,
  });
});