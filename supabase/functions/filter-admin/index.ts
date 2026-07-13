// Admin dashboard endpoints: stats + review queue actions. Admin-only.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (s: number, b: unknown) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function requireAdmin(req: Request, supabase: ReturnType<typeof createClient>) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return { err: json(401, { error: "unauthorized" }), uid: null as string | null };
  const { data } = await supabase.auth.getUser(auth.slice(7));
  const uid = data?.user?.id;
  if (!uid) return { err: json(401, { error: "unauthorized" }), uid: null };
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
  if (!role) return { err: json(403, { error: "forbidden" }), uid: null };
  return { err: null, uid };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { err, uid } = await requireAdmin(req, supabase);
  if (err) return err;

  const url = new URL(req.url);
  const op = url.searchParams.get("op") ?? "stats";

  try {
    if (op === "stats") {
      const [p, pc, rq, fe, sr] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("products_clean").select("*", { count: "exact", head: true }),
        supabase.from("filter_review_queue").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("filter_sync_errors").select("*", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString()),
        supabase.from("sync_runs").select("id,kind,status,started_at,finished_at,error_message").order("started_at", { ascending: false }).limit(10),
      ]);
      return json(200, {
        products_count: p.count ?? 0,
        indexed_count: pc.count ?? 0,
        review_pending: rq.count ?? 0,
        recent_errors_7d: fe.count ?? 0,
        recent_syncs: sr.data ?? [],
      });
    }
    if (op === "review_list") {
      const status = url.searchParams.get("status") ?? "pending";
      const limit = Math.min(Number(url.searchParams.get("limit") ?? 100), 500);
      const { data } = await supabase.from("filter_review_queue")
        .select("id,woo_product_id,sku,product_name,category_path,filter_group,suggested_value,confidence,reason,status,created_at")
        .eq("status", status).order("created_at", { ascending: false }).limit(limit);
      return json(200, { items: data ?? [] });
    }
    if (req.method !== "POST") return json(405, { error: "method not allowed" });
    const body = await req.json().catch(() => ({}));
    if (op === "resolve") {
      const { id, action, edited_value } = body as { id: string; action: "approve" | "edit" | "ignore"; edited_value?: string };
      const { data: row } = await supabase.from("filter_review_queue").select("*").eq("id", id).maybeSingle();
      if (!row) return json(404, { error: "not found" });
      const value = action === "edit" ? String(edited_value ?? "") : row.suggested_value;
      if (action !== "ignore" && row.filter_group && value) {
        // Promote synonym so future matches on the same raw text score high.
        await supabase.from("normalization_dictionary").upsert({
          kind: row.filter_group, raw_value: value, normalized_value: value,
          normalized_group: row.filter_group, source: "admin", confidence: 1.0, reviewed: true,
        }, { onConflict: "kind,raw_value", ignoreDuplicates: true });
        // Re-run classify for this product so the value lands in products_clean.
        await supabase.functions.invoke("product-classify", { body: { woo_id: row.woo_product_id } });
      }
      await supabase.from("filter_review_queue").update({
        status: action === "ignore" ? "ignored" : action === "edit" ? "edited" : "approved",
        suggested_value: value, resolved_by: uid, resolved_at: new Date().toISOString(),
      }).eq("id", id);
      return json(200, { ok: true });
    }
    if (op === "reclassify") {
      const { woo_id, category_slug, all } = body as { woo_id?: number; category_slug?: string; all?: boolean };
      let ids: number[] = [];
      if (woo_id) ids = [woo_id];
      else if (category_slug) {
        const { data } = await supabase.from("products").select("woo_id").contains("category_slugs", [category_slug]).limit(5000);
        ids = (data ?? []).map((r: any) => Number(r.woo_id));
      } else if (all) {
        const { data } = await supabase.from("products").select("woo_id").limit(20000);
        ids = (data ?? []).map((r: any) => Number(r.woo_id));
      }
      // Fire-and-forget in batches of 200.
      for (let i = 0; i < ids.length; i += 200) {
        supabase.functions.invoke("product-classify", { body: { woo_ids: ids.slice(i, i + 200) } });
      }
      return json(200, { ok: true, enqueued: ids.length });
    }
    return json(400, { error: `unknown op ${op}` });
  } catch (e) {
    return json(500, { error: e instanceof Error ? e.message : String(e) });
  }
});
