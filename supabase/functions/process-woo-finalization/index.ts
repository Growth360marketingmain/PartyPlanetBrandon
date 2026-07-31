import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { wooFetch } from "../_shared/woo.ts";

// Background worker that drains the woo_finalization_queue. It is invoked
// both by confirm-order-payment (immediately after Stripe succeeds) and by
// a cron safety-net every ~20s. Uses SKIP LOCKED semantics via a
// status flip + timestamp guard so parallel invocations don't double-process.

const BATCH_SIZE = 5;
const MAX_ATTEMPTS = 6;
const LOCK_TTL_MS = 60_000;

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function sb() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function updateWooOrder(orderId: number, payload: Record<string, unknown>) {
  const res = await wooFetch(`/orders/${orderId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Woo PUT /orders/${orderId} ${res.status}: ${text.slice(0, 400)}`);
  }
  return await res.json();
}

async function fetchWooOrder(orderId: number) {
  const res = await wooFetch(`/orders/${orderId}`);
  if (!res.ok) return null;
  try { return await res.json(); } catch { return null; }
}

// Pushes a paid Woo order into Shippo's Orders tab so staff can buy a label
// from the Shippo dashboard. Idempotent per Woo order via order_number. Skips
// local-pickup fulfillment. Failure is non-fatal — we log and continue.
async function pushShippoOrder(orderId: number) {
  const SHIPPO_API_KEY = Deno.env.get("SHIPPO_API_KEY");
  if (!SHIPPO_API_KEY) return;
  try {
    const order = await fetchWooOrder(orderId);
    if (!order) return;

    const getMeta = (k: string) =>
      Array.isArray(order?.meta_data)
        ? (order.meta_data.find((m: any) => m?.key === k)?.value ?? null)
        : null;

    const fulfillment = String(getMeta("pp_fulfillment") ?? "").toLowerCase();
    if (fulfillment === "pickup" || fulfillment === "local_pickup") return;

    const s = order?.shipping ?? {};
    if (!s?.address_1 || !s?.city || !s?.state || !s?.postcode) return;

    const orderNumber = String(order?.number ?? orderId);

    // Idempotency: if this order_number is already in Shippo, don't recreate.
    try {
      const existing = await fetch(
        `https://api.goshippo.com/orders/?order_number=${encodeURIComponent(orderNumber)}`,
        { headers: { Authorization: `ShippoToken ${SHIPPO_API_KEY}` } },
      );
      if (existing.ok) {
        const j = await existing.json();
        if (Array.isArray(j?.results) && j.results.length > 0) return;
      } else {
        await existing.text();
      }
    } catch { /* fall through to create */ }

    const lineItems = (Array.isArray(order?.line_items) ? order.line_items : []).map((li: any) => ({
      title: String(li?.name ?? "Item").slice(0, 255),
      quantity: Number(li?.quantity) || 1,
      total_price: String(Number(li?.total ?? 0).toFixed(2)),
      currency: String(order?.currency ?? "USD"),
      sku: String(li?.sku ?? "").slice(0, 100) || undefined,
      weight: "6",
      weight_unit: "oz",
    }));

    const body = {
      order_number: orderNumber,
      order_status: "PAID",
      to_address: {
        name: [s.first_name, s.last_name].filter(Boolean).join(" ")
          || `${order?.billing?.first_name ?? ""} ${order?.billing?.last_name ?? ""}`.trim()
          || "Customer",
        street1: String(s.address_1 ?? ""),
        street2: String(s.address_2 ?? "") || undefined,
        city: String(s.city ?? ""),
        state: String(s.state ?? "").toUpperCase(),
        zip: String(s.postcode ?? ""),
        country: String(s.country ?? "US") || "US",
        phone: String(order?.billing?.phone ?? "") || undefined,
        email: String(order?.billing?.email ?? "") || undefined,
      },
      line_items: lineItems,
      placed_at: new Date().toISOString(),
      shipping_method: String(
        (Array.isArray(order?.shipping_lines) && order.shipping_lines[0]?.method_title) || "",
      ) || undefined,
      shipping_cost: String(Number(order?.shipping_total ?? 0).toFixed(2)),
      shipping_cost_currency: String(order?.currency ?? "USD"),
      subtotal_price: String(
        (Number(order?.total ?? 0)
          - Number(order?.shipping_total ?? 0)
          - Number(order?.total_tax ?? 0)).toFixed(2),
      ),
      total_price: String(Number(order?.total ?? 0).toFixed(2)),
      total_tax: String(Number(order?.total_tax ?? 0).toFixed(2)),
      currency: String(order?.currency ?? "USD"),
      weight: "1",
      weight_unit: "lb",
    };

    const res = await fetch("https://api.goshippo.com/orders/", {
      method: "POST",
      headers: {
        Authorization: `ShippoToken ${SHIPPO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      console.error(`[process-woo-finalization] shippo order push failed ${res.status}: ${text.slice(0, 400)}`);
      return;
    }
    console.log(`[process-woo-finalization] shippo order created for ${orderNumber}`);
  } catch (e) {
    console.error("[process-woo-finalization] shippo push threw", e);
  }
}

function paymentFailureReason(intent: any) {
  return intent?.last_payment_error?.message
    ?? intent?.cancellation_reason
    ?? `Payment status: ${intent?.status ?? "unknown"}`;
}

async function sendPaymentFailedEmail(orderId: number, piId: string, reason: string) {
  try {
    const order = await fetchWooOrder(orderId);
    const email: string | undefined = order?.billing?.email ?? undefined;
    if (!email) return;
    const total = Number(order?.total ?? 0);
    const orderNumber = String(order?.number ?? orderId);
    const firstName = String(order?.billing?.first_name ?? "").trim() || undefined;
    const idKey = `order-failed-${orderId}-${piId}`;
    const client = sb();
    await client.functions.invoke("send-transactional-email", {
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
      await client.functions.invoke("send-transactional-email", {
        body: {
          templateName: "payment-failed-owner",
          recipientEmail: owner,
          idempotencyKey: `owner-${idKey}`,
          templateData: {
            orderNumber, amount: total, reason,
            customerEmail: email, paymentIntentId: piId,
          },
        },
      });
    }
  } catch (e) {
    console.error("[process-woo-finalization] failed-email send threw", e);
  }
}

// Sends order-confirmation to the customer and new-order-owner to OWNER_EMAIL
// when Stripe finalizes an order. Mirrors the payload built by woo-webhook so
// the shared idempotency keys guarantee exactly one send per order across
// both code paths.
async function sendOrderPlacedEmails(orderId: number) {
  try {
    const order = await fetchWooOrder(orderId);
    if (!order) return;
    const email: string | undefined = order?.billing?.email ?? undefined;
    if (!email) return;
    const orderNumber = String(order?.number ?? orderId);
    const firstName = String(order?.billing?.first_name ?? "").trim() || undefined;
    const fullName = [order?.billing?.first_name, order?.billing?.last_name]
      .filter(Boolean).join(" ") || undefined;

    const getMeta = (k: string) =>
      Array.isArray(order?.meta_data)
        ? (order.meta_data.find((m: any) => m?.key === k)?.value ?? null)
        : null;

    const items = (Array.isArray(order?.line_items) ? order.line_items : []).map((li: any) => {
      const qty = Number(li?.quantity) || 0;
      const lineTotal = Number(li?.total) || 0;
      const unit = qty > 0 ? lineTotal / qty : Number(li?.price) || 0;
      const variantSummary = Array.isArray(li?.meta_data)
        ? li.meta_data
            .filter((m: any) =>
              m?.key &&
              !String(m.key).startsWith("_") &&
              m?.display_value != null &&
              String(m.display_value).length < 120)
            .map((m: any) => `${m.display_key ?? m.key}: ${m.display_value}`)
            .join(" · ")
        : undefined;
      return {
        name: String(li?.name ?? "Item"),
        quantity: qty,
        price: unit,
        variantSummary: variantSummary || undefined,
      };
    });

    const sRaw = order?.shipping ?? {};
    const s = (sRaw?.address_1 ? sRaw : order?.billing) ?? {};
    const shippingAddress = [
      [s.address_1, s.address_2].filter(Boolean).join(" "),
      [s.city, s.state, s.postcode].filter(Boolean).join(", "),
      s.country,
    ].filter((l) => l && String(l).trim().length > 0).join(" · ") || undefined;
    const shippingMethod = Array.isArray(order?.shipping_lines) && order.shipping_lines.length > 0
      ? String(order.shipping_lines[0]?.method_title ?? "") || undefined
      : undefined;

    const fulfillment = getMeta("pp_fulfillment");
    const pickupDate = getMeta("pp_pickup_date");
    const pickupTime = getMeta("pp_pickup_time");
    const deliveryDate = getMeta("pp_delivery_date");
    const deliveryTime = getMeta("pp_delivery_time");

    const total = Number(order?.total ?? 0);
    const subtotal = Number(order?.total ?? 0) - Number(order?.total_tax ?? 0)
      - Number(order?.shipping_total ?? 0) + Number(order?.discount_total ?? 0);

    const commonOrder = {
      orderNumber,
      fulfillment: fulfillment ? String(fulfillment) : undefined,
      items,
      subtotal,
      discount: Number(order?.discount_total ?? 0),
      shipping: Number(order?.shipping_total ?? 0),
      tax: Number(order?.total_tax ?? 0),
      total,
      pickupDate: pickupDate ? String(pickupDate) : undefined,
      pickupTime: pickupTime ? String(pickupTime) : undefined,
      deliveryDate: deliveryDate ? String(deliveryDate) : undefined,
      deliveryTime: deliveryTime ? String(deliveryTime) : undefined,
      shippingAddress,
      shippingMethod,
    };

    const client = sb();
    await client.functions.invoke("send-transactional-email", {
      body: {
        templateName: "order-confirmation",
        recipientEmail: email,
        idempotencyKey: `order-confirmation-${orderId}`,
        templateData: { ...commonOrder, customerName: firstName },
      },
    });

    const owner = Deno.env.get("OWNER_EMAIL");
    if (owner) {
      await client.functions.invoke("send-transactional-email", {
        body: {
          templateName: "new-order-owner",
          recipientEmail: owner,
          idempotencyKey: `new-order-owner-${orderId}`,
          templateData: {
            ...commonOrder,
            customerName: fullName,
            customerEmail: email,
            customerPhone: order?.billing?.phone ?? undefined,
            notes: order?.customer_note || undefined,
          },
        },
      });
    }
  } catch (e) {
    console.error("[process-woo-finalization] order-placed email send threw", e);
  }
}

async function processJob(job: any) {
  const orderId = Number(job.order_id);
  const piId = String(job.payment_intent_id);
  const env = job.environment as StripeEnv;

  const stripe = createStripeClient(env);
  const intent = await stripe.paymentIntents.retrieve(piId);

  const metaOrderId = String(intent.metadata?.woo_order_id ?? "");
  if (metaOrderId && Number(metaOrderId) !== orderId) {
    throw new Error(`PaymentIntent ${piId} does not match order ${orderId}`);
  }

  if (intent.status === "succeeded") {
    const capturedCents = Number(intent.amount_received ?? 0);
    const wooOrder = await fetchWooOrder(orderId);
    const wooTotal = Number(wooOrder?.total);
    const wooTotalCents = Number.isFinite(wooTotal) && wooTotal > 0
      ? Math.round(wooTotal * 100) : null;

    if (wooTotalCents != null && capturedCents + 1 < wooTotalCents) {
      await updateWooOrder(orderId, {
        status: "on-hold",
        set_paid: false,
        meta_data: [
          { key: "_pp_stripe_payment_ref", value: piId },
          { key: "_pp_payment_amount_mismatch",
            value: `captured=${capturedCents} expected=${wooTotalCents}` },
        ],
      });
      return "amount_mismatch";
    }

    await updateWooOrder(orderId, {
      status: "processing",
      set_paid: true,
      transaction_id: piId,
      meta_data: [{ key: "_pp_stripe_payment_ref", value: piId }],
    });
    sendOrderPlacedEmails(orderId).catch(() => {});
    pushShippoOrder(orderId).catch(() => {});
    return "paid";
  }

  const shouldFail = intent.status === "requires_payment_method"
    || intent.status === "canceled"
    || Boolean(intent.last_payment_error);

  if (shouldFail) {
    const reason = paymentFailureReason(intent);
    await updateWooOrder(orderId, {
      status: "failed",
      set_paid: false,
      meta_data: [
        { key: "_pp_stripe_payment_ref", value: piId },
        { key: "_pp_payment_failure_reason", value: reason },
      ],
    });
    sendPaymentFailedEmail(orderId, piId, reason).catch(() => {});
    return "failed";
  }

  // Intermediate state (requires_action / processing / requires_capture).
  // Leave the queue row; retry later. The Stripe webhook will also
  // eventually reconcile.
  throw new Error(`intent_not_final:${intent.status}`);
}

async function drainQueue() {
  const client = sb();
  const now = new Date().toISOString();
  const lockCutoff = new Date(Date.now() - LOCK_TTL_MS).toISOString();

  // Claim a batch: pending OR stuck-processing rows whose next_attempt_at has passed.
  const { data: candidates, error: fetchErr } = await client
    .from("woo_finalization_queue")
    .select("id, order_id, payment_intent_id, environment, attempts")
    .or(`status.eq.pending,and(status.eq.processing,locked_at.lt.${lockCutoff})`)
    .lte("next_attempt_at", now)
    .order("next_attempt_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (fetchErr) throw new Error(`queue fetch failed: ${fetchErr.message}`);
  if (!candidates || candidates.length === 0) return { processed: 0 };

  const results: Array<{ id: string; outcome: string }> = [];

  for (const row of candidates) {
    // Atomic claim: only take it if still pending OR processing lock expired.
    const { data: claim } = await client
      .from("woo_finalization_queue")
      .update({ status: "processing", locked_at: new Date().toISOString() })
      .eq("id", row.id)
      .or(`status.eq.pending,and(status.eq.processing,locked_at.lt.${lockCutoff})`)
      .select("id")
      .maybeSingle();
    if (!claim) { results.push({ id: row.id, outcome: "skipped" }); continue; }

    const attempts = (row.attempts ?? 0) + 1;
    try {
      const outcome = await processJob(row);
      await client.from("woo_finalization_queue").update({
        status: "completed",
        attempts,
        completed_at: new Date().toISOString(),
        last_error: null,
        locked_at: null,
      }).eq("id", row.id);
      results.push({ id: row.id, outcome });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const giveUp = attempts >= MAX_ATTEMPTS && !msg.startsWith("intent_not_final:");
      // Exponential backoff: 15s, 30s, 60s, 120s, 240s, 480s (max 8min)
      const delayMs = Math.min(15_000 * 2 ** (attempts - 1), 480_000);
      await client.from("woo_finalization_queue").update({
        status: giveUp ? "failed" : "pending",
        attempts,
        last_error: msg.slice(0, 500),
        next_attempt_at: new Date(Date.now() + delayMs).toISOString(),
        locked_at: null,
      }).eq("id", row.id);
      results.push({ id: row.id, outcome: giveUp ? "failed" : "retry" });
      console.error(`[process-woo-finalization] job ${row.id} attempt ${attempts} error: ${msg}`);
    }
  }

  return { processed: results.length, results };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const out = await drainQueue();
    return json({ ok: true, ...out });
  } catch (e) {
    console.error("[process-woo-finalization]", e);
    return json({ ok: false, error: e instanceof Error ? e.message : String(e) }, 500);
  }
});