const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=900",
    },
  });

type CacheEntry = { at: number; payload: unknown };
const CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function getStoreOrigin(raw: string) {
  try { return new URL(raw).origin; } catch { return ""; }
}

function buildHeaders() {
  const h: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "LovableStorefront/1.0 (+edge-function)",
  };
  const ck = Deno.env.get("WOO_CONSUMER_KEY");
  const cs = Deno.env.get("WOO_CONSUMER_SECRET");
  if (ck && cs) h.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;
  return h;
}

function toMajor(raw: string | undefined, minor: number) {
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n / 10 ** Math.max(0, minor) : 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = new URL(req.url);
  const productId = url.searchParams.get("product_id");
  if (!productId) return json(400, { error: "product_id is required" });

  const cacheKey = productId;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return json(200, { ...(hit.payload as object), cached: true });
  }

  const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
  if (!origin) return json(500, { error: "WOO_STORE_URL not configured" });

  try {
    // Store API exposes the parent product with variation IDs; fetch each as a
    // separate product to get attributes + price + image + stock.
    const headers = buildHeaders();
    const parentRes = await fetch(
      `${origin}/?rest_route=/wc/store/v1/products/${productId}`,
      { headers },
    );
    if (!parentRes.ok) return json(502, { error: `parent ${parentRes.status}` });
    const parent = await parentRes.json() as Record<string, unknown>;
    const variationIds: number[] = Array.isArray(parent.variations)
      ? (parent.variations as Array<number | { id: number }>).map((v) => typeof v === "number" ? v : v.id).filter((n) => Number.isFinite(n))
      : [];
    if (variationIds.length === 0) {
      const payload = { attributes: [], variations: [] };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }

    // Fetch in batches via include= filter
    const variations: Array<Record<string, unknown>> = [];
    const chunk = 20;
    for (let i = 0; i < variationIds.length; i += chunk) {
      const ids = variationIds.slice(i, i + chunk).join(",");
      const res = await fetch(
        `${origin}/?rest_route=/wc/store/v1/products&include=${ids}&per_page=${chunk}`,
        { headers },
      );
      if (!res.ok) continue;
      const arr = await res.json() as Array<Record<string, unknown>>;
      if (Array.isArray(arr)) variations.push(...arr);
    }

    const minor = Number((parent.prices as { currency_minor_unit?: number } | null)?.currency_minor_unit ?? 2);
    const attrSet: Record<string, Set<string>> = {};
    const norm = variations.map((v) => {
      const attrs: Record<string, string> = {};
      const rawAttrs = (v.attributes ?? []) as Array<{ name?: string; value?: string; option?: string }>;
      for (const a of rawAttrs) {
        const name = (a.name ?? "").toString();
        const val = (a.value ?? a.option ?? "").toString();
        if (!name || !val) continue;
        attrs[name] = val;
        if (!attrSet[name]) attrSet[name] = new Set();
        attrSet[name].add(val);
      }
      const prices = (v.prices ?? null) as { price?: string; regular_price?: string; sale_price?: string; currency_minor_unit?: number } | null;
      const m = Number(prices?.currency_minor_unit ?? minor);
      const regular = toMajor(prices?.regular_price, m);
      const price = toMajor(prices?.price, m);
      const sale = toMajor(prices?.sale_price, m);
      return {
        id: Number(v.id),
        sku: (v.sku as string | undefined) ?? null,
        attributes: attrs,
        price: regular || price,
        salePrice: sale > 0 && sale < (regular || price) ? sale : undefined,
        inStock: Boolean(v.is_in_stock ?? true),
        image: ((v.images as Array<{ src?: string }> | undefined)?.[0]?.src) ?? null,
      };
    });

    const attributes = Object.entries(attrSet).map(([name, set]) => ({
      name,
      options: Array.from(set),
    }));

    const payload = { attributes, variations: norm };
    CACHE.set(cacheKey, { at: Date.now(), payload });
    return json(200, payload);
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : String(err) });
  }
});