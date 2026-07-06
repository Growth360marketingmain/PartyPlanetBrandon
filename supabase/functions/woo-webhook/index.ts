import { createClient } from "npm:@supabase/supabase-js@2";
import { deriveBirthdayCategories } from "../_shared/birthdayCharacterKeywords.ts";
import { deriveMylarTierSlug, deriveShapeLeafSlugs } from "../_shared/mylarTierRules.ts";

function mergeDerived(name: string | null | undefined, categorySlugs: string[]): string[] {
  const set = new Set<string>(deriveBirthdayCategories(name));
  const tier = deriveMylarTierSlug({ name, categorySlugs });
  if (tier) set.add(tier);
  for (const leaf of deriveShapeLeafSlugs({ name, categorySlugs })) set.add(leaf);
  return Array.from(set);
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-wc-webhook-signature, x-wc-webhook-topic, x-wc-webhook-event, x-wc-webhook-resource, x-wc-webhook-id",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function verifySignature(secret: string, body: string, signature: string | null) {
  const cleanSecret = secret.trim();
  const cleanSignature = signature?.trim();
  if (!cleanSecret || !cleanSignature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(cleanSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const expected = btoa(String.fromCharCode(...new Uint8Array(sigBytes)));
  if (expected.length !== cleanSignature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ cleanSignature.charCodeAt(i);
  }
  return diff === 0;
}

async function getWebhookSecrets(supabase: any) {
  const secrets = new Set<string>();
  const envSecret = Deno.env.get("WOO_WEBHOOK_SECRET")?.trim();
  if (envSecret) secrets.add(envSecret);
  try {
    const { data: secretRow, error } = await supabase
      .from("app_secrets")
      .select("value")
      .eq("key", "WOO_WEBHOOK_SECRET")
      .maybeSingle();
    if (error) throw error;
    const savedSecret = secretRow?.value?.trim();
    if (savedSecret) secrets.add(savedSecret);
  } catch (e) {
    console.warn("[woo-webhook] app_secrets lookup failed", e);
  }
  return Array.from(secrets);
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

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
  return Number.isFinite(n) ? n : null;
};

async function fetchVariations(origin: string, productId: number): Promise<any[]> {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const url = `${origin}/wp-json/wc/v3/products/${productId}/variations?per_page=100&page=${page}`;
    const res = await fetch(url, { headers: { Authorization: authHeader(), Accept: "application/json" } });
    if (!res.ok) break;
    const batch = (await res.json()) as any[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function deriveFromVariations(variations: any[]) {
  const prices: number[] = [];
  const regulars: number[] = [];
  const sales: number[] = [];
  let anyInStock = false;
  let anyOnSale = false;
  for (const v of variations) {
    const p = Number(v.price);
    const r = Number(v.regular_price);
    const s = Number(v.sale_price);
    if (Number.isFinite(p) && p > 0) prices.push(p);
    if (Number.isFinite(r) && r > 0) regulars.push(r);
    if (Number.isFinite(s) && s > 0) sales.push(s);
    if (v.stock_status === "instock") anyInStock = true;
    if (v.on_sale) anyOnSale = true;
  }
  return {
    minPrice: prices.length ? Math.min(...prices) : null,
    minRegular: regulars.length ? Math.min(...regulars) : null,
    minSale: sales.length ? Math.min(...sales) : null,
    inStock: anyInStock,
    onSale: anyOnSale,
  };
}

function mapProduct(p: any, variations?: any[]) {
  const cats = Array.isArray(p.categories) ? p.categories : [];
  const img = Array.isArray(p.images) ? p.images[0] : null;
  let price = num(p.price);
  let regular_price = num(p.regular_price);
  let sale_price = num(p.sale_price);
  let on_sale = !!p.on_sale;
  let stock_status = p.stock_status ?? "instock";
  if (p.type === "variable" && variations && variations.length > 0) {
    const d = deriveFromVariations(variations);
    if (!price || price <= 0) price = d.minPrice;
    if (!regular_price || regular_price <= 0) regular_price = d.minRegular ?? d.minPrice;
    if ((!sale_price || sale_price <= 0) && d.minSale) sale_price = d.minSale;
    if (!p.on_sale) on_sale = d.onSale;
    if (p.stock_status !== "instock" && d.inStock) stock_status = "instock";
  }
  // Stock quantity: prefer parent's own value; else sum in-stock variations
  let stock_quantity: number | null =
    typeof p.stock_quantity === "number" ? p.stock_quantity : null;
  let manage_stock = !!p.manage_stock;
  if (p.type === "variable" && variations && variations.length > 0) {
    const sum = variations.reduce((acc, v) => {
      const q = typeof v.stock_quantity === "number" ? v.stock_quantity : null;
      return q != null && v.stock_status !== "outofstock" ? acc + Math.max(0, q) : acc;
    }, 0);
    const anyManaged = variations.some((v) => !!v.manage_stock);
    if (stock_quantity == null && anyManaged) stock_quantity = sum;
    if (anyManaged) manage_stock = true;
  }
  return {
    woo_id: p.id,
    name: p.name,
    slug: p.slug,
    product_type: p.type ?? "simple",
    status: p.status ?? "publish",
    catalog_visibility: p.catalog_visibility ?? "visible",
    stock_status,
    stock_quantity,
    manage_stock,
    backorders: p.backorders ?? null,
    price,
    regular_price,
    sale_price,
    on_sale,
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
    derived_category_slugs: mergeDerived(p.name, cats.map((c: any) => c.slug)),
  };
}

async function syncProductVariations(supabase: any, origin: string, wooProductId: number, productRowId: string | null) {
  const variations = await fetchVariations(origin, wooProductId);
  if (variations.length === 0) {
    // Wipe any stale rows for non-variable products
    await supabase.from("product_variations").delete().eq("woo_product_id", wooProductId);
    return { variations: [], synced: 0 };
  }
  const rows = variations.map((v: any, idx: number) => {
    const img = Array.isArray(v.image) ? v.image[0] : v.image;
    return {
      woo_variation_id: v.id,
      woo_product_id: wooProductId,
      product_id: productRowId,
      sku: v.sku ?? null,
      regular_price: num(v.regular_price),
      sale_price: num(v.sale_price),
      price: num(v.price),
      on_sale: !!v.on_sale,
      stock_status: v.stock_status ?? null,
      stock_quantity: typeof v.stock_quantity === "number" ? v.stock_quantity : null,
      manage_stock: !!v.manage_stock,
      attributes: Array.isArray(v.attributes) ? v.attributes : [],
      image_url: img?.src ?? null,
      image_alt: img?.alt ?? null,
      position: typeof v.menu_order === "number" ? v.menu_order : idx,
      status: v.status ?? "publish",
      date_modified: v.date_modified_gmt
        ? new Date(`${v.date_modified_gmt}Z`).toISOString()
        : (v.date_modified ? new Date(v.date_modified).toISOString() : null),
      full_payload: v,
    };
  });
  const currentIds = rows.map((r) => r.woo_variation_id);
  await supabase
    .from("product_variations")
    .delete()
    .eq("woo_product_id", wooProductId)
    .not("woo_variation_id", "in", `(${currentIds.join(",")})`);
  await supabase.from("product_variations").upsert(rows, { onConflict: "woo_variation_id" });
  return { variations, synced: rows.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method === "HEAD") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method === "GET") return json(200, { ok: true, function: "woo-webhook" });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const bodyText = await req.text();
  const topic = req.headers.get("x-wc-webhook-topic") || "";
  const secrets = await getWebhookSecrets(supabase);
  if (secrets.length > 0) {
    const sig = req.headers.get("x-wc-webhook-signature");
    const ok = (await Promise.all(secrets.map((secret) => verifySignature(secret, bodyText, sig)))).some(Boolean);
    if (!ok) {
      console.warn(`[woo-webhook] invalid signature topic=${topic || "unknown"} has_signature=${Boolean(sig)} body_length=${bodyText.length} configured_secrets=${secrets.length}`);
      return json(401, { error: "Invalid signature. The WooCommerce Secret field must exactly match the saved webhook secret." });
    }
  }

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
        await supabase.from("product_variations").delete().eq("woo_product_id", payload.id);
        await supabase.from("products").delete().eq("woo_id", payload.id);
      } else if (payload?.id) {
        // Re-fetch full product to get fresh server-side data
        const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
        if (origin) {
          const res = await fetch(`${origin}/wp-json/wc/v3/products/${payload.id}`, {
            headers: { Authorization: authHeader(), Accept: "application/json" },
          });
          const fresh = res.ok ? await res.json() : payload;
          let variations: any[] = [];
          let productRowId: string | null = null;
          if (fresh?.type === "variable") {
            const synced = await syncProductVariations(supabase, origin, fresh.id, null);
            variations = synced.variations;
          }
          await supabase
            .from("products")
            .upsert(mapProduct(fresh, variations), { onConflict: "woo_id" });
          // Backfill product_id FK on variation rows now that products row exists
          if (variations.length > 0) {
            const { data: prodRow } = await supabase
              .from("products").select("id").eq("woo_id", fresh.id).maybeSingle();
            if (prodRow?.id) {
              await supabase.from("product_variations")
                .update({ product_id: prodRow.id })
                .eq("woo_product_id", fresh.id);
            }
          }
        }
      }
      // Recomputing category counts is slow and not needed to acknowledge
      // the webhook. Run it in the background so we return well within the
      // edge function timeout (previously caused 502s on products with many
      // variations).
      // @ts-ignore - EdgeRuntime is provided by Supabase edge runtime.
      if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) {
        // @ts-ignore
        EdgeRuntime.waitUntil(
          supabase.rpc("recompute_category_counts").then(
            () => {},
            (e: unknown) => console.error("[woo-webhook] recompute failed:", e),
          ),
        );
      } else {
        supabase.rpc("recompute_category_counts").then(
          () => {},
          (e: unknown) => console.error("[woo-webhook] recompute failed:", e),
        );
      }
    } else if (topic.startsWith("product_variation.")) {
      // Variation-level event — refresh just that parent product's variations.
      const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
      const parentId = payload?.parent_id ?? payload?.product_id;
      if (origin && parentId) {
        const res = await fetch(`${origin}/wp-json/wc/v3/products/${parentId}`, {
          headers: { Authorization: authHeader(), Accept: "application/json" },
        });
        if (res.ok) {
          const fresh = await res.json();
          const synced = await syncProductVariations(supabase, origin, parentId, null);
          await supabase.from("products").upsert(mapProduct(fresh, synced.variations), { onConflict: "woo_id" });
        }
      }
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
    } else if (topic.startsWith("order.")) {
      // Order events: order.created, order.updated, order.deleted, order.restored
      const orderId = Number(payload?.id);
      if (topic === "order.deleted" && orderId) {
        await supabase.from("orders").delete().eq("woo_order_id", orderId);
      } else if (orderId) {
        const shippingMeta = Array.isArray(payload?.meta_data) ? payload.meta_data : [];
        const getMeta = (k: string) =>
          shippingMeta.find((m: any) => m?.key === k)?.value ?? null;
        const tracking = getMeta("_tracking_number") ?? getMeta("pp_tracking_number");
        const carrier = getMeta("_tracking_provider") ?? getMeta("pp_shipping_carrier");
        const trackingUrl = getMeta("_tracking_url") ?? getMeta("pp_tracking_url");
        const fulfillment = getMeta("pp_fulfillment");
        const row = {
          woo_order_id: orderId,
          order_number: String(payload?.number ?? orderId),
          status: String(payload?.status ?? "pending"),
          payment_status: payload?.date_paid ? "paid" : (payload?.status === "failed" ? "failed" : null),
          fulfillment: fulfillment ? String(fulfillment) : null,
          email: payload?.billing?.email ?? null,
          customer_name: [payload?.billing?.first_name, payload?.billing?.last_name].filter(Boolean).join(" ") || null,
          currency: String(payload?.currency ?? "USD"),
          subtotal: num(payload?.subtotal) ?? (num(payload?.total) != null && num(payload?.total_tax) != null && num(payload?.shipping_total) != null
            ? (num(payload?.total)! - (num(payload?.total_tax) ?? 0) - (num(payload?.shipping_total) ?? 0) + (num(payload?.discount_total) ?? 0))
            : 0),
          discount_total: num(payload?.discount_total) ?? 0,
          shipping_total: num(payload?.shipping_total) ?? 0,
          tax_total: num(payload?.total_tax) ?? 0,
          total: num(payload?.total) ?? 0,
          transaction_id: payload?.transaction_id || null,
          date_paid: payload?.date_paid ? new Date(payload.date_paid).toISOString() : null,
          date_completed: payload?.date_completed ? new Date(payload.date_completed).toISOString() : null,
          shipping_carrier: carrier ? String(carrier) : null,
          shipping_tracking: tracking ? String(tracking) : null,
          tracking_url: trackingUrl ? String(trackingUrl) : null,
          meta: { line_items: payload?.line_items ?? [], shipping_lines: payload?.shipping_lines ?? [] },
        };
        await supabase.from("orders").upsert(row, { onConflict: "woo_order_id" });
        console.log(`[woo-webhook] order ${orderId} → status=${row.status}`);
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