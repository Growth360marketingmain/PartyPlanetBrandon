import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-wc-webhook-signature, x-wc-webhook-topic, x-wc-webhook-event, x-wc-webhook-resource, x-wc-webhook-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function verifySignature(secret: string, body: string, signature: string | null) {
  if (!signature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const expected = btoa(String.fromCharCode(...new Uint8Array(sigBytes)));
  return expected === signature;
}

function getStoreOrigin(raw: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

function authHeader() {
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  return "Basic " + btoa(`${ck}:${cs}`);
}

function mapProduct(p: any) {
  const cats = Array.isArray(p.categories) ? p.categories : [];
  const img = Array.isArray(p.images) ? p.images[0] : null;
  const num = (v: unknown) => {
    const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
    return Number.isFinite(n) ? n : null;
  };
  return {
    woo_id: p.id,
    name: p.name,
    slug: p.slug,
    product_type: p.type ?? "simple",
    status: p.status ?? "publish",
    catalog_visibility: p.catalog_visibility ?? "visible",
    stock_status: p.stock_status ?? "instock",
    price: num(p.price),
    regular_price: num(p.regular_price),
    sale_price: num(p.sale_price),
    on_sale: !!p.on_sale,
    featured: !!p.featured,
    short_description: p.short_description ?? null,
    main_image_url: img?.src ?? null,
    main_image_alt: img?.alt ?? null,
    category_ids: cats.map((c: any) => c.id),
    category_slugs: cats.map((c: any) => c.slug),
    category_names: cats.map((c: any) => c.name),
    category_paths: cats.map((c: any) => c.slug),
    primary_category_id: cats[0]?.id ?? null,
    primary_category_slug: cats[0]?.slug ?? null,
    total_sales: p.total_sales ?? 0,
    date_created: p.date_created_gmt ? `${p.date_created_gmt}Z` : null,
    date_modified: p.date_modified_gmt ? `${p.date_modified_gmt}Z` : null,
    full_payload: p,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const bodyText = await req.text();
  const secret = Deno.env.get("WOO_WEBHOOK_SECRET");
  if (secret) {
    const sig = req.headers.get("x-wc-webhook-signature");
    const ok = await verifySignature(secret, bodyText, sig);
    if (!ok) {
      console.warn("[woo-webhook] invalid signature");
      return json(401, { error: "Invalid signature" });
    }
  }

  const topic = req.headers.get("x-wc-webhook-topic") || "";
  let payload: any = {};
  try { payload = JSON.parse(bodyText); } catch { /* ignore */ }

  console.log(`[woo-webhook] topic=${topic} id=${payload?.id}`);

  const startedAt = Date.now();
  const { data: runRow } = await supabase
    .from("sync_runs")
    .insert({ kind: "webhook", status: "running" })
    .select("id")
    .single();

  try {
    if (topic.startsWith("product.")) {
      if (topic === "product.deleted" || payload?.deleted) {
        await supabase.from("products").delete().eq("woo_id", payload.id);
      } else if (payload?.id) {
        // Re-fetch full product to get fresh server-side data
        const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
        if (origin) {
          const res = await fetch(`${origin}/wp-json/wc/v3/products/${payload.id}`, {
            headers: { Authorization: authHeader(), Accept: "application/json" },
          });
          if (res.ok) {
            const fresh = await res.json();
            await supabase.from("products").upsert(mapProduct(fresh), { onConflict: "woo_id" });
          } else {
            await supabase.from("products").upsert(mapProduct(payload), { onConflict: "woo_id" });
          }
        }
      }
      await supabase.rpc("recompute_category_counts");
    } else if (topic.startsWith("product_category.")) {
      // Trigger a category-only refresh by calling sync; simpler: refetch all categories
      const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
      if (origin) {
        const res = await fetch(`${origin}/wp-json/wc/v3/products/categories?per_page=100`, {
          headers: { Authorization: authHeader(), Accept: "application/json" },
        });
        if (res.ok) {
          const cats = await res.json();
          // simple flat upsert (ancestors will be wrong until next full sync)
          const rows = cats.map((c: any) => ({
            id: c.id, name: c.name, slug: c.slug,
            parent_id: c.parent || null, description: c.description ?? null,
            image_url: c.image?.src ?? null, menu_order: c.menu_order ?? 0,
          }));
          await supabase.from("woo_categories").upsert(rows, { onConflict: "id" });
        }
      }
    }

    if (runRow?.id) {
      await supabase.from("sync_runs").update({
        status: "success",
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
      }).eq("id", runRow.id);
    }
    return json(200, { ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[woo-webhook] error:", message);
    if (runRow?.id) {
      await supabase.from("sync_runs").update({
        status: "error", error_message: message,
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
      }).eq("id", runRow.id);
    }
    return json(500, { error: message });
  }
});