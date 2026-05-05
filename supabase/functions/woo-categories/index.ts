const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

type CategoriesPayload = {
  categories: WooCategory[];
  fetchedAt: number;
  cached: boolean;
  fallback?: boolean;
  stale?: boolean;
  error?: string;
  detail?: string;
  contentType?: string;
  sourceStatus?: number;
};

const CACHE_TTL_MS = 5 * 60 * 1000;
let cache: { at: number; data: WooCategory[] } | null = null;

// Builder-only categories whose products live exclusively inside the
// bouquet builder. Hide them from every storefront menu/nav response.
const HIDDEN_BUILDER_SLUGS = new Set([
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
  "latex-balloons-builder",
  "balloon-weights",
  "balloon-weights-bouquet",
]);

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
    const storeOrigin = getStoreOrigin(rawStoreUrl);
    if (!storeOrigin) {
      return json(buildFallback("WOO_STORE_URL is not configured or invalid"));
    }

    const headers = buildWooHeaders();
    const all: Array<Record<string, unknown>> = [];

    for (let page = 1; page <= 20; page++) {
      const endpoint =
        `${storeOrigin}/?rest_route=/wc/store/v1/products/categories` +
        `&per_page=100&hide_empty=false&page=${page}`;
      const res = await fetch(endpoint, { headers });
      const contentType = res.headers.get("content-type") ?? "";

      if (!res.ok) {
        const detail = await safeReadText(res);
        return json(
          buildFallback(`WooCommerce request failed [${res.status}] on page ${page}`, {
            detail: detail.slice(0, 500),
            sourceStatus: res.status,
          }),
        );
      }

      if (!contentType.includes("application/json")) {
        const detail = await safeReadText(res);
        return json(
          buildFallback("WooCommerce returned non-JSON response. Check staging access.", {
            contentType,
            detail: detail.slice(0, 300),
          }),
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
    })).filter((c) => !HIDDEN_BUILDER_SLUGS.has(c.slug));

    cache = { at: Date.now(), data: categories };
    return json({ categories, fetchedAt: cache.at, cached: false });
  } catch (err) {
    console.error("woo-categories error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return json(buildFallback(message));
  }
});

function getStoreOrigin(rawStoreUrl: string) {
  try {
    return new URL(rawStoreUrl).origin;
  } catch {
    return "";
  }
}

function buildWooHeaders() {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "LovableStorefront/1.0 (+edge-function)",
  };
  const ck = Deno.env.get("WOO_CONSUMER_KEY");
  const cs = Deno.env.get("WOO_CONSUMER_SECRET");
  if (ck && cs) {
    headers.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;
  }
  return headers;
}

async function safeReadText(res: Response) {
  return await res.text().catch(() => "");
}

function buildFallback(
  error: string,
  extra: Partial<CategoriesPayload> = {},
): CategoriesPayload {
  return {
    categories: cache?.data ?? [],
    fetchedAt: Date.now(),
    cached: false,
    fallback: true,
    stale: Boolean(cache?.data?.length),
    error,
    ...extra,
  };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
