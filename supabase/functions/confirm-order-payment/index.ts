import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { verifyValue } from "../_shared/signedTokens.ts";

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Body = {
  orderId: number | string;
  paymentIntentId?: string;
  checkoutSessionId?: string;
  environment: StripeEnv;
  retryAfterSeconds?: number;
  orderToken?: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = (await req.json()) as Body;
    const orderId = Number(body?.orderId);
    let piId = String(body?.paymentIntentId ?? "");
    const sessionId = String(body?.checkoutSessionId ?? "");
    const env = body?.environment;
    const retryAfterSeconds = Math.max(0, Math.min(300, Number(body?.retryAfterSeconds ?? 0) || 0));

    if (!Number.isFinite(orderId) || orderId <= 0) return json({ error: "Invalid orderId" }, 400);
    if (env !== "sandbox" && env !== "live") return json({ error: "Invalid environment" }, 400);
    // Only the browser that placed this order holds its access token; without
    // it nothing is looked up, so payment status can't be probed by others.
    if (!(await verifyValue("order-access", String(orderId), body?.orderToken))) {
      return json({ error: "Not allowed" }, 403);
    }
    if (sessionId && !/^cs_[A-Za-z0-9_]{10,250}$/.test(sessionId)) return json({ error: "Invalid session" }, 400);
    if (!piId && sessionId.startsWith("cs_")) {
      const stripe = createStripeClient(env);
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const sessionOrderId = String(session.metadata?.woo_order_id ?? "");
      if (Number(sessionOrderId) !== orderId) {
        return json({ error: "Session does not match order" }, 400);
      }
      piId = typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? "";
      if (session.payment_status && session.payment_status !== "paid") {
        return json({ ok: true, queued: false, paymentStatus: session.payment_status });
      }
    }
    if (!/^pi_[A-Za-z0-9]{6,64}$/.test(piId)) return json({ error: "Invalid paymentIntentId" }, 400);
    // The payment must belong to this order before anything is queued.
    if (!sessionId.startsWith("cs_")) {
      try {
        const pi = await createStripeClient(env).paymentIntents.retrieve(piId);
        if (String(pi.metadata?.woo_order_id ?? "") !== String(orderId)) {
          return json({ error: "Payment does not match order" }, 400);
        }
      } catch {
        return json({ error: "Payment not found" }, 400);
      }
    }

    // Fast path: enqueue and return. All Woo work happens in
    // process-woo-finalization (background worker + cron safety net).
    // This keeps the customer's checkout redirect near-instant even when
    // WooCommerce's REST API is slow (5-20s under load).
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error: upsertErr } = await supabase
      .from("woo_finalization_queue")
      .upsert(
        {
          order_id: orderId,
          payment_intent_id: piId,
          environment: env,
          status: "pending",
          next_attempt_at: new Date(Date.now() + retryAfterSeconds * 1000).toISOString(),
        },
        { onConflict: "order_id,payment_intent_id", ignoreDuplicates: true },
      );

    if (upsertErr) {
      console.error("[confirm-order-payment] enqueue failed", upsertErr);
      return json({ error: "Enqueue failed" }, 500);
    }

    // Fire-and-forget: kick the worker so most orders finalize within a
    // couple seconds of the customer's redirect. Do NOT await — cron is
    // the safety net.
    supabase.functions.invoke("process-woo-finalization", { body: {} })
      .catch((e) => console.error("[confirm-order-payment] worker kick failed", e));

    return json({ ok: true, queued: true, paymentStatus: sessionId.startsWith("cs_") ? "paid" : "unknown" });
  } catch (e) {
    console.error("[confirm-order-payment]", e);
    return json({ error: "Confirm failed" }, 500);
  }
});