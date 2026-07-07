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

async function updateWooOrder(
  orderId: number,
  payload: Record<string, unknown>,
  label: string,
) {
  const res = await wooFetch(`/orders/${orderId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`[confirm-order-payment] Woo ${label} update failed ${res.status}: ${text}`);
    return { ok: false as const, response: json({ error: "Woo update failed", detail: text }, 502) };
  }

  return { ok: true as const, order: await res.json() };
}

function paymentFailureReason(intent: any) {
  return intent?.last_payment_error?.message
    ?? intent?.cancellation_reason
    ?? `Payment status: ${intent?.status ?? "unknown"}`;
}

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

    const stripe = createStripeClient(env);
    const intent = await stripe.paymentIntents.retrieve(piId);

    // Confirm it belongs to this order (metadata was set on creation).
    const metaOrderId = String(intent.metadata?.woo_order_id ?? "");
    if (metaOrderId && Number(metaOrderId) !== orderId) {
      return json({ error: "PaymentIntent does not match order" }, 409);
    }

    if (intent.status === "succeeded") {
      const updated = await updateWooOrder(orderId, {
        status: "processing",
        set_paid: true,
        transaction_id: piId,
        meta_data: [{ key: "_pp_stripe_payment_ref", value: piId }],
      }, "paid");
      if (!updated.ok) return updated.response;
      return json({ ok: true, paymentStatus: intent.status, status: updated.order?.status ?? "processing" });
    }

    const shouldFailOrder =
      intent.status === "requires_payment_method"
      || intent.status === "canceled"
      || Boolean(intent.last_payment_error);

    if (shouldFailOrder) {
      const reason = paymentFailureReason(intent);
      const updated = await updateWooOrder(orderId, {
        status: "failed",
        set_paid: false,
        meta_data: [
          { key: "_pp_stripe_payment_ref", value: piId },
          { key: "_pp_payment_failure_reason", value: reason },
        ],
      }, "failed");
      if (!updated.ok) return updated.response;
      return json({ ok: true, paymentStatus: intent.status, status: updated.order?.status ?? "failed" });
    }

    return json({ error: `Payment not finalized (status: ${intent.status})`, paymentStatus: intent.status }, 409);
  } catch (e) {
    console.error("[confirm-order-payment]", e);
    return json({ error: e instanceof Error ? e.message : "Confirm failed" }, 500);
  }
});