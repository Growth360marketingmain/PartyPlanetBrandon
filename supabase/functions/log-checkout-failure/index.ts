import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { verifyValue } from "../_shared/signedTokens.ts";

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Body = {
  orderId?: number | string;
  orderToken?: string;
  paymentIntentId?: string;
  category: string;
  stripeCode?: string;
  declineCode?: string;
  message?: string;
};

const CATEGORIES = new Set([
  "card_declined",
  "insufficient_funds",
  "expired_card",
  "incorrect_cvc",
  "processing_error",
  "authentication_required",
  "authentication_failure",
  "network_error",
  "amount_mismatch",
  "not_finalized",
  "unknown",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = (await req.json()) as Body;
    const category = CATEGORIES.has(body?.category) ? body.category : "unknown";
    const orderId = Number(body?.orderId);
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // Only the browser that created the order (holding the order token issued
    // by create-pending-order) may report failures for it.
    if (!(Number.isFinite(orderId) && orderId > 0)) return json({ ok: false }, 200);
    if (!(await verifyValue("order-access", String(orderId), body?.orderToken))) return json({ ok: false }, 403);
    const { data: known } = await sb.from("orders").select("woo_order_id").eq("woo_order_id", orderId).maybeSingle();
    const { data: queued } = known ? { data: known } : await sb.from("woo_finalization_queue").select("order_id").eq("order_id", orderId).maybeSingle();
    if (!known && !queued) return json({ ok: false }, 200);
    await sb.from("checkout_failure_log").insert({
      order_id: orderId,
      payment_intent_id: typeof body?.paymentIntentId === "string" && body.paymentIntentId.startsWith("pi_")
        ? body.paymentIntentId
        : null,
      category,
      stripe_code: typeof body?.stripeCode === "string" ? body.stripeCode.slice(0, 100) : null,
      decline_code: typeof body?.declineCode === "string" ? body.declineCode.slice(0, 100) : null,
      message: typeof body?.message === "string" ? body.message.slice(0, 500) : null,
      user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
    });
    return json({ ok: true });
  } catch (e) {
    console.error("[log-checkout-failure]", e);
    return json({ ok: false }, 200);
  }
});