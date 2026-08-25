import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { sendAppEmail } from "../_shared/transactional-email-templates/send-and-log.ts";

// Temporary diagnostic: verifies the shared email helper can deliver an owner
// notification end-to-end. Gated by WOO_SYNC_SECRET.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token !== Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const owner = Deno.env.get("OWNER_EMAIL") ?? "";
  const result = await sendAppEmail("new-order-owner", owner, {
    idempotencyKey: `selftest-${Date.now()}`,
    templateData: {
      orderNumber: "SELFTEST",
      customerName: "Self Test",
      customerEmail: "selftest@example.com",
      fulfillment: "pickup",
      items: [{ name: "Diagnostic item", quantity: 1, price: 1 }],
      subtotal: 1,
      shipping: 0,
      tax: 0,
      total: 1,
    },
  });
  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
