import { requireAdmin } from "../_shared/adminAuth.ts";
import { wooJson } from "../_shared/woo.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const REQUIRED_TOPICS = [
  "product.created",
  "product.updated",
  "product.deleted",
  "product.restored",
  "order.created",
  "order.updated",
  "order.deleted",
  "order.restored",
] as const;

const OPTIONAL_TOPICS = [
  "product_category.created",
  "product_category.updated",
  "product_category.deleted",
  "product_variation.created",
  "product_variation.updated",
  "product_variation.deleted",
  "category.created",
  "category.updated",
  "category.deleted",
  "variant.created",
  "variant.updated",
  "variant.deleted",
  "order_shipment.created",
  "order_shipment.updated",
  "order_shipment.deleted",
] as const;

type WooWebhook = {
  id: number;
  name: string;
  status: string;
  topic: string;
  delivery_url: string;
  date_modified_gmt?: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST" && req.method !== "GET") {
    return json(405, { error: "Method not allowed" });
  }

  const gate = await requireAdmin(req, corsHeaders);
  if (gate instanceof Response) return gate;

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const projectRef = new URL(supabaseUrl).host.split(".")[0];
  const expectedUrl = `https://${projectRef}.supabase.co/functions/v1/woo-webhook`;

  let webhooks: WooWebhook[] = [];
  try {
    webhooks = await wooJson<WooWebhook[]>("/webhooks?per_page=100");
  } catch (e) {
    return json(502, {
      ok: false,
      error: `Failed to list Woo webhooks: ${(e as Error).message}`,
      expected_delivery_url: expectedUrl,
    });
  }

  const ours = webhooks.filter((w) => w.delivery_url === expectedUrl);

  const byTopic = new Map<string, WooWebhook[]>();
  for (const w of ours) {
    const list = byTopic.get(w.topic) ?? [];
    list.push(w);
    byTopic.set(w.topic, list);
  }

  const summarize = (topic: string) => {
    const hooks = byTopic.get(topic) ?? [];
    const active = hooks.filter((h) => h.status === "active");
    return {
      topic,
      configured: hooks.length > 0,
      active_count: active.length,
      inactive_count: hooks.length - active.length,
      duplicate: active.length > 1,
      ids: hooks.map((h) => h.id),
    };
  };

  const required = REQUIRED_TOPICS.map(summarize);
  const optional = OPTIONAL_TOPICS.map(summarize);

  const missing = required.filter((r) => r.active_count === 0).map((r) => r.topic);
  const inactive = required.filter((r) => r.configured && r.active_count === 0).map((r) => r.topic);
  const duplicates = required.filter((r) => r.duplicate).map((r) => r.topic);

  return json(200, {
    ok: missing.length === 0 && duplicates.length === 0,
    expected_delivery_url: expectedUrl,
    total_store_webhooks: webhooks.length,
    total_ours: ours.length,
    required,
    optional,
    missing,
    inactive,
    duplicates,
    other_endpoints: Array.from(
      new Set(webhooks.filter((w) => w.delivery_url !== expectedUrl).map((w) => w.delivery_url)),
    ),
  });
});
