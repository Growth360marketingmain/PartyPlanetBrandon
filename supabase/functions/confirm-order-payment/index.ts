import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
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

async function sendPaymentFailedEmail(orderId: number, piId: string, reason: string) {
  try {
    const res = await wooFetch(`/orders/${orderId}`);
    if (!res.ok) return;
    const order = await res.json();
    const email: string | undefined = order?.billing?.email ?? undefined;
    if (!email) return;
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const total = Number(order?.total ?? 0);
    const orderNumber = String(order?.number ?? orderId);
    const firstName = String(order?.billing?.first_name ?? "").trim() || undefined;
    const idKey = `order-failed-${orderId}-${piId}`;
    await sb.functions.invoke("send-transactional-email", {
      body: {
        templateName: "payment-failed",
        recipientEmail: email,
        idempotencyKey: idKey,
        templateData: {
          customerName: firstName,
          orderNumber,
          amount: total,
          reason,
          retryUrl: `https://partyplanetbrandon.com/checkout?order=${orderId}`,
        },
      },
    });
    const owner = Deno.env.get("OWNER_EMAIL");
    if (owner) {
      await sb.functions.invoke("send-transactional-email", {
        body: {
          templateName: "payment-failed-owner",
          recipientEmail: owner,
          idempotencyKey: `owner-${idKey}`,
          templateData: {
            orderNumber,
            amount: total,
            reason,
            customerEmail: email,
            paymentIntentId: piId,
          },
        },
      });
    }
  } catch (e) {
    console.error("[confirm-order-payment] failed-email send threw", e);
  }
}

// Fetch the authoritative Woo order total so we can compare it to what
// Stripe actually captured. Prevents partial/mismatched charges from
// being treated as full payment (which would flip the order to
// processing/paid and email the customer for money we didn't collect).
async function fetchWooOrderTotalCents(orderId: number): Promise<number | null> {
  const res = await wooFetch(`/orders/${orderId}`);
  if (!res.ok) return null;
  try {
    const order = await res.json();
    const total = Number(order?.total);
    if (!Number.isFinite(total) || total <= 0) return null;
    return Math.round(total * 100);
  } catch {
    return null;
  }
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
      // Amount safety net — never mark paid if Stripe captured less than
      // the Woo order total. Guards against tampered client payloads,
      // multi-currency mismatches, and partial captures.
      const capturedCents = Number(intent.amount_received ?? 0);
      const wooTotalCents = await fetchWooOrderTotalCents(orderId);
      if (wooTotalCents != null && capturedCents + 1 < wooTotalCents) {
        console.error(
          `[confirm-order-payment] amount mismatch order=${orderId} captured=${capturedCents} expected=${wooTotalCents}`,
        );
        const updated = await updateWooOrder(orderId, {
          status: "on-hold",
          set_paid: false,
          meta_data: [
            { key: "_pp_stripe_payment_ref", value: piId },
            {
              key: "_pp_payment_amount_mismatch",
              value: `captured=${capturedCents} expected=${wooTotalCents}`,
            },
          ],
        }, "amount-mismatch");
        if (!updated.ok) return updated.response;
        return json({
          ok: false,
          reason: "amount_mismatch",
          paymentStatus: intent.status,
          status: updated.order?.status ?? "on-hold",
        }, 409);
      }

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
      // Best-effort — do not block the response on email send.
      sendPaymentFailedEmail(orderId, piId, reason).catch(() => {});
      return json({ ok: true, paymentStatus: intent.status, status: updated.order?.status ?? "failed" });
    }

    // Intermediate states — requires_action (3DS), processing (async
    // methods like ACH), requires_confirmation, requires_capture. Leave
    // the order in pending; the Stripe webhook is the source of truth
    // for the eventual outcome. Do NOT mark processing/paid here.
    return json({
      ok: false,
      reason: "not_finalized",
      paymentStatus: intent.status,
      message: `Payment not finalized (status: ${intent.status})`,
    }, 409);
  } catch (e) {
    console.error("[confirm-order-payment]", e);
    return json({ error: e instanceof Error ? e.message : "Confirm failed" }, 500);
  }
});