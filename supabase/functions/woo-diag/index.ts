// Diagnostic: probes the WordPress REST endpoint both directly and via the
// Lovable connector gateway, so we can see exactly why product sync is
// returning HTML instead of JSON.
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function getStoreOrigin(raw: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

async function probe(label: string, url: string, headers: Record<string, string>) {
  try {
    const res = await fetch(url, { headers, redirect: "manual" });
    const body = await res.text();
    return {
      label,
      url,
      status: res.status,
      contentType: res.headers.get("content-type"),
      location: res.headers.get("location"),
      bodyPreview: body.slice(0, 400),
      bodyLength: body.length,
    };
  } catch (e) {
    return { label, url, error: (e as Error).message };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireAdmin(req, corsHeaders);
  if (auth instanceof Response) return auth;

  const storeUrl = Deno.env.get("WOO_STORE_URL") ?? "";
  const origin = getStoreOrigin(storeUrl);
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  const lovableKey = Deno.env.get("LOVABLE_API_KEY") ?? "";
  const wooConnKey = Deno.env.get("WOOCOMMERCE_API_KEY") ?? "";

  const results: unknown[] = [];

  // 1) Direct REST call using consumer key (what woo-webhook currently does)
  if (origin && ck && cs) {
    const basic = "Basic " + btoa(`${ck}:${cs}`);
    results.push(await probe(
      "direct-wp-rest",
      `${origin}/wp-json/wc/v3/products?per_page=1`,
      { Authorization: basic, Accept: "application/json" },
    ));
  } else {
    results.push({
      label: "direct-wp-rest",
      skipped: true,
      hasStoreUrl: Boolean(origin),
      hasConsumerKey: Boolean(ck),
      hasConsumerSecret: Boolean(cs),
    });
  }

  // 2) Same call through the Lovable Woo connector gateway (control)
  if (lovableKey && wooConnKey) {
    results.push(await probe(
      "connector-gateway",
      "https://connector-gateway.lovable.dev/woocommerce/products?per_page=1",
      {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": wooConnKey,
        Accept: "application/json",
      },
    ));
  } else {
    results.push({
      label: "connector-gateway",
      skipped: true,
      hasLovableApiKey: Boolean(lovableKey),
      hasWooConnectorKey: Boolean(wooConnKey),
    });
  }

  return json(200, {
    storeUrl,
    resolvedOrigin: origin,
    results,
  });
});