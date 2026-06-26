import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const auth = await requireAdmin(req, corsHeaders);
  if (auth instanceof Response) return auth;

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let body: any = {};
  try { body = await req.json(); } catch { /* empty */ }
  const action = String(body?.action ?? "");

  try {
    switch (action) {
      case "list": {
        const { data: cov, error: covErr } = await admin
          .from("category_coverage")
          .select("*")
          .order("status", { ascending: true })
          .order("category_path", { ascending: true });
        if (covErr) throw covErr;

        const { data: aliases } = await admin
          .from("category_aliases")
          .select("id, category_id, alias_term, match_type, confidence_weight");
        const { data: pendingCounts } = await admin
          .from("product_category_assignments")
          .select("category_id, approved");

        const aliasByCat = new Map<number, any[]>();
        for (const a of aliases ?? []) {
          const arr = aliasByCat.get(a.category_id) ?? [];
          arr.push(a);
          aliasByCat.set(a.category_id, arr);
        }
        const pendingByCat = new Map<number, number>();
        const approvedByCat = new Map<number, number>();
        for (const p of pendingCounts ?? []) {
          if (p.approved) approvedByCat.set(p.category_id, (approvedByCat.get(p.category_id) ?? 0) + 1);
          else pendingByCat.set(p.category_id, (pendingByCat.get(p.category_id) ?? 0) + 1);
        }

        const rows = (cov ?? []).map((c: any) => ({
          ...c,
          aliases: aliasByCat.get(c.category_id) ?? [],
          pending_assignments: pendingByCat.get(c.category_id) ?? 0,
          approved_assignments: approvedByCat.get(c.category_id) ?? 0,
        }));
        return json(200, { rows });
      }

      case "refresh": {
        const { data, error } = await admin.rpc("refresh_category_coverage");
        if (error) throw error;
        return json(200, { ok: true, updated: data });
      }

      case "suggest": {
        const categoryId = Number(body.category_id);
        const limit = Number(body.limit ?? 50);
        if (!categoryId) return json(400, { error: "category_id required" });
        const { data, error } = await admin.rpc("suggest_products_for_category", {
          _category_id: categoryId,
          _limit: limit,
        });
        if (error) throw error;

        // Hydrate with image + price for the review UI.
        const ids = (data ?? []).map((r: any) => r.woo_product_id);
        const { data: products } = ids.length
          ? await admin
              .from("products")
              .select("woo_id, name, main_image_url, price")
              .in("woo_id", ids)
          : { data: [] as any[] };
        const byId = new Map((products ?? []).map((p: any) => [Number(p.woo_id), p]));
        const hydrated = (data ?? []).map((r: any) => ({
          ...r,
          ...(byId.get(Number(r.woo_product_id)) ?? {}),
        }));
        return json(200, { suggestions: hydrated });
      }

      case "approve": {
        const categoryId = Number(body.category_id);
        const ids: number[] = (body.woo_product_ids ?? []).map(Number).filter(Boolean);
        if (!categoryId || !ids.length) return json(400, { error: "category_id and woo_product_ids required" });
        const rows = ids.map((id) => ({
          woo_product_id: id,
          category_id: categoryId,
          assignment_type: body.assignment_type ?? "secondary",
          assignment_source: "manual",
          confidence_score: 1.0,
          approved: true,
          needs_review: false,
          manual_override: true,
        }));
        const { error } = await admin
          .from("product_category_assignments")
          .upsert(rows, { onConflict: "woo_product_id,category_id" });
        if (error) throw error;
        await admin.rpc("refresh_category_coverage");
        return json(200, { ok: true, approved: ids.length });
      }

      case "reject": {
        const categoryId = Number(body.category_id);
        const ids: number[] = (body.woo_product_ids ?? []).map(Number).filter(Boolean);
        if (!categoryId || !ids.length) return json(400, { error: "category_id and woo_product_ids required" });
        const rows = ids.map((id) => ({
          woo_product_id: id,
          category_id: categoryId,
          assignment_type: "secondary",
          assignment_source: "manual",
          confidence_score: 0,
          approved: false,
          needs_review: false,
          manual_override: true,
          review_reason: "rejected_by_admin",
        }));
        const { error } = await admin
          .from("product_category_assignments")
          .upsert(rows, { onConflict: "woo_product_id,category_id" });
        if (error) throw error;
        return json(200, { ok: true, rejected: ids.length });
      }

      case "set_force_visible":
      case "set_force_hidden":
      case "set_min_products": {
        const categoryId = Number(body.category_id);
        if (!categoryId) return json(400, { error: "category_id required" });
        const patch: Record<string, unknown> = {};
        if (action === "set_force_visible") patch.force_visible = !!body.value;
        if (action === "set_force_hidden") patch.force_hidden = !!body.value;
        if (action === "set_min_products") patch.minimum_products_required = Math.max(0, Number(body.value ?? 1));
        const { error } = await admin
          .from("category_coverage")
          .update(patch)
          .eq("category_id", categoryId);
        if (error) throw error;
        await admin.rpc("refresh_category_coverage");
        return json(200, { ok: true });
      }

      case "add_alias": {
        const categoryId = Number(body.category_id);
        const term = String(body.term ?? "").trim();
        if (!categoryId || !term) return json(400, { error: "category_id and term required" });
        const { error } = await admin
          .from("category_aliases")
          .upsert(
            { category_id: categoryId, alias_term: term, match_type: body.match_type ?? "contains" },
            { onConflict: "category_id,alias_term" },
          );
        if (error) throw error;
        return json(200, { ok: true });
      }

      case "remove_alias": {
        const aliasId = String(body.alias_id ?? "");
        if (!aliasId) return json(400, { error: "alias_id required" });
        const { error } = await admin.from("category_aliases").delete().eq("id", aliasId);
        if (error) throw error;
        return json(200, { ok: true });
      }

      default:
        return json(400, { error: `Unknown action: ${action}` });
    }
  } catch (e: any) {
    console.error("[category-coverage-admin]", e);
    return json(500, { error: e?.message ?? String(e) });
  }
});