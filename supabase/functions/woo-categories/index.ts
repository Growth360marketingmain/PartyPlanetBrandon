// Edge function: proxies WooCommerce Store API categories with in-memory caching.
// GET /functions/v1/woo-categories  ->  { categories: WooCategory[], fetchedAt: number, cached: boolean }

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

type WooCategory = {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description?: string;
  count?: number;
  image?: { src: string; alt?: string } | null;
};

// 5-minute in-memory cache (per warm instance). For longer/global caching use a KV store.
const CACHE_TTL_MS = 5 * 60 * 1000;
let cache: { at: number; data: WooCategory[] } | null = null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const force = url.searchParams.get("refresh") === "1";

    if (!force && cache && Date.now() - cache.at < CACHE_TTL_MS) {
      return json({ categories: cache.data, fetchedAt: cache.at, cached: true });
    }

    const rawStoreUrl = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
    let storeOrigin = "";
    try {
      storeOrigin = new URL(rawStoreUrl).origin;
    } catch {
      /* fall through to error below */
    }
    if (!storeOrigin) {
      return json(
        {
          error: "WOO_STORE_URL is not configured or invalid",
          categories: [],
          fetchedAt: Date.now(),
          cached: false,
        },
        500,
      );
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "LovableStorefront/1.0 (+edge-function)",
    };
    const ck = Deno.env.get("WOO_CONSUMER_KEY");
    const cs = Deno.env.get("WOO_CONSUMER_SECRET");
    if (ck && cs) {
      headers.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;
    }

    // Paginate — Store API caps per_page at 100. Walk pages until exhausted.
    const all: Array<Record<string, unknown>> = [];
    for (let page = 1; page <= 20; page++) {
      const endpoint =
        `${storeOrigin}/?rest_route=/wc/store/v1/products/categories` +
        `&per_page=100&hide_empty=false&page=${page}`;
      const res = await fetch(endpoint, { headers });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return json(
          {
            error: `WooCommerce request failed [${res.status}] on page ${page}`,
            detail: text.slice(0, 500),
            categories: [],
            fetchedAt: Date.now(),
            cached: false,
          },
          502,
        );
      }
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        const text = await res.text().catch(() => "");
        return json(
          {
            error:
              "WooCommerce returned non-JSON response. Check WOO_STORE_URL and staging access.",
            contentType,
            detail: text.slice(0, 300),
            categories: [],
            fetchedAt: Date.now(),
            cached: false,
          },
          502,
        );
      }
      const batch = (await res.json()) as Array<Record<string, unknown>>;
      if (!Array.isArray(batch) || batch.length === 0) break;
      all.push(...batch);
      if (batch.length < 100) break;
    }

    const categories: WooCategory[] = all.map((c) => ({
      id: Number(c.id),
      name: String(c.name ?? ""),
      slug: String(c.slug ?? ""),
      parent: Number(c.parent ?? 0),
      description: typeof c.description === "string" ? c.description : undefined,
      count: typeof c.count === "number" ? c.count : undefined,
      image:
        c.image && typeof c.image === "object"
          ? {
              src: String((c.image as Record<string, unknown>).src ?? ""),
              alt: String((c.image as Record<string, unknown>).alt ?? ""),
            }
          : null,
    }));

    cache = { at: Date.now(), data: categories };
    return json({ categories, fetchedAt: cache.at, cached: false });
  } catch (err) {
    console.error("woo-categories error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return json(
      { error: message, categories: [], fetchedAt: Date.now(), cached: false },
      500,
    );
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}