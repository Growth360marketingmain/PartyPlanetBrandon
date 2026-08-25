import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { wooFetch } from "../_shared/woo.ts";

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Admin/test read-only helper: returns the current Woo order plus the audit
// trail of Stripe events for that order. Requires the caller to be an
// authenticated admin (has_role check).
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

  const service = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const anonClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: auth } } },
  );
  const { data: userData, error: userErr } = await anonClient.auth.getUser();
  if (userErr || !userData?.user) return json({ error: "Unauthorized" }, 401);

  const { data: role } = await service
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (!role) return json({ error: "Forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const orderId = Number(body?.orderId);
  if (!Number.isFinite(orderId) || orderId <= 0) return json({ error: "Invalid orderId" }, 400);

  const wooRes = await wooFetch(`/orders/${orderId}`);
  if (!wooRes.ok) return json({ error: "Woo lookup failed", status: wooRes.status }, 502);
  const wooOrder = await wooRes.json();

  const { data: events } = await service
    .from("payment_events_log")
    .select("event_type,payment_intent_id,from_status,to_status,amount_cents,reason,created_at,stripe_event_id")
    .eq("woo_order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(50);

  return json({
    ok: true,
    order: {
      id: wooOrder.id,
      number: wooOrder.number,
      status: wooOrder.status,
      total: wooOrder.total,
      currency: wooOrder.currency,
      transaction_id: wooOrder.transaction_id,
      date_paid: wooOrder.date_paid,
      billing_email: wooOrder.billing?.email,
      meta_data: (wooOrder.meta_data ?? []).filter((m: any) => {
        const key = String(m?.key ?? "");
        return key.startsWith("_pp_") || key.startsWith("pp_policy_");
      }),
      policy_accepted_at:
        (wooOrder.meta_data ?? []).find((m: any) => String(m?.key ?? "") === "pp_policy_accepted_at")
          ?.value ?? null,
    },
    events: events ?? [],
  });
});