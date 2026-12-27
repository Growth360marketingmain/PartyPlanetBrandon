import { createClient } from "npm:@supabase/supabase-js@2";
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

const normalizeSecret = (v: string | null | undefined) => v?.trim() ?? "";



/**
 * woo-sync-runner
 * Drives the paginated batch sync via the woo-sync function.
 * - Reads/updates public.sync_state to track progress
 * - Each invocation runs up to MAX_BATCHES_PER_RUN batches, then returns
 * - Phases: idle/categories -> products (looping pages) -> recompute -> done -> idle
 */

const MAX_BATCHES_PER_RUN = 16; // ~16 * ~7s = ~110s, under 150s timeout
const SOFT_DEADLINE_MS = 120_000; // stop starting new batches after this
// A finished full catalog pass rewrites every product. Webhooks, the
// modified-since pull, category reconcile and the rolling fingerprint check
// already keep products current, so back-to-back passes only added database
// writes. Start the next one a day after the last one finished.
const FULL_CYCLE_MIN_INTERVAL_MS = 24 * 60 * 60 * 1000;
// Scheduled normalize runs look back this far (three 15-minute ticks).
const NORMALIZE_RECENT_WINDOW_MS = 45 * 60 * 1000;
const NORMALIZE_FULL_UTC_HOUR = 8; // ~3-4 AM Eastern
const INTER_BATCH_DELAY_MS = 300; // small breather between batches to avoid DB bursts

// Per-page auto-tuning bounds and thresholds
const PER_PAGE_MIN = 5;
const PER_PAGE_MAX = 50; // capped so upsert bursts don't stack up statement-timeout risk
const FAST_MS = 4_000;   // batch under this → grow
const SLOW_MS = 12_000;  // batch over this → shrink (loosened: variation fetches parallelized 5x)
const GROW_STEP = 10;
const SHRINK_STEP = 10;
const FAILURE_DIVISOR = 2; // halve on failure

const isTimeoutOrOverloadError = (status: number, body: any): boolean => {
  if (status === 504 || status === 408 || status === 502 || status === 503 || status >= 500) return true;
  const msg = JSON.stringify(body ?? "").toLowerCase();
  return msg.includes("timeout") || msg.includes("idle_timeout") || msg.includes("statement timeout");
};

const tunePerPage = (current: number, ms: number | undefined, ok: boolean, status: number, body: any): { next: number; reason: string } => {
  if (!ok) {
    if (isTimeoutOrOverloadError(status, body)) {
      const next = Math.max(PER_PAGE_MIN, Math.floor(current / FAILURE_DIVISOR));
      return { next, reason: `failure(${status}) → halve` };
    }
    return { next: current, reason: `failure(${status}) → keep` };
  }
  if (typeof ms !== "number") return { next: current, reason: "no timing" };
  if (ms < FAST_MS && current < PER_PAGE_MAX) {
    return { next: Math.min(PER_PAGE_MAX, current + GROW_STEP), reason: `fast(${ms}ms) → grow` };
  }
  if (ms > SLOW_MS && current > PER_PAGE_MIN) {
    return { next: Math.max(PER_PAGE_MIN, current - SHRINK_STEP), reason: `slow(${ms}ms) → shrink` };
  }
  return { next: current, reason: `ok(${ms}ms) → keep` };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const cronSecret = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET"));
  const cronSecretV2 = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET_V2"));
  const requestSecret = normalizeSecret(req.headers.get("x-sync-secret"));
  // Auth gate: internal sync secret, a service_role JWT (cron/worker), or a
  // signed-in admin user. A bare anon-key Authorization header is NOT enough —
  // otherwise any visitor could trigger/reset full catalog syncs.
  const isCronSecret = !!requestSecret &&
    ((!!cronSecret && requestSecret === cronSecret) ||
      (!!cronSecretV2 && requestSecret === cronSecretV2));
  if (!isCronSecret) {
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return json(401, { error: "Unauthorized" });
    }
    const token = authHeader.slice("Bearer ".length).trim();
    // Only an exact match with the server's own service key counts as an
    // internal call; decoded-but-unverified JWT claims are never trusted.
    const serviceKey = normalizeSecret(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
    if (!serviceKey || token !== serviceKey) {
      const gate = await requireAdmin(req, corsHeaders);
      if (gate instanceof Response) return gate;
    }
  }


  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const wooSyncUrl = `${supabaseUrl}/functions/v1/woo-sync`;

  const callWooSync = async (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    let res: Response;
    try {
      res = await fetch(`${wooSyncUrl}?${qs}`, {
        method: "POST",
        headers: { "x-sync-secret": cronSecretV2 || cronSecret },
        // Client-side deadline so one wedged batch can't consume the whole
        // runner invocation and take the cron tick down with a 504.
        signal: AbortSignal.timeout(60_000),
      });
    } catch (e) {
      return { ok: false, status: 504, body: { error: `woo-sync call aborted: ${(e as Error).message}` } };
    }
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
    // Scheduled runs only re-check products saved recently. The whole catalog
    // is re-checked once a day, right after the normalization dictionary is
    // edited, or on request (?full=1).
    const nowDate = new Date();
    let scope = "recent";
    if (url.searchParams.get("full") === "1") scope = "full:requested";
    else if (nowDate.getUTCHours() === NORMALIZE_FULL_UTC_HOUR && nowDate.getUTCMinutes() < 15) scope = "full:daily";
    else {
      const { data: dictRow } = await supabase
        .from("normalization_dictionary")
        .select("updated_at")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const dictAt = dictRow?.updated_at ? Date.parse(dictRow.updated_at as string) : 0;
      if (Date.now() - dictAt < NORMALIZE_RECENT_WINDOW_MS) scope = "full:dictionary-changed";
    }
    const sinceParam: Record<string, string> = scope === "recent"
      ? { since: new Date(Date.now() - NORMALIZE_RECENT_WINDOW_MS).toISOString() }
      : {};
    while ((Date.now() - startedAt) < SOFT_DEADLINE_MS) {
      const r = await callWooSync({ kind: "normalize", page: String(page), per_page: String(batchSize), ...sinceParam });
      out.push({ page, status: r.status, updated: r.body?.updated, ms: r.body?.duration_ms, total_pages: r.body?.total_pages });
      if (!r.ok) break;
      totalUpdated += r.body?.updated ?? 0;
      if (r.body?.done) break;
      page = r.body?.next_page ?? page + 1;
    }
    return json(200, { ok: true, op: "normalize", scope, duration_ms: Date.now() - startedAt, total_updated: totalUpdated, log: out });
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
  let perPage = Math.max(PER_PAGE_MIN, Math.min(PER_PAGE_MAX, (stateRow.per_page as number) || 20));
  let totalPages = stateRow.total_pages as number | null;
  let failedPages = (stateRow.failed_pages ?? []) as number[];

  // ===== STALL RECOVERY (resume, do not restart) =====
  // If the full cycle has been in `products` or `recompute` for >2h without a
  // successful batch, it is wedged on a specific page. Previously we reset to
  // page 1, which meant the cycle NEVER finished and late pages were never
  // compared. Now we quarantine the wedged page, drop per_page to the floor,
  // and RESUME from the next page so the cycle actually completes.
  const lastSuccess = stateRow.last_success_at ? new Date(stateRow.last_success_at as string).getTime() : 0;
  const stalledMs = Date.now() - lastSuccess;
  let quarantined = ((stateRow as any).quarantined_pages ?? []) as number[];
  if ((phase === "products" || phase === "recompute") && stalledMs > 2 * 60 * 60 * 1000) {
    log.push({ step: "stall-recovery", phase, page: nextPage, stalled_ms: stalledMs, action: "quarantine+resume" });
    if (phase === "products") {
      if (!quarantined.includes(nextPage)) quarantined = [...quarantined, nextPage].slice(-50);
      nextPage += 1;
      perPage = PER_PAGE_MIN;
      if (totalPages && nextPage > totalPages) {
        phase = "recompute";
        nextPage = 1;
      }
    }
    await supabase.from("sync_state").update({
      phase, next_page: nextPage, per_page: perPage, quarantined_pages: quarantined,
      last_success_at: new Date().toISOString(),
      last_error: `stall-recovery: quarantined page and resumed after ${Math.round(stalledMs/60000)}m`,
    }).eq("id", 1);
  }

  // If idle, kick off a new full cycle starting with categories
  const lastFullAt = (stateRow as any).full_cycle_completed_at
    ? Date.parse((stateRow as any).full_cycle_completed_at as string)
    : 0;
  const fullCycleDue = url.searchParams.get("full") === "1" ||
    Date.now() - lastFullAt >= FULL_CYCLE_MIN_INTERVAL_MS;
  if ((phase === "idle" || phase === "done") && fullCycleDue) {
    phase = "categories";
    nextPage = 1;
    totalPages = null;
    failedPages = [];
  }

  await supabase.from("sync_state").update({
    phase,
    last_run_at: new Date().toISOString(),
  }).eq("id", 1);

  // ===== INCREMENTAL: pull products modified since the last watermark =====
  // Runs every invocation before the paginated full cycle so recent Woo edits
  // (including bulk re-categorizations) propagate within one cron tick even
  // when webhooks miss. Uses its own soft deadline inside woo-sync.
  try {
    const mr = await callWooSync({ kind: "modified-since" });
    log.push({
      step: "modified-since",
      status: mr.status,
      ok: mr.ok,
      since: mr.body?.since,
      products_synced: mr.body?.products_synced,
      variations_synced: mr.body?.variations_synced,
      ms: mr.body?.duration_ms,
    });
    // If the incremental pass touched anything, refresh category counts so the
    // storefront reflects the new state without waiting for the full cycle.
    if ((mr.body?.products_synced ?? 0) > 0) {
      const rc = await callWooSync({ kind: "recompute" });
      log.push({ step: "recompute(after-incremental)", status: rc.status, ok: rc.ok });
    }
  } catch (e) {
    log.push({ step: "modified-since", error: (e as Error).message });
  }

  // ===== CATEGORY MEMBERSHIP RECONCILE =====
  // Woo does NOT bump `date_modified_gmt` when a product's category taxonomy
  // is edited (e.g. bulk-remove from the WP admin), so `modified-since` misses
  // those changes and the storefront serves stale category membership until
  // the full ~356-page cycle wraps around. This diff-based pass catches them
  // within one cron tick.
  try {
    const cr = await callWooSync({ kind: "category-reconcile" });
    log.push({
      step: "category-reconcile",
      status: cr.status,
      ok: cr.ok,
      categories_scanned: cr.body?.categories_scanned,
      mismatched: cr.body?.mismatched,
      products_refetched: cr.body?.products_refetched,
      ms: cr.body?.duration_ms,
    });
  } catch (e) {
    log.push({ step: "category-reconcile", error: (e as Error).message });
  }

  // ===== FINGERPRINT SPOT CHECK =====
  // Rolling cheap diff over the whole catalog (price/stock/status/categories),
  // independent of the slow full cycle. Catches Woo/Lightspeed edits that never
  // bump date_modified.
  try {
    const fp = await callWooSync({ kind: "fingerprint", pages: "6", per_page: "100" });
    log.push({
      step: "fingerprint",
      status: fp.status,
      ok: fp.ok,
      scanned: fp.body?.scanned,
      dirty: fp.body?.dirty,
      repaired: fp.body?.repaired,
      next_page: fp.body?.next_page,
      total_pages: fp.body?.total_pages,
      ms: fp.body?.duration_ms,
    });
  } catch (e) {
    log.push({ step: "fingerprint", error: (e as Error).message });
  }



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
    const failCounts = new Map<number, number>();
    while (batches < MAX_BATCHES_PER_RUN && (Date.now() - startedAt) < SOFT_DEADLINE_MS) {
      // Skip pages already quarantined for repeatedly wedging the cycle.
      if (quarantined.includes(nextPage)) {
        log.push({ step: "products", page: nextPage, skipped: "quarantined" });
        nextPage += 1;
        if (totalPages && nextPage > totalPages) {
          phase = "recompute";
          await supabase.from("sync_state").update({ phase, next_page: nextPage }).eq("id", 1);
          break;
        }
        await supabase.from("sync_state").update({ next_page: nextPage }).eq("id", 1);
        continue;
      }
      const batchStartedPerPage = perPage;
      const r = await callWooSync({
        kind: "products",
        page: String(nextPage),
        per_page: String(perPage),
      });
      const batchMs: number | undefined = r.body?.duration_ms;
      const tuned = tunePerPage(batchStartedPerPage, batchMs, r.ok, r.status, r.body);
      log.push({
        step: "products",
        page: nextPage,
        status: r.status,
        ok: r.ok,
        synced: r.body?.products_synced,
        total_pages: r.body?.total_pages,
        ms: batchMs,
        per_page: batchStartedPerPage,
        per_page_next: tuned.next,
        tune_reason: tuned.reason,
      });
      perPage = tuned.next;

      if (!r.ok) {
        // On timeout/overload we shrank per_page above — retry the same page,
        // but only a couple of times. A page that keeps wedging gets
        // quarantined so it can never stall the whole cycle again; the
        // fingerprint pass still covers those products.
        const failedPage = nextPage;
        const shrank = isTimeoutOrOverloadError(r.status, r.body);
        const count = (failCounts.get(failedPage) ?? 0) + 1;
        failCounts.set(failedPage, count);
        if (!failedPages.includes(failedPage)) failedPages.push(failedPage);
        if (!shrank || count >= 3) {
          if (count >= 3 && !quarantined.includes(failedPage)) {
            quarantined = [...quarantined, failedPage].slice(-50);
          }
          nextPage += 1;
        }
        await supabase.from("sync_state").update({
          last_error: `products page ${failedPage}@${batchStartedPerPage}: ${JSON.stringify(r.body).slice(0, 500)}`,
          last_error_page: failedPage,
          failed_pages: failedPages,
          quarantined_pages: quarantined,
          next_page: nextPage,
          per_page: perPage,
        }).eq("id", 1);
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
        per_page: perPage,
        last_success_at: new Date().toISOString(),
      }).eq("id", 1);

      if (done) {
        phase = "recompute";
        await supabase.from("sync_state").update({ phase }).eq("id", 1);
        break;
      }
      // Small pause between batches so we don't fire back-to-back upsert bursts
      // that stack up statement timeouts against storefront reads.
      await new Promise((r) => setTimeout(r, INTER_BATCH_DELAY_MS));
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
        failed_pages: [],
        quarantined_pages: [],
        full_cycle_completed_at: new Date().toISOString(),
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