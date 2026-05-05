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
    // Parent.variations is an array of { id, attributes:[{name,value}] } — that
    // attribute mapping is the SOURCE OF TRUTH for variation→attribute.
    type ParentVar = { id: number; attributes: Array<{ name: string; value: string }> };
    const parentVars: ParentVar[] = Array.isArray(parent.variations)
      ? (parent.variations as Array<unknown>)
          .map((v) => {
            if (typeof v === "number") return { id: v, attributes: [] as Array<{ name: string; value: string }> };
            const obj = v as Record<string, unknown>;
            const id = Number(obj.id ?? 0);
            const attrs = Array.isArray(obj.attributes)
              ? (obj.attributes as Array<{ name?: string; value?: string }>)
                  .map((a) => ({ name: String(a.name ?? ""), value: String(a.value ?? "") }))
                  .filter((a) => a.name && a.value)
              : [];
            return { id, attributes: attrs };
          })
          .filter((v) => Number.isFinite(v.id) && v.id > 0)
      : [];
    if (parentVars.length === 0) {
      const payload = { attributes: [], variations: [] };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }

    // Build display label map from parent's variation attributes (which use
    // raw value slugs like "one-size") to the parent's attribute options
    // (display labels like "One Size").
    const labelMap: Record<string, Record<string, string>> = {};
    const parentAttrs = Array.isArray(parent.attributes)
      ? (parent.attributes as Array<Record<string, unknown>>)
      : [];
    for (const a of parentAttrs) {
      const name = String(a.name ?? "");
      if (!name) continue;
      const opts = Array.isArray(a.terms)
        ? (a.terms as Array<{ name?: string; slug?: string }>).map((t) => ({
            slug: String(t.slug ?? "").toLowerCase(),
            label: String(t.name ?? t.slug ?? ""),
          }))
        : Array.isArray(a.options)
          ? (a.options as string[]).map((o) => ({ slug: o.toLowerCase(), label: o }))
          : [];
      labelMap[name] = Object.fromEntries(opts.map((o) => [o.slug, o.label]));
    }
    const labelFor = (attrName: string, value: string) => {
      const m = labelMap[attrName];
      if (!m) return value;
      const lower = value.toLowerCase();
      return m[lower] ?? value;
    };

    // Fetch each variation individually (Woo Store API doesn't support include= for variations).
    // Run with a small concurrency cap.
    const minor = Number((parent.prices as { currency_minor_unit?: number } | null)?.currency_minor_unit ?? 2);
    const fetchOne = async (id: number) => {
      try {
        const r = await fetch(`${origin}/?rest_route=/wc/store/v1/products/${id}`, { headers });
        if (!r.ok) return null;
        return await r.json() as Record<string, unknown>;
      } catch { return null; }
    };
    const concurrency = 6;
    const fetched: Array<Record<string, unknown> | null> = new Array(parentVars.length);
    let next = 0;
    await Promise.all(
      Array.from({ length: Math.min(concurrency, parentVars.length) }, async () => {
        while (true) {
          const i = next++;
          if (i >= parentVars.length) break;
          fetched[i] = await fetchOne(parentVars[i].id);
        }
      }),
    );

    const attrSet: Record<string, { slug: string; label: string }[]> = {};
    const seen: Record<string, Set<string>> = {};
    const norm = parentVars.map((pv, i) => {
      const v = fetched[i] ?? {};
      const attrs: Record<string, string> = {};
      for (const a of pv.attributes) {
        const label = labelFor(a.name, a.value);
        attrs[a.name] = label;
        if (!attrSet[a.name]) { attrSet[a.name] = []; seen[a.name] = new Set(); }
        if (!seen[a.name].has(label.toLowerCase())) {
          seen[a.name].add(label.toLowerCase());
          attrSet[a.name].push({ slug: a.value, label });
        }
      }
      const prices = (v.prices ?? null) as { price?: string; regular_price?: string; sale_price?: string; currency_minor_unit?: number } | null;
      const m = Number(prices?.currency_minor_unit ?? minor);
      const regular = toMajor(prices?.regular_price, m);
      const price = toMajor(prices?.price, m);
      const sale = toMajor(prices?.sale_price, m);
      return {
        id: pv.id,
        sku: (v.sku as string | undefined) ?? null,
        attributes: attrs,
        price: regular || price,
        salePrice: sale > 0 && sale < (regular || price) ? sale : undefined,
        inStock: v.is_in_stock == null ? true : Boolean(v.is_in_stock),
        image: ((v.images as Array<{ src?: string }> | undefined)?.[0]?.src) ?? null,
      };
    });

    const attributes = Object.entries(attrSet).map(([name, opts]) => ({
      name,
      options: opts.map((o) => o.label),
    }));

    const payload = { attributes, variations: norm };
    CACHE.set(cacheKey, { at: Date.now(), payload });
    return json(200, payload);
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : String(err) });
  }
});