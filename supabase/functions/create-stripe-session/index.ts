import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { wooJson } from "../_shared/woo.ts";

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Body = {
  orderId: number;
  returnUrl: string;
  environment: StripeEnv;
  customerEmail?: string;
};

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
    if (!body.returnUrl || !/^https?:\/\//.test(body.returnUrl)) {
      return json({ error: "Invalid returnUrl" }, 400);
    }

    // Pull the live Woo order so totals match exactly (tax, discount, shipping included).
    const order = await wooJson<any>(`/orders/${body.orderId}`);
    if (order.status === "completed" || order.status === "processing") {
      return json({ error: "Order already paid" }, 409);
    }

    const currency = (order.currency ?? "USD").toLowerCase();
    const stripe = createStripeClient(body.environment);

    const lineItems: any[] = (order.line_items ?? []).map((li: any) => {
      const unitTax = li.quantity > 0 ? Number(li.total_tax ?? 0) / li.quantity : 0;
      const unitNet = li.quantity > 0 ? Number(li.total ?? 0) / li.quantity : 0;
      const unitAmount = Math.max(0, dollarsToCents(unitNet + unitTax));
      return {
        price_data: {
          currency,
          product_data: {
            name: String(li.name ?? "Item").slice(0, 250),
            ...(li.sku ? { metadata: { sku: String(li.sku) } } : {}),
          },
          unit_amount: unitAmount,
        },
        quantity: Math.max(1, Number(li.quantity ?? 1)),
      };
    });

    const shippingCents = dollarsToCents(order.shipping_total) + dollarsToCents(order.shipping_tax);
    if (shippingCents > 0) {
      const shippingLabel = order.shipping_lines?.[0]?.method_title ?? "Shipping";
      lineItems.push({
        price_data: {
          currency,
          product_data: { name: shippingLabel },
          unit_amount: shippingCents,
        },
        quantity: 1,
      });
    }

    if (lineItems.length === 0) return json({ error: "No items to charge" }, 400);

    const customerEmail = body.customerEmail || order.billing?.email || undefined;
    const orderNumber = String(order.number ?? order.id);

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: `${body.returnUrl}${body.returnUrl.includes("?") ? "&" : "?"}session_id={CHECKOUT_SESSION_ID}`,
      ...(customerEmail && { customer_email: customerEmail }),
      payment_intent_data: {
        description: `Party Planet order #${orderNumber}`,
        metadata: { woo_order_id: String(order.id), order_number: orderNumber },
      },
      metadata: { woo_order_id: String(order.id), order_number: orderNumber },
    });

    return json({ clientSecret: session.client_secret, orderId: order.id });
  } catch (e) {
    console.error("[create-stripe-session]", e);
    return json({ error: e instanceof Error ? e.message : "Could not create session" }, 500);
  }
});