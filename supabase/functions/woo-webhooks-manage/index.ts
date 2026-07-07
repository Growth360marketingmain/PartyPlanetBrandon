// Registers / lists / repairs the WooCommerce webhooks that keep our
// product, variation, image and category tables live. When these webhooks
// are installed, the PDP receives updates within seconds via the existing
// realtime bridge (products / product_variations / woo_categories → the
// `storefront:invalidate` client event) — no polling required.
import { createClient } from "npm:@supabase/supabase-js@2";
import { wooFetch, wooJson } from "../_shared/woo.ts";
import { requireAdmin } from "../_shared/adminAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Topics we care about for live PDP updates.
const REQUIRED_TOPICS = [
  "product.created",
  "product.updated",
  "product.deleted",
  "product.restored",
  "product_variation.created",
  "product_variation.updated",
  "product_variation.deleted",
  "product_category.created",
  "product_category.updated",
  "product_category.deleted",
  "order.created",
  "order.updated",
  "order.deleted",
  "order.restored",
] as const;

type WooWebhook = {
  id: number;
  name: string;
  topic: string;
  status: string;
  delivery_url: string;
  secret?: string;
};

async function loadSecret(supabase: any): Promise<string> {
  let secret = Deno.env.get("WOO_WEBHOOK_SECRET")?.trim() ?? "";
  try {
    const { data } = await supabase
      .from("app_secrets")
      .select("value")
      .eq("key", "WOO_WEBHOOK_SECRET")
      .maybeSingle();
    if (data?.value) secret = String(data.value).trim();
  } catch { /* ignore */ }
  return secret;
}

async function listAllWebhooks(): Promise<WooWebhook[]> {
  const all: WooWebhook[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await wooJson<WooWebhook[]>(
      `/webhooks?per_page=100&page=${page}&status=all`,
    ).catch((e) => {
      throw new Error(`list webhooks page=${page}: ${(e as Error).message}`);
    });
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

async function createWebhook(
  topic: string,
  deliveryUrl: string,
  secret: string,
): Promise<WooWebhook> {
  const res = await wooFetch(`/webhooks`, {
    method: "POST",
    body: JSON.stringify({
      name: `Lovable · ${topic}`,
      topic,
      delivery_url: deliveryUrl,
      secret,
      status: "active",
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`create ${topic}: ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text) as WooWebhook;
}

async function updateWebhook(
  id: number,
  patch: Record<string, unknown>,
): Promise<WooWebhook> {
  const res = await wooFetch(`/webhooks/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`update ${id}: ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text) as WooWebhook;
}

async function deleteWebhook(id: number): Promise<void> {
  const res = await wooFetch(`/webhooks/${id}?force=true`, { method: "DELETE" });
  const text = await res.text();
  if (!res.ok) throw new Error(`delete ${id}: ${res.status} ${text.slice(0, 300)}`);
}

function projectDeliveryUrl(): string {
  const projectRef = new URL(Deno.env.get("SUPABASE_URL")!).host.split(".")[0];
  return `https://${projectRef}.supabase.co/functions/v1/woo-webhook`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const adminCheck = await requireAdmin(req, corsHeaders);
  if (adminCheck instanceof Response) return adminCheck;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const url = new URL(req.url);
  const op = url.searchParams.get("op") ?? (req.method === "GET" ? "status" : "sync");
  const deliveryUrl = projectDeliveryUrl();

  try {
    if (op === "status") {
      const all = await listAllWebhooks();
      const mine = all.filter((w) => w.delivery_url === deliveryUrl);
      const byTopic = new Map<string, WooWebhook>();
      for (const w of mine) byTopic.set(w.topic, w);
      const missing = REQUIRED_TOPICS.filter((t) => !byTopic.has(t));
      const inactive = mine.filter((w) => w.status !== "active");
      return json(200, {
        ok: true,
        delivery_url: deliveryUrl,
        installed: mine.map((w) => ({ id: w.id, topic: w.topic, status: w.status })),
        missing,
        inactive_ids: inactive.map((w) => w.id),
        foreign_count: all.length - mine.length,
      });
    }

    if (op === "sync") {
      const secret = await loadSecret(supabase);
      if (!secret) {
        return json(400, {
          ok: false,
          error: "WOO_WEBHOOK_SECRET not set. Save it on /admin/webhook-secret first.",
        });
      }
      const all = await listAllWebhooks();
      const mine = all.filter((w) => w.delivery_url === deliveryUrl);
      const byTopic = new Map<string, WooWebhook>();
      for (const w of mine) byTopic.set(w.topic, w);

      const created: string[] = [];
      const reactivated: string[] = [];
      const errors: Array<{ topic: string; error: string }> = [];

      for (const topic of REQUIRED_TOPICS) {
        try {
          const existing = byTopic.get(topic);
          if (!existing) {
            await createWebhook(topic, deliveryUrl, secret);
            created.push(topic);
          } else if (existing.status !== "active") {
            await updateWebhook(existing.id, { status: "active", secret });
            reactivated.push(topic);
          } else {
            // Rotate secret so signatures line up with the current saved value.
            await updateWebhook(existing.id, { secret });
          }
        } catch (e) {
          errors.push({ topic, error: (e as Error).message });
        }
      }

      return json(200, {
        ok: errors.length === 0,
        delivery_url: deliveryUrl,
        created,
        reactivated,
        errors,
      });
    }

    if (op === "purge-foreign") {
      // Removes stale webhooks that point at earlier preview / staging URLs.
      // Only touches Lovable-managed webhooks (name starts with "Lovable · ").
      const all = await listAllWebhooks();
      const removed: number[] = [];
      const errors: Array<{ id: number; error: string }> = [];
      for (const w of all) {
        if (w.delivery_url === deliveryUrl) continue;
        if (!w.name?.startsWith("Lovable · ")) continue;
        try {
          await deleteWebhook(w.id);
          removed.push(w.id);
        } catch (e) {
          errors.push({ id: w.id, error: (e as Error).message });
        }
      }
      return json(200, { ok: errors.length === 0, removed, errors });
    }

    return json(400, { ok: false, error: `unknown op=${op}` });
  } catch (e) {
    return json(500, { ok: false, error: (e as Error).message });
  }
});