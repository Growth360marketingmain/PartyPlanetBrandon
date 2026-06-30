import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { wooJson } from "../_shared/woo.ts";

// Creates a Stripe PaymentIntent for an existing Woo pending order.
// Returns the client_secret so the frontend can mount <PaymentElement /> inline.
// The payments-webhook handles payment_intent.succeeded and marks the Woo order paid.

type Body = {
  orderId: number;
  environment: StripeEnv;
  customerEmail?: string;
};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function dollarsToCents(v: unknown): number {
  const n = typeof v === "string" ? parseFloat(v) : Number(v ?? 0);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = (await req.json()) as Body;
    if (!body?.orderId) return json({ error: "orderId required" }, 400);
    if (body.environment !== "sandbox" && body.environment !== "live") {
      return json({ error: "Invalid environment" }, 400);
    }

    const order = await wooJson<any>(`/orders/${body.orderId}`);
    if (order.status === "completed" || order.status === "processing") {
      return json({ error: "Order already paid" }, 409);
    }

    const currency = String(order.currency ?? "USD").toLowerCase();
    const orderNumber = String(order.number ?? order.id);
    const amount = dollarsToCents(order.total);
    if (amount < 50) return json({ error: "Order total too low for payment" }, 400);

    const stripe = createStripeClient(body.environment);
    const customerEmail = body.customerEmail || order.billing?.email || undefined;

    const intent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
      description: `Party Planet order #${orderNumber}`,
      ...(customerEmail && { receipt_email: customerEmail }),
      metadata: {
        woo_order_id: String(order.id),
        order_number: orderNumber,
      },
    });

    return json({
      clientSecret: intent.client_secret,
      paymentIntentId: intent.id,
      amount,
      currency,
    });
  } catch (e) {
    console.error("[create-payment-intent]", e);
    return json({ error: e instanceof Error ? e.message : "Could not start payment" }, 500);
  }
});