// Continuous consistency check. Fired fire-and-forget after every Woo webhook
// and after each woo-sync run, and also on an hourly cron as a safety net.
// Writes each run to `parity_checks` so `/admin/woo-audit` can show trends
// and so any regression is visible in the DB even if the caller ignored the
// response.
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  fetchAllWooProducts,
  isWooVisible,
  wooCategoryCounts,
  summariseCategoryDeltas,
} from "../_shared/parity.ts";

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

// This function does not accept user input; auth is handled at the network
// boundary (only invoked internally by webhook/sync/cron with the service
// role token or WOO_SYNC_SECRET).
function isAuthorized(req: Request): boolean {
  const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const sync = (Deno.env.get("WOO_SYNC_SECRET") ?? "").trim();
  const auth = (req.headers.get("Authorization") ?? "").trim();
  const secret = (req.headers.get("x-sync-secret") ?? "").trim();
  if (svc && auth === `Bearer ${svc}`) return true;
  if (sync && secret === sync) return true;
  const sync2 = (Deno.env.get("WOO_SYNC_SECRET_V2") ?? "").trim();
  if (sync2 && secret === sync2) return true;
  return false;
}

async function fetchAllLocal(supabase: any, table: string, cols: string): Promise<any[]> {
  const out: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(cols).order(table === "products" ? "woo_id" : "woo_variation_id").range(from, from + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!isAuthorized(req)) return json(401, { error: "Unauthorized" });

  const startedAt = Date.now();
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let source = "manual";
  let runAsync = false;
  let pageFrom = 0, pageTo = 0;
  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    source = String(body?.source ?? "manual").slice(0, 64);
    runAsync = body?.async === true;
    if (Number.isInteger(body?.page_from) && Number.isInteger(body?.page_to)) {
      pageFrom = Math.max(1, body.page_from); pageTo = Math.min(499, body.page_to);
    }
  } catch { /* ignore */ }

  const run = async (): Promise<Response> => {
  try {
    const [wooProducts, catRes, localRes, shopCountRes] = await Promise.all([
      pageFrom ? fetchAllWooProducts(100, pageFrom, pageTo) : fetchAllWooProducts(),
      supabase
        .from("woo_categories")
        .select("id, slug, name, parent_id, ancestor_ids, descendant_product_count"),
      fetchAllLocal(supabase, "products", "woo_id, status, catalog_visibility, stock_status, product_type, price, regular_price, sale_price"),
      supabase
        .from("v_storefront_category_counts")
        .select("slug, shop_descendant_count"),
    ]);

    if (catRes.error) throw catRes.error;
    const localVars = await fetchAllLocal(supabase, "product_variations", "woo_variation_id, woo_product_id, status");
    if (shopCountRes.error) throw shopCountRes.error;

    const catRows = (catRes.data ?? []) as any[];
    const catById = new Map<number, { id: number; slug: string; ancestor_ids: number[] }>();
    const catBySlug = new Map<string, number>();
    for (const c of catRows) {
      catById.set(c.id, { id: c.id, slug: c.slug, ancestor_ids: c.ancestor_ids ?? [] });
      catBySlug.set(c.slug, c.id);
    }

    const wooById = new Map<number, any>();
    for (const p of wooProducts) wooById.set(p.id, p);
    const localById = new Map<number, any>();
    for (const r of localRes as any[]) localById.set(r.woo_id, r);

    let missing_locally = 0;
    let extra_locally = 0;
    let visibility_mismatch = 0;
    const price_mismatch: number[] = [];
    const variation_mismatch: number[] = [];
    const missing_ids: number[] = [];
    const varsByParent = new Map<number, Set<number>>();
    for (const v of localVars as any[]) {
      if (v.status && v.status !== "publish") continue;
      if (!varsByParent.has(v.woo_product_id)) varsByParent.set(v.woo_product_id, new Set());
      varsByParent.get(v.woo_product_id)!.add(v.woo_variation_id);
    }
    for (const [id, w] of wooById) {
      const local = localById.get(id);
      if (!local) { if (isWooVisible(w)) { missing_locally += 1; missing_ids.push(id); } continue; }
      const wVis = isWooVisible(w);
      const lVis =
        local.status === "publish" &&
        (local.catalog_visibility === "visible" || local.catalog_visibility === "catalog") &&
        local.stock_status !== "outofstock";
      if (wVis !== lVis) visibility_mismatch += 1;
      if (!isWooVisible(w)) continue;
      const num = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
      const sale = (v: unknown) => { const n = num(v); return n === 0 ? null : n; };
      const priceDiff = num(w.price) !== num(local.price);
      const detailDiff = w.type !== "variable" &&
        (num(w.regular_price) !== num(local.regular_price) || sale(w.sale_price) !== sale(local.sale_price));
      if (priceDiff || detailDiff) {
        price_mismatch.push(id);
      }
      if (w.type === "variable") {
        const want = new Set<number>(w.variations ?? []);
        const have = varsByParent.get(id) ?? new Set<number>();
        let diff = want.size !== have.size;
        if (!diff) for (const v of want) if (!have.has(v)) { diff = true; break; }
        if (diff) variation_mismatch.push(id);
      }
    }
    if (!pageFrom) for (const [id] of localById) if (!wooById.has(id)) extra_locally += 1;

    const wooCounts = wooCategoryCounts(wooProducts, catById as any, catBySlug);
    const shopCounts = new Map<string, number>();
    for (const r of (shopCountRes.data ?? []) as any[]) {
      shopCounts.set(r.slug, r.shop_descendant_count ?? 0);
    }
    const deltas = summariseCategoryDeltas(catRows, shopCounts, wooCounts);
    const flagged = deltas.filter(
      (d) => d.delta_menu_vs_shop !== 0 || d.delta_shop_vs_woo !== 0,
    );

    const ok =
      missing_locally === 0 &&
      extra_locally === 0 &&
      visibility_mismatch === 0 &&
      price_mismatch.length === 0 &&
      variation_mismatch.length === 0 &&
      flagged.length === 0;

    const elapsed_ms = Date.now() - startedAt;
    const discrepancies = {
      missing_locally,
      extra_locally,
      visibility_mismatch,
      woo_total: wooById.size,
      local_total: localById.size,
      price_mismatch: price_mismatch.length,
      variation_mismatch: variation_mismatch.length,
      missing_ids: missing_ids.slice(0, 500),
      price_mismatch_ids: price_mismatch.slice(0, 500),
      variation_mismatch_ids: variation_mismatch.slice(0, 500),
      categories_flagged: flagged.length,
      flagged_slugs: flagged.slice(0, 40).map((f) => ({
        slug: f.slug,
        menu: f.menu_count,
        shop: f.shop_count,
        woo: f.woo_count,
      })),
    };

    await supabase.from("parity_checks").insert({
      source,
      ok,
      discrepancies,
      elapsed_ms,
    });

    return json(200, { ok, source, discrepancies, elapsed_ms });
  } catch (err) {
    const message = (err as Error).message ?? "unknown error";
    console.error("[parity-check] error:", message);
    await supabase.from("parity_checks").insert({
      source,
      ok: false,
      discrepancies: { error: message },
      elapsed_ms: Date.now() - startedAt,
    });
    return json(500, { error: message });
  }
  };
  if (runAsync) {
    // deno-lint-ignore no-explicit-any
    (globalThis as any).EdgeRuntime?.waitUntil(run().catch((e) => console.error("[parity-check] bg", e)));
    return json(202, { accepted: true, source });
  }
  return await run();
});
