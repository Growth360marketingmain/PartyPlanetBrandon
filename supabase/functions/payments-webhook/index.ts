import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";
import { wooFetch } from "../_shared/woo.ts";

async function markOrderPaid(wooOrderId: string | number, stripePaymentRef: string) {
  const id = Number(wooOrderId);
  if (!Number.isFinite(id) || id <= 0) {
    console.warn("[payments-webhook] invalid woo order id", wooOrderId);
    return;
  }
  // Set status to processing, mark paid, save Stripe transaction id.
  const res = await wooFetch(`/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      status: "processing",
      set_paid: true,
      transaction_id: stripePaymentRef,
      meta_data: [{ key: "_pp_stripe_payment_ref", value: stripePaymentRef }],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`[payments-webhook] Woo update failed ${res.status}: ${body}`);
    throw new Error(`Woo update failed: ${res.status}`);
  } else {
    console.log(`[payments-webhook] Woo order ${id} marked processing/paid`);
  }
}

async function markOrderFailed(wooOrderId: string | number, reason?: string) {
  const id = Number(wooOrderId);
  if (!Number.isFinite(id) || id <= 0) return;
  const res = await wooFetch(`/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      status: "failed",
      meta_data: [{ key: "_pp_payment_failure_reason", value: reason ?? "unknown" }],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`[payments-webhook] Woo failed-update error ${res.status}: ${body}`);
  }
}

function extractWooOrderId(obj: any): string | undefined {
  return (
    obj?.metadata?.woo_order_id
    ?? obj?.payment_intent?.metadata?.woo_order_id
    ?? obj?.charges?.data?.[0]?.metadata?.woo_order_id
    ?? undefined
  );
}

async function handleEvent(event: { type: string; data: { object: any } }) {
  const obj = event.data.object;
  const wooOrderId = extractWooOrderId(obj);
  const ref = String(obj?.id ?? obj?.payment_intent ?? "");

  switch (event.type) {
    // Lovable Payments wrapped events
    case "transaction.completed":
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "payment_intent.succeeded": {
      if (!wooOrderId) {
        console.warn(`[payments-webhook] ${event.type} missing woo_order_id`);
        return;
      }
      // Only mark paid when payment_status is paid (or unpresent — succeeded events imply paid).
      const status = obj?.payment_status;
      if (status && status !== "paid" && status !== "no_payment_required") {
        console.log(`[payments-webhook] payment_status=${status}; skipping`);
        return;
      }
      await markOrderPaid(wooOrderId, ref);
      return;
    }
    case "transaction.payment_failed":
    case "checkout.session.async_payment_failed":
    case "payment_intent.payment_failed":
    case "payment_intent.canceled": {
      if (!wooOrderId) return;
      const reason = obj?.last_payment_error?.message
        ?? obj?.failure_message
        ?? obj?.cancellation_reason
        ?? (event.type === "payment_intent.canceled" ? "payment_canceled" : "payment_failed");
      await markOrderFailed(wooOrderId, reason);
      return;
    }
    default:
      console.log(`[payments-webhook] unhandled event: ${event.type}`);
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("[payments-webhook] invalid env:", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  const env: StripeEnv = rawEnv;
  try {
    const event = await verifyWebhook(req, env);
    await handleEvent(event);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[payments-webhook] error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});