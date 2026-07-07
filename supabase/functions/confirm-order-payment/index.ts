import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { wooFetch } from "../_shared/woo.ts";

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Body = {
  orderId: number | string;
  paymentIntentId: string;
  environment: StripeEnv;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = (await req.json()) as Body;
    const orderId = Number(body?.orderId);
    const piId = String(body?.paymentIntentId ?? "");
    const env = body?.environment;

    if (!Number.isFinite(orderId) || orderId <= 0) return json({ error: "Invalid orderId" }, 400);
    if (!piId.startsWith("pi_")) return json({ error: "Invalid paymentIntentId" }, 400);
    if (env !== "sandbox" && env !== "live") return json({ error: "Invalid environment" }, 400);

    // Verify the PaymentIntent actually succeeded (server-side, via Stripe).
    const stripe = createStripeClient(env);
    const intent = await stripe.paymentIntents.retrieve(piId);
    if (intent.status !== "succeeded") {
      return json({ error: `Payment not succeeded (status: ${intent.status})` }, 409);
    }

    // Confirm it belongs to this order (metadata was set on creation).
    const metaOrderId = String(intent.metadata?.woo_order_id ?? "");
    if (metaOrderId && Number(metaOrderId) !== orderId) {
      return json({ error: "PaymentIntent does not match order" }, 409);
    }

    // Mark the Woo order as processing + paid + save Stripe txn id.
    const res = await wooFetch(`/orders/${orderId}`, {
      method: "PUT",
      body: JSON.stringify({
        status: "processing",
        set_paid: true,
        transaction_id: piId,
        meta_data: [{ key: "_pp_stripe_payment_ref", value: piId }],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`[confirm-order-payment] Woo update failed ${res.status}: ${text}`);
      return json({ error: "Woo update failed", detail: text }, 502);
    }

    const order = await res.json();
    return json({ ok: true, status: order?.status ?? "processing" });
  } catch (e) {
    console.error("[confirm-order-payment]", e);
    return json({ error: e instanceof Error ? e.message : "Confirm failed" }, 500);
  }
});