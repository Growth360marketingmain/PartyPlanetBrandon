import { sendAppEmail } from "../_shared/transactional-email-templates/send-and-log.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";
import { wooFetch } from "../_shared/woo.ts";
import {
  extractWooOrderId,
  isAllowedTransition,
  mapStripeEventToWooOutcome,
  type MappedOutcome,
} from "../_shared/payment-events.ts";
import { confirmHoldForOrder, releaseHoldForOrder } from "../_shared/deliveryHolds.ts";

const supa = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function fetchWooOrder(id: number): Promise<any | null> {
  const res = await wooFetch(`/orders/${id}`);
  if (!res.ok) return null;
  try { return await res.json(); } catch { return null; }
}

async function applyOutcome(
  orderId: number,
  outcome: MappedOutcome,
): Promise<{ from: string | null; to: string | null; skipped?: string }> {
  const current = await fetchWooOrder(orderId);
  const fromStatus: string | null = current?.status ?? null;
  if (!outcome.targetStatus) return { from: fromStatus, to: null, skipped: "no_target" };

  if (!isAllowedTransition(fromStatus, outcome.targetStatus)) {
    console.log(`[payments-webhook] refusing transition ${fromStatus} → ${outcome.targetStatus} for order ${orderId}`);
    return { from: fromStatus, to: fromStatus, skipped: "illegal_transition" };
  }

  const meta: Array<{ key: string; value: string }> = [];
  if (outcome.ref) meta.push({ key: "_pp_stripe_payment_ref", value: outcome.ref });
  if (outcome.reason) meta.push({ key: "_pp_payment_failure_reason", value: outcome.reason });
  if (outcome.extraMeta) meta.push(...outcome.extraMeta);

  const payload: Record<string, unknown> = {
    status: outcome.targetStatus,
    meta_data: meta,
  };
  if (outcome.setPaid) payload.set_paid = true;
  if (outcome.setPaid && outcome.ref) payload.transaction_id = outcome.ref;

  const res = await wooFetch(`/orders/${orderId}`, { method: "PUT", body: JSON.stringify(payload) });
  if (!res.ok) {
    const body = await res.text();
    console.error(`[payments-webhook] Woo update failed ${res.status}: ${body}`);
    throw new Error(`Woo update failed: ${res.status}`);
  }
  // Mirror status change back to the local orders table so the customer
  // confirmation page reflects it without polling Woo. Best-effort.
  try {
    await supa()
      .from("orders")
      .update({
        status: outcome.targetStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("woo_order_id", orderId);
  } catch (e) {
    console.error("[payments-webhook] local orders mirror update failed", e);
  }
  if (outcome.setPaid) await confirmHoldForOrder(supa(), orderId);
  else if (outcome.targetStatus === "failed" || outcome.targetStatus === "cancelled") await releaseHoldForOrder(supa(), orderId);
  return { from: fromStatus, to: outcome.targetStatus };
}

async function sendPaymentFailedEmails(orderId: number, outcome: MappedOutcome) {
  const order = await fetchWooOrder(orderId);
  const email: string | undefined = order?.billing?.email ?? undefined;
  const total = Number(order?.total ?? 0);
  const orderNumber = String(order?.number ?? orderId);
  const firstName = String(order?.billing?.first_name ?? "").trim() || undefined;
  const idKey = `order-failed-${orderId}-${outcome.ref ?? "noref"}`;
  if (email) {
    const res = await sendAppEmail("payment-failed", email, {
      idempotencyKey: idKey,
      templateData: {
        customerName: firstName,
        orderNumber,
        amount: total,
        reason: outcome.reason,
        retryUrl: `https://partyplanetbrandon.com/checkout?order=${orderId}`,
      },
    });
    if (!res.sent) console.error("[payments-webhook] payment-failed customer email not sent", res.reason);
  }
  const owner = Deno.env.get("OWNER_EMAIL");
  if (owner) {
    const res = await sendAppEmail("payment-failed-owner", owner, {
      idempotencyKey: `owner-${idKey}`,
      templateData: {
        orderNumber,
        amount: total,
        reason: outcome.reason,
        customerEmail: email,
        paymentIntentId: outcome.ref,
      },
    });
    if (!res.sent) console.error("[payments-webhook] payment-failed owner email not sent", res.reason);
  }
}

// Enrich the raw object with the underlying PaymentIntent when the event is
// a Charge that omits metadata.woo_order_id. Returns the potentially updated
// object so downstream extractors can succeed.
async function enrichIfNeeded(obj: any, env: StripeEnv): Promise<any> {
  if (extractWooOrderId(obj)) return obj;
  const piId = typeof obj?.payment_intent === "string" ? obj.payment_intent : undefined;
  if (!piId) return obj;
  try {
    const stripe = createStripeClient(env);
    const pi = await stripe.paymentIntents.retrieve(piId);
    return { ...obj, payment_intent: pi };
  } catch (e) {
    console.warn("[payments-webhook] enrich failed", e);
    return obj;
  }
}

async function recordEvent(
  eventId: string,
  type: string,
): Promise<"new" | "duplicate_pending" | "duplicate_processed"> {
  const sb = supa();
  const { error } = await sb
    .from("stripe_webhook_events")
    .insert({ id: eventId, type });
  if (error) {
    if ((error as any).code === "23505") {
      // Row exists — decide whether prior attempt finished. If processed_at is
      // null, a previous attempt threw before markEventProcessed (e.g. Woo was
      // momentarily unavailable). Let Stripe's retry re-run the handler.
      const { data } = await sb
        .from("stripe_webhook_events")
        .select("processed_at")
        .eq("id", eventId)
        .maybeSingle();
      return data?.processed_at ? "duplicate_processed" : "duplicate_pending";
    }
    console.error("[payments-webhook] recordEvent insert failed", error);
  }
  return "new";
}

async function markEventProcessed(eventId: string, outcome: string) {
  await supa()
    .from("stripe_webhook_events")
    .update({ processed_at: new Date().toISOString(), outcome })
    .eq("id", eventId);
}

async function logPaymentEvent(row: {
  woo_order_id: number | null;
  stripe_event_id: string | null;
  event_type: string;
  payment_intent_id: string | null;
  from_status: string | null;
  to_status: string | null;
  amount_cents: number | null;
  reason: string | null;
}) {
  const { error } = await supa().from("payment_events_log").insert(row);
  if (error) console.error("[payments-webhook] audit log insert failed", error);
}

async function handleEvent(event: any, env: StripeEnv) {
  const eventId = String(event?.id ?? "");
  if (eventId) {
    const dedupe = await recordEvent(eventId, event.type);
    if (dedupe === "duplicate_processed") {
      console.log(`[payments-webhook] duplicate event ${eventId} (${event.type}) — already processed, skipping`);
      return;
    }
    if (dedupe === "duplicate_pending") {
      console.log(`[payments-webhook] duplicate event ${eventId} (${event.type}) — previous attempt unfinished, reprocessing`);
    }
  }

  const enrichedObject = await enrichIfNeeded(event.data.object, env);
  const outcome = mapStripeEventToWooOutcome({ type: event.type, data: { object: enrichedObject } });
  const wooIdRaw = extractWooOrderId(enrichedObject);
  const wooId = wooIdRaw ? Number(wooIdRaw) : NaN;

  if (!outcome.targetStatus) {
    console.log(`[payments-webhook] no-op event ${event.type} outcome=${outcome.reason ?? "unhandled"}`);
    if (eventId) await markEventProcessed(eventId, "no_op");
    return;
  }
  if (!Number.isFinite(wooId) || wooId <= 0) {
    console.warn(`[payments-webhook] ${event.type} missing woo_order_id`);
    if (eventId) await markEventProcessed(eventId, "missing_order_id");
    return;
  }

  const { from, to, skipped } = await applyOutcome(wooId, outcome);
  await logPaymentEvent({
    woo_order_id: wooId,
    stripe_event_id: eventId || null,
    event_type: event.type,
    payment_intent_id: outcome.ref ?? null,
    from_status: from,
    to_status: to,
    amount_cents: outcome.amountCents ?? null,
    reason: skipped ?? outcome.reason ?? null,
  });

  if (!skipped && outcome.customerFailedEmail) {
    await sendPaymentFailedEmails(wooId, outcome);
  }

  if (eventId) await markEventProcessed(eventId, skipped ?? "applied");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    // Never log the caller-supplied value itself.
    console.error("[payments-webhook] invalid env parameter");
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  const env: StripeEnv = rawEnv;
  try {
    const event = await verifyWebhook(req, env);
    await handleEvent(event, env);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[payments-webhook] error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});