// Sends a signed synthetic WooCommerce webhook to our own woo-webhook function
// so admins can verify the shared secret + signature verification pipeline
// without touching the live Woo store.
import { createClient } from "npm:@supabase/supabase-js@2";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function signHmacSha256Base64(secret: string, message: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  // Admin-only: this diagnostic can trigger writes to sync_runs and a resync
  // of a live product, so it must never be reachable with the public anon key.
  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Prefer the secret saved via /admin/webhook-secret; fall back to env.
  let secret = Deno.env.get("WOO_WEBHOOK_SECRET")?.trim() ?? "";
  try {
    const { data } = await supabase
      .from("app_secrets")
      .select("value")
      .eq("key", "WOO_WEBHOOK_SECRET")
      .maybeSingle();
    if (data?.value) secret = String(data.value).trim();
  } catch { /* ignore */ }

  if (!secret) {
    return json(400, {
      ok: false,
      error: "WOO_WEBHOOK_SECRET is not configured. Save it on /admin/webhook-secret first.",
    });
  }

  // Use a real product id so the handler exercises the full refetch path.
  const { data: sample } = await supabase
    .from("products")
    .select("woo_id, name")
    .eq("status", "publish")
    .order("date_modified", { ascending: false })
    .limit(1)
    .maybeSingle();
  const wooId = Number(sample?.woo_id ?? 1);

  const payload = { id: wooId, __test: true, source: "woo-webhook-test" };
  const bodyText = JSON.stringify(payload);
  const signature = await signHmacSha256Base64(secret, bodyText);

  const projectRef = new URL(Deno.env.get("SUPABASE_URL")!).host.split(".")[0];
  const url = `https://${projectRef}.supabase.co/functions/v1/woo-webhook`;

  const t0 = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-wc-webhook-signature": signature,
      "x-wc-webhook-topic": "product.updated",
      "x-wc-webhook-event": "updated",
      "x-wc-webhook-resource": "product",
      "x-wc-webhook-id": "test",
    },
    body: bodyText,
  });
  const respBody = await res.text().catch(() => "");
  const ms = Date.now() - t0;

  return json(200, {
    ok: res.ok,
    status: res.status,
    duration_ms: ms,
    tested_woo_id: wooId,
    tested_product_name: sample?.name ?? null,
    response_preview: respBody.slice(0, 500),
  });
});
