// Admin-only full audit: fetches every Woo product, compares against the
// local mirror + storefront visibility, and returns a JSON diff for the
// /admin/woo-audit page.
import { createClient } from "npm:@supabase/supabase-js@2";
import { requireAdmin } from "../_shared/adminAuth.ts";
import {
  fetchAllWooProducts,
  isWooVisible,
  wooCategoryCounts,
  summariseCategoryDeltas,
  HIDDEN_BUILDER_SLUGS,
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const startedAt = Date.now();

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const [wooProducts, catRes, localRes, shopCountRes] = await Promise.all([
      fetchAllWooProducts(),
      supabase
        .from("woo_categories")
        .select("id, slug, name, parent_id, ancestor_ids, descendant_product_count"),
      supabase
        .from("products")
        .select("woo_id, status, catalog_visibility, stock_status, category_slugs"),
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

    const missing_locally: number[] = [];
    const extra_locally: number[] = [];
    const visibility_mismatch: Array<{ woo_id: number; woo: any; local: any }> = [];

    for (const [id, w] of wooById) {
      const local = localById.get(id);
      if (!local) {
        if (isWooVisible(w)) missing_locally.push(id);
        continue;
      }
      const wVis = isWooVisible(w);
      const lVis =
        local.status === "publish" &&
        (local.catalog_visibility === "visible" || local.catalog_visibility === "catalog") &&
        local.stock_status !== "outofstock";
      if (wVis !== lVis) {
        visibility_mismatch.push({
          woo_id: id,
          woo: { status: w.status, catalog_visibility: w.catalog_visibility, stock_status: w.stock_status },
          local: { status: local.status, catalog_visibility: local.catalog_visibility, stock_status: local.stock_status },
        });
      }
    }
    for (const [id] of localById) if (!wooById.has(id)) extra_locally.push(id);

    const wooCounts = wooCategoryCounts(wooProducts, catById as any, catBySlug);
    const shopCounts = new Map<string, number>();
    for (const r of (shopCountRes.data ?? []) as any[]) {
      shopCounts.set(r.slug, r.shop_descendant_count ?? 0);
    }

    const category_deltas = summariseCategoryDeltas(catRows, shopCounts, wooCounts);
    const flagged = category_deltas.filter(
      (d) => d.delta_menu_vs_shop !== 0 || d.delta_shop_vs_woo !== 0,
    );

    const woo_total_visible = wooProducts.filter(isWooVisible).length;
    const local_total_visible = [...localById.values()].filter(
      (l) =>
        l.status === "publish" &&
        (l.catalog_visibility === "visible" || l.catalog_visibility === "catalog") &&
        l.stock_status !== "outofstock",
    ).length;

    const payload = {
      ok:
        missing_locally.length === 0 &&
        extra_locally.length === 0 &&
        visibility_mismatch.length === 0 &&
        flagged.length === 0,
      summary: {
        woo_total: wooProducts.length,
        woo_total_visible,
        local_total: localById.size,
        local_total_visible,
        categories_checked: category_deltas.length,
        categories_flagged: flagged.length,
        hidden_builder_slugs: HIDDEN_BUILDER_SLUGS,
      },
      missing_locally,
      extra_locally,
      visibility_mismatch,
      category_deltas,
      category_deltas_flagged: flagged,
      elapsed_ms: Date.now() - startedAt,
      run_at: new Date().toISOString(),
    };

    // Persist for the history feed.
    supabase.from("parity_checks").insert({
      source: "audit",
      ok: payload.ok,
      discrepancies: {
        missing_locally: missing_locally.length,
        extra_locally: extra_locally.length,
        visibility_mismatch: visibility_mismatch.length,
        categories_flagged: flagged.length,
      },
      elapsed_ms: payload.elapsed_ms,
    }).then(({ error }) => {
      if (error) console.warn("[woo-audit] history insert failed:", error.message);
    });

    return json(200, payload);
  } catch (err) {
    console.error("[woo-audit] error:", err);
    return json(500, { error: (err as Error).message ?? "unknown error" });
  }
});