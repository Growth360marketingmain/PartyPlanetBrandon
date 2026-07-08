// Public, throttled refresh of a single product from WooCommerce so the
// storefront reflects the latest images, price, and stock without waiting
// on the periodic sync or a webhook. Realtime on `public.products` then
// invalidates client caches automatically.
import { createClient } from "npm:@supabase/supabase-js@2";
import { deriveBirthdayCategories } from "../_shared/birthdayCharacterKeywords.ts";
import { wooJson } from "../_shared/woo.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
  return Number.isFinite(n) ? n : null;
};

// Minimum seconds between refreshes for the same product. Keeps Woo API load
// low while still giving PDP visitors a near-live view.
const THROTTLE_SECONDS = 60;

async function fetchVariations(productId: number) {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await wooJson<any[]>(
      `/products/${productId}/variations?per_page=100&page=${page}`,
    ).catch(() => [] as any[]);
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function deriveFromVariations(variations: any[]) {
  const prices: number[] = []; const regulars: number[] = []; const sales: number[] = [];
  let inStock = false; let onSale = false;
  for (const v of variations) {
    const p = num(v.price); const r = num(v.regular_price); const s = num(v.sale_price);
    if (p && p > 0) prices.push(p);
    if (r && r > 0) regulars.push(r);
    if (s && s > 0) sales.push(s);
    if (v.stock_status === "instock") inStock = true;
    if (v.on_sale) onSale = true;
  }
  return {
    minPrice: prices.length ? Math.min(...prices) : null,
    minRegular: regulars.length ? Math.min(...regulars) : null,
    minSale: sales.length ? Math.min(...sales) : null,
    inStock, onSale,
  };
}

function mapProduct(p: any, variations: any[]) {
  const cats = Array.isArray(p.categories) ? p.categories : [];
  const img = Array.isArray(p.images) ? p.images[0] : null;
  let price = num(p.price);
  let regular_price = num(p.regular_price);
  let sale_price = num(p.sale_price);
  let on_sale = !!p.on_sale;
  let stock_status = p.stock_status ?? "instock";
  if (p.type === "variable" && variations.length > 0) {
    const d = deriveFromVariations(variations);
    if (!price || price <= 0) price = d.minPrice;
    if (!regular_price || regular_price <= 0) regular_price = d.minRegular ?? d.minPrice;
    if ((!sale_price || sale_price <= 0) && d.minSale) sale_price = d.minSale;
    if (!p.on_sale) on_sale = d.onSale;
    if (p.stock_status !== "instock" && d.inStock) stock_status = "instock";
  }
  return {
    woo_id: p.id, name: p.name, slug: p.slug,
    product_type: p.type ?? "simple",
    status: p.status ?? "publish",
    catalog_visibility: p.catalog_visibility ?? "visible",
    stock_status, price, regular_price, sale_price, on_sale,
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
    derived_category_slugs: deriveBirthdayCategories(p.name),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let body: any = {};
  try { body = await req.json(); } catch {}
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
  let wooId = Number(body?.woo_id);

  // Resolve slug -> woo_id + check throttle window.
  let existing: { woo_id: number; updated_at: string | null } | null = null;
  if (slug) {
    const { data } = await supabase
      .from("products").select("woo_id, updated_at").eq("slug", slug).maybeSingle();
    if (data) existing = data as any;
    if (!Number.isFinite(wooId) && existing) wooId = existing.woo_id;
  } else if (Number.isFinite(wooId)) {
    const { data } = await supabase
      .from("products").select("woo_id, updated_at").eq("woo_id", wooId).maybeSingle();
    if (data) existing = data as any;
  }

  if (!Number.isFinite(wooId) || wooId <= 0) {
    return json(400, { error: "slug or woo_id required" });
  }

  if (existing?.updated_at) {
    const ageMs = Date.now() - new Date(existing.updated_at).getTime();
    if (ageMs < THROTTLE_SECONDS * 1000) {
      return json(200, { ok: true, throttled: true, woo_id: wooId });
    }
  }

  let p: any;
  try {
    p = await wooJson<any>(`/products/${wooId}`);
  } catch (error) {
    return json(502, { error: (error as Error).message });
  }

  let variations: any[] = [];
  if (p?.type === "variable") variations = await fetchVariations(wooId);

  const { error: upErr } = await supabase
    .from("products").upsert(mapProduct(p, variations), { onConflict: "woo_id" });
  if (upErr) return json(500, { error: upErr.message });

  if (variations.length > 0) {
    const { data: prodRow } = await supabase
      .from("products").select("id").eq("woo_id", wooId).maybeSingle();
    const productRowId = prodRow?.id ?? null;
    const rows = variations.map((v: any, idx: number) => {
      const img = Array.isArray(v.image) ? v.image[0] : v.image;
      return {
        woo_variation_id: v.id, woo_product_id: wooId, product_id: productRowId,
        sku: v.sku ?? null,
        regular_price: num(v.regular_price), sale_price: num(v.sale_price), price: num(v.price),
        on_sale: !!v.on_sale,
        stock_status: v.stock_status ?? null,
        stock_quantity: typeof v.stock_quantity === "number" ? v.stock_quantity : null,
        manage_stock: !!v.manage_stock,
        attributes: Array.isArray(v.attributes) ? v.attributes : [],
        image_url: img?.src ?? null, image_alt: img?.alt ?? null,
        position: typeof v.menu_order === "number" ? v.menu_order : idx,
        status: v.status ?? "publish",
        date_modified: v.date_modified_gmt
          ? new Date(`${v.date_modified_gmt}Z`).toISOString()
          : (v.date_modified ? new Date(v.date_modified).toISOString() : null),
        full_payload: v,
      };
    });
    // Compute stale ids in code instead of `NOT IN (huge list)`; the latter
    // caused Postgres statement timeouts on products with many variations.
    const currentIds = new Set<number>(rows.map((r) => Number(r.woo_variation_id)));
    const { data: existingRows } = await supabase
      .from("product_variations")
      .select("woo_variation_id")
      .eq("woo_product_id", wooId);
    const staleIds = (existingRows ?? [])
      .map((r: any) => Number(r.woo_variation_id))
      .filter((id) => !currentIds.has(id));
    if (staleIds.length > 0) {
      await supabase.from("product_variations").delete().in("woo_variation_id", staleIds);
    }
    await supabase.from("product_variations").upsert(rows, { onConflict: "woo_variation_id" });
  } else {
    await supabase.from("product_variations").delete().eq("woo_product_id", wooId);
  }

  // Recompute category counts as a best-effort background task. Do NOT
  // await it — the RPC scans the entire products table and often times out,
  // which used to surface as 500s on this endpoint even though the refresh
  // itself succeeded.
  // @ts-ignore - EdgeRuntime is provided by the Supabase edge runtime.
  if (typeof EdgeRuntime !== "undefined" && (EdgeRuntime as any)?.waitUntil) {
    // @ts-ignore
    (EdgeRuntime as any).waitUntil(
      supabase.rpc("recompute_category_counts").then(() => {}, () => {}),
    );
  }

  return json(200, {
    ok: true,
    refreshed: true,
    woo_id: wooId,
    stock_status: p.stock_status,
    variations_synced: variations.length,
  });
});