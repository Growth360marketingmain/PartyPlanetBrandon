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
  return false;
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
  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    source = String(body?.source ?? "manual").slice(0, 64);
  } catch { /* ignore */ }

  try {
    const [wooProducts, catRes, localRes, shopCountRes] = await Promise.all([
      fetchAllWooProducts(),
      supabase
        .from("woo_categories")
        .select("id, slug, name, parent_id, ancestor_ids, descendant_product_count"),
      supabase
        .from("products")
        .select("woo_id, status, catalog_visibility, stock_status"),
      supabase
        .from("v_storefront_category_counts")
        .select("slug, shop_descendant_count"),
    ]);

    if (catRes.error) throw catRes.error;
    if (localRes.error) throw localRes.error;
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
    for (const r of (localRes.data ?? []) as any[]) localById.set(r.woo_id, r);

    let missing_locally = 0;
    let extra_locally = 0;
    let visibility_mismatch = 0;
    for (const [id, w] of wooById) {
      const local = localById.get(id);
      if (!local) { if (isWooVisible(w)) missing_locally += 1; continue; }
      const wVis = isWooVisible(w);
      const lVis =
        local.status === "publish" &&
        (local.catalog_visibility === "visible" || local.catalog_visibility === "catalog") &&
        local.stock_status !== "outofstock";
      if (wVis !== lVis) visibility_mismatch += 1;
    }
    for (const [id] of localById) if (!wooById.has(id)) extra_locally += 1;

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
      flagged.length === 0;

    const elapsed_ms = Date.now() - startedAt;
    const discrepancies = {
      missing_locally,
      extra_locally,
      visibility_mismatch,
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
});