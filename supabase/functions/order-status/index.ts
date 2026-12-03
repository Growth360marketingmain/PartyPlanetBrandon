import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

// Public guest order lookup: requires BOTH order number and the email used at
// checkout. Returns only order status, fulfillment method, total and dates —
// never address, phone, payment, line items or shipment tracking (tracking is
// emailed to the customer) — and a generic 404 on any mismatch.
const Body = z.object({
  order: z.string().trim().regex(/^#?\d{1,12}$/),
  email: z.string().trim().email().max(255),
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: "Enter your order number and email." }, 400);

  const orderNum = parsed.data.order.replace("#", "");
  const email = parsed.data.email.toLowerCase();
  const service = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await service
    .from("orders")
    .select("woo_order_id, order_number, status, payment_status, fulfillment, email, total, currency, date_paid, date_completed, created_at")
    .ilike("email", email.replace(/[\\%_]/g, (c) => `\\${c}`))
    .or(`woo_order_id.eq.${Number(orderNum)},order_number.eq."${orderNum}"`)
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("order-status lookup failed", error.message);
    return json({ error: "Lookup is temporarily unavailable. Please try again." }, 503);
  }
  if (!data || (data.email ?? "").toLowerCase() !== email) {
    return json({ error: "We couldn't find an order with that number and email." }, 404);
  }
  const { email: _e, ...safe } = data;
  return json({ order: safe });
});
