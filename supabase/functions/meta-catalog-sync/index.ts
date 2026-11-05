import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { isTrustedInternalCall } from "../_shared/cronAuth.ts";

const META_GRAPH_VERSION = "v21.0";
const FRONTEND_ORIGIN = "https://partyplanetbrandon.com";

function requireEnv(key: string): string {
  const v = Deno.env.get(key);
  if (!v) throw new Error(`${key} is not configured`);
  return v;
}

function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function metaAvailability(stockStatus: string): string {
  switch (stockStatus?.toLowerCase()) {
    case "instock":
    case "in stock":
      return "in stock";
    case "outofstock":
    case "out of stock":
      return "out of stock";
    case "onbackorder":
    case "on backorder":
      return "preorder";
    default:
      return "in stock";
  }
}

function metaPrice(price: string | number | undefined, currency = "USD"): string {
  const num = typeof price === "string" ? parseFloat(price) : price;
  if (num === undefined || num === null || Number.isNaN(num)) return `0.00 ${currency}`;
  return `${num.toFixed(2)} ${currency}`;
}

function pickCategory(categories: Array<{ name?: string; slug?: string }> | undefined): string | undefined {
  if (!categories || categories.length === 0) return undefined;
  const order = categories.filter((c) => c.slug !== "uncategorized");
  return order[0]?.name || categories[0]?.name;
}

function googleProductCategory(categories: Array<{ name?: string; slug?: string }> | undefined): string | undefined {
  if (!categories) return undefined;
  const slugs = categories.map((c) => c.slug?.toLowerCase() || "");
  const names = categories.map((c) => c.name?.toLowerCase() || "");
  const all = [...slugs, ...names].join(" ");
  if (all.includes("balloon") || all.includes("bouquet")) return "Toys & Games > Party Supplies > Balloons";
  if (all.includes("costume")) return "Clothing & Accessories > Costumes & Accessories > Costumes";
  if (all.includes("birthday")) return "Party Supplies > Birthdays";
  if (all.includes("wedding")) return "Party Supplies > Weddings";
  if (all.includes("baby")) return "Party Supplies > Baby Showers";
  if (all.includes("seasonal") || all.includes("halloween") || all.includes("christmas")) return "Party Supplies > Seasonal & Holiday";
  if (all.includes("candy") || all.includes("food")) return "Food, Beverages & Tobacco > Candy";
  return "Party Supplies";
}

const LETTER_BOUQUET = /^#(\d+)\s+(Floor\s+)?Bouquet\s+([A-Z])\.?$/i;
function displayName(n: string): string {
  const m = (n ?? "").trim().match(LETTER_BOUQUET);
  if (!m) return (n ?? "").trim();
  return `${m[2] ? "Floor Balloon Bouquet" : "Balloon Bouquet"} – Style ${m[3].toUpperCase()} (#${m[1]})`;
}

function transformProduct(p: any): { retailerId: string; data: Record<string, unknown> } | null {
  const slug = p.slug as string | undefined;
  const name = p.name ? displayName(p.name as string) : undefined;
  if (!slug || !name) {
    console.warn("[meta-catalog-sync] skipping product without slug or name:", p.id);
    return null;
  }

  const description = stripHtml(p.description || p.short_description) || name;
  const price = p.price ?? p.regular_price ?? "0";
  const stockStatus = p.stock_status as string;
  const image = p.images?.[0]?.src as string | undefined;
  const link = `${FRONTEND_ORIGIN}/product/${slug}`;
  const category = pickCategory(p.categories) || "Party Supplies";

  return {
    retailerId: (p.sku as string | undefined)?.trim() || `woo-${p.id}`,
    data: {
      name,
      description,
      availability: metaAvailability(stockStatus),
      condition: "new",
      // Batch API expects price in cents plus a separate currency.
      price: Math.round(parseFloat(metaPrice(price)) * 100),
      currency: "USD",
      url: link,
      image_url: image,
      brand: "Party Planet",
      category,
      visibility: "published",
      additional_image_urls: (p.images?.slice(1, 5)?.map((img: any) => img.src) as string[] | undefined)?.filter(Boolean),
    },
  };
}

async function pushToMeta(catalogId: string, accessToken: string, items: Array<{ retailerId: string; data: Record<string, unknown> }>) {
  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${catalogId}/batch`;
  const body = {
    allow_upsert: true,
    requests: items.map((item) => ({
      method: "UPDATE",
      retailer_id: item.retailerId,
      data: item.data,
    })),
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }

  if (!response.ok) {
    const error = json?.error?.message || json?.message || text.slice(0, 500);
    throw new Error(`Meta batch API ${response.status}: ${error}`);
  }

  return json;
}

async function verifyAuth(req: Request): Promise<{ authorized: boolean; message?: string }> {
  const auth = req.headers.get("Authorization")?.trim();
  const syncSecret = req.headers.get("x-meta-sync-secret")?.trim();
  const configuredSecret = Deno.env.get("META_SYNC_SECRET")?.trim();

  if (configuredSecret && syncSecret === configuredSecret) {
    return { authorized: true };
  }
  // Scheduled runs use the shared internal sync secret.
  if (isTrustedInternalCall(req)) return { authorized: true };

  if (!auth?.startsWith("Bearer ")) {
    return { authorized: false, message: "Missing Authorization or x-meta-sync-secret" };
  }

  const token = auth.slice("Bearer ".length);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!supabaseUrl) {
    return { authorized: false, message: "SUPABASE_URL not configured" };
  }

  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: Deno.env.get("SUPABASE_ANON_KEY") || token,
      },
    });
    if (!res.ok) {
      return { authorized: false, message: "Invalid auth token" };
    }
    const user = await res.json();
    if (!user?.id) {
      return { authorized: false, message: "Invalid auth token" };
    }
    // Require the admin role (checked with the service client).
    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data: roles, error: roleErr } = await admin
      .from("user_roles").select("id").eq("user_id", user.id).eq("role", "admin").limit(1);
    if (roleErr) return { authorized: false, message: "Could not verify admin role" };
    if (!roles || roles.length === 0) return { authorized: false, message: "Admin role required" };
    return { authorized: true };
  } catch (e) {
    return { authorized: false, message: `Auth check failed: ${(e as Error).message}` };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const auth = await verifyAuth(req);
  if (!auth.authorized) {
    return new Response(JSON.stringify({ error: auth.message }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const accessToken = requireEnv("META_ACCESS_TOKEN");
    const catalogId = requireEnv("META_CATALOG_ID");
    const url = new URL(req.url);
    const dryRun = url.searchParams.get("dry_run") === "1";

    // Read the whole storefront catalog from the database (fast, no Woo paging).
    const db = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"));
    const rows: any[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from("storefront_products")
        .select("woo_id,name,slug,short_description,price,regular_price,stock_status,main_image_url,category_names,category_slugs,status")
        .eq("status", "publish")
        .range(from, from + 999);
      if (error) throw new Error(`DB read failed: ${error.message}`);
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }

    const items = rows
      .filter((r) => r.main_image_url && Number(r.price ?? r.regular_price) > 0)
      .map((r) => {
        const cats = (r.category_names ?? []).map((name: string, i: number) => ({ name, slug: r.category_slugs?.[i] }));
        const t = transformProduct({
          id: r.woo_id, slug: r.slug, name: r.name, short_description: r.short_description,
          price: r.price, regular_price: r.regular_price, stock_status: r.stock_status,
          images: [{ src: r.main_image_url }], categories: cats,
        });
        if (t) t.retailerId = `woo-${r.woo_id}`;
        return t;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (dryRun) {
      return new Response(
        JSON.stringify({ ok: true, dryRun: true, wouldSync: items.length, skipped: rows.length - items.length, firstItems: items.slice(0, 3) }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let synced = 0;
    const errors: string[] = [];
    for (let i = 0; i < items.length; i += 1000) {
      try {
        await pushToMeta(catalogId, accessToken, items.slice(i, i + 1000));
        synced += Math.min(1000, items.length - i);
      } catch (e) {
        errors.push((e as Error).message);
      }
    }

    return new Response(
      JSON.stringify({ ok: errors.length === 0, synced, skipped: rows.length - items.length, errors }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("[meta-catalog-sync] error:", e);
    return new Response(
      JSON.stringify({ error: "Sync failed", details: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
