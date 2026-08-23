import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { wooJson } from "../_shared/woo.ts";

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

function transformProduct(p: any): { retailerId: string; data: Record<string, unknown> } | null {
  const slug = p.slug as string | undefined;
  const name = (p.name as string | undefined)?.trim();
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
      price: metaPrice(price),
      link,
      image_url: image,
      brand: "Party Planet",
      category,
      google_product_category: googleProductCategory(p.categories),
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
    // Service role tokens are allowed; for user JWTs, require admin role.
    const isServiceRole = token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();
    if (!isServiceRole) {
      const roleRes = await fetch(`${supabaseUrl}/rest/v1/user_roles?user_id=eq.${user.id}&role=eq.admin`, {
        headers: {
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || token}`,
          apikey: Deno.env.get("SUPABASE_ANON_KEY") || "",
        },
      });
      if (!roleRes.ok) {
        return { authorized: false, message: "Could not verify admin role" };
      }
      const roles = await roleRes.json();
      if (!Array.isArray(roles) || roles.length === 0) {
        return { authorized: false, message: "Admin role required" };
      }
    }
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
    const perPage = Math.min(Math.max(parseInt(url.searchParams.get("per_page") || "50", 10), 1), 100);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10), 1);
    const dryRun = url.searchParams.get("dry_run") === "1";

    const params = new URLSearchParams({ per_page: String(perPage), page: String(page), status: "publish" });
    const products = await wooJson<any[]>(`/products?${params.toString()}`);

    const items = products
      .map((p) => transformProduct(p))
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (items.length === 0) {
      return new Response(JSON.stringify({ ok: true, synced: 0, skipped: products.length, page, dryRun }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (dryRun) {
      return new Response(
        JSON.stringify({
          ok: true,
          dryRun: true,
          wouldSync: items.length,
          skipped: products.length - items.length,
          firstItems: items.slice(0, 3),
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const metaResult = await pushToMeta(catalogId, accessToken, items);

    return new Response(
      JSON.stringify({
        ok: true,
        synced: items.length,
        skipped: products.length - items.length,
        page,
        metaResult,
      }),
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
