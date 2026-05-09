import { createClient } from "npm:@supabase/supabase-js@2";
import { deriveBirthdayCategories } from "../_shared/birthdayCharacterKeywords.ts";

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

function authHeader() {
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  return "Basic " + btoa(`${ck}:${cs}`);
}

function getStoreOrigin(raw: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`;
  } catch { return null; }
}

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
  return Number.isFinite(n) ? n : null;
};

async function fetchVariations(origin: string, productId: number) {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${origin}/wp-json/wc/v3/products/${productId}/variations?per_page=100&page=${page}`, {
      headers: { Authorization: authHeader(), Accept: "application/json" },
    });
    if (!res.ok) break;
    const batch = (await res.json()) as any[];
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
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
  );

  // Admin gate
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
  );
  const { data: userData } = await userClient.auth.getUser();
  if (!userData?.user) return json(401, { error: "Unauthorized" });
  const { data: roleRow } = await supabase
    .from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
  if (!roleRow) return json(403, { error: "Admin only" });

  let body: any = {};
  try { body = await req.json(); } catch {}
  const wooId = Number(body?.woo_id);
  if (!Number.isFinite(wooId) || wooId <= 0) return json(400, { error: "woo_id required" });

  const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
  if (!origin) return json(500, { error: "WOO_STORE_URL not configured" });

  const res = await fetch(`${origin}/wp-json/wc/v3/products/${wooId}`, {
    headers: { Authorization: authHeader(), Accept: "application/json" },
  });
  if (!res.ok) return json(res.status, { error: `Woo fetch failed: ${res.status}` });
  const p = await res.json();

  let variations: any[] = [];
  if (p?.type === "variable") variations = await fetchVariations(origin, wooId);

  const { error: upErr } = await supabase
    .from("products").upsert(mapProduct(p, variations), { onConflict: "woo_id" });
  if (upErr) return json(500, { error: upErr.message });

  let variationsSynced = 0;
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
    const ids = rows.map((r) => r.woo_variation_id).join(",");
    await supabase.from("product_variations").delete()
      .eq("woo_product_id", wooId).not("woo_variation_id", "in", `(${ids})`);
    const { error: vErr } = await supabase
      .from("product_variations").upsert(rows, { onConflict: "woo_variation_id" });
    if (vErr) return json(500, { error: vErr.message });
    variationsSynced = rows.length;
  } else {
    await supabase.from("product_variations").delete().eq("woo_product_id", wooId);
  }

  await supabase.rpc("recompute_category_counts");

  return json(200, {
    ok: true,
    woo_id: wooId,
    type: p.type,
    name: p.name,
    sku: p.sku,
    price: p.price,
    stock_status: p.stock_status,
    variations_synced: variationsSynced,
    categories: (p.categories ?? []).map((c: any) => ({ id: c.id, slug: c.slug, name: c.name })),
  });
});