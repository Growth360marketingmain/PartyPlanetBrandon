import { blockedCrawlerResponse, isBlockedCrawler } from "../_shared/crawlers.ts";
import { gateRefusedResponse, passesStorefrontGate } from "../_shared/storefrontGate.ts";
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
const CACHE_TTL_MS = 60 * 1000;

function getStoreOrigin(raw: string) {
  try { return new URL(raw).origin; } catch { return ""; }
}

function buildHeaders() {
  // Woo Store API (/wc/store/v1/*) is a PUBLIC endpoint and must NOT be
  // called with the REST consumer key — some security plugins return 403
  // when Basic auth is sent to public routes.
  return {
    Accept: "application/json",
    "User-Agent": "LovableStorefront/1.0 (+edge-function)",
  } as Record<string, string>;
}

function toMajor(raw: string | undefined, minor: number) {
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n / 10 ** Math.max(0, minor) : 0;
}

type Payload = {
  attributes: Array<{ name: string; options: string[] }>;
  variations: Array<{
    id: number;
    sku: string | null;
    attributes: Record<string, string>;
    price: number;
    salePrice?: number;
    inStock: boolean;
    stockQuantity?: number | null;
    image: string | null;
  }>;
  source: "cache" | "live";
};

async function loadFromCache(productId: number): Promise<Payload | null> {
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SERVICE_KEY) return null;
  const url =
    `${SUPABASE_URL}/rest/v1/product_variations` +
    `?select=woo_variation_id,sku,price,regular_price,sale_price,stock_status,attributes,image_url,position` +
    `,stock_quantity` +
    `&woo_product_id=eq.${productId}&status=eq.publish&order=position.asc`;
  const res = await fetch(url, {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{
    woo_variation_id: number;
    sku: string | null;
    price: string | number | null;
    regular_price: string | number | null;
    sale_price: string | number | null;
    stock_status: string | null;
    stock_quantity: number | null;
    attributes: Array<{ name?: string; option?: string; slug?: string }>;
    image_url: string | null;
    position: number;
  }>;
  if (!rows || rows.length === 0) return null;

  const num = (v: unknown) => {
    const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
    return Number.isFinite(n) ? n : 0;
  };
  const attrSet: Record<string, Set<string>> = {};
  const variations = rows.map((r) => {
    const attrs: Record<string, string> = {};
    for (const a of r.attributes ?? []) {
      const name = String(a?.name ?? "").trim();
      const value = String(a?.option ?? a?.slug ?? "").trim();
      if (!name || !value) continue;
      attrs[name] = value;
      (attrSet[name] ??= new Set()).add(value);
    }
    const reg = num(r.regular_price);
    const price = num(r.price) || reg;
    const sale = num(r.sale_price);
    return {
      id: r.woo_variation_id,
      sku: r.sku,
      attributes: attrs,
      price: price || reg,
      salePrice: sale > 0 && sale < (reg || price) ? sale : undefined,
      inStock: r.stock_status ? r.stock_status === "instock" : true,
      stockQuantity: r.stock_quantity ?? null,
      image: r.image_url,
    };
  });
  const attributes = Object.entries(attrSet).map(([name, opts]) => ({
    name,
    options: Array.from(opts),
  }));
  return normalizeAxes(synthesizeFallback({ attributes, variations, source: "cache" }));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Skip database work and response bytes for automated traffic we don't serve.
  if (isBlockedCrawler(req)) return blockedCrawlerResponse(corsHeaders);
  if (!(await passesStorefrontGate(req))) return gateRefusedResponse(corsHeaders);
  const url = new URL(req.url);
  const productId = url.searchParams.get("product_id");
  if (!productId) return json(400, { error: "product_id is required" });
  if (!/^\d{1,12}$/.test(productId)) return json(400, { error: "Invalid product_id" });

  const cacheKey = productId;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return json(200, { ...(hit.payload as object), cached: true });
  }

  // 1) Prefer the synced product_variations table (Woo is source of truth,
  //    but webhooks/sync keep this fresh and it's much faster than live calls).
  try {
    const cached = await loadFromCache(Number(productId));
    if (cached) {
      CACHE.set(cacheKey, { at: Date.now(), payload: cached });
      return json(200, cached);
    }
  } catch (e) {
    console.warn("[product-variations] cache lookup failed:", (e as Error).message);
  }

  const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "");
  if (!origin) {
    return json(200, { attributes: [], variations: [], source: "empty" });
  }

  try {
    // Store API exposes the parent product with variation IDs; fetch each as a
    // separate product to get attributes + price + image + stock.
    const headers = buildHeaders();
    const parentRes = await fetch(
      `${origin}/?rest_route=/wc/store/v1/products/${productId}`,
      { headers },
    );
    const parentCt = parentRes.headers.get("content-type") ?? "";
    if (!parentRes.ok || !parentCt.includes("application/json")) {
      // Don't blank the PDP — just report no variations and let the page
      // render the simple buy box.
      console.warn(
        `[product-variations] parent ${parentRes.status} ct=${parentCt} for ${productId}`,
      );
      try { await parentRes.text(); } catch { /* consume */ }
      const payload = { attributes: [], variations: [], source: "empty" as const };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }
    let parent: Record<string, unknown>;
    try {
      parent = await parentRes.json() as Record<string, unknown>;
    } catch (e) {
      console.warn(`[product-variations] parent JSON parse failed for ${productId}: ${(e as Error).message}`);
      const payload = { attributes: [], variations: [], source: "empty" as const };
      CACHE.set(cacheKey, { at: Date.now(), payload });
      return json(200, payload);
    }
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
        const ct = r.headers.get("content-type") ?? "";
        if (!ct.includes("application/json")) { try { await r.text(); } catch {} return null; }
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
    return json(
      200,
      normalizeAxes(synthesizeFallback({ ...payload, source: "live" } as Payload)),
    );
  } catch (err) {
    console.error("[product-variations] unhandled:", err instanceof Error ? err.message : String(err));
    // Never blank the PDP — return an empty payload so the buy box renders.
    return json(200, { attributes: [], variations: [], source: "empty" as const });
  }
});

/**
 * If a "variable" product has variations whose attributes are empty (a common
 * Woo data issue where the parent product wasn't configured with attribute
 * axes), we synthesize a single "Option" attribute so the storefront can still
 * render a picker. Each variation gets a human-readable label derived from its
 * SKU and price so the customer can tell the choices apart.
 */
function synthesizeFallback<T extends { attributes: any[]; variations: any[]; source: any }>(p: T): T {
  if (!p || !Array.isArray(p.variations) || p.variations.length < 2) return p;
  if (Array.isArray(p.attributes) && p.attributes.length > 0) return p;
  const allEmpty = p.variations.every(
    (v: any) => !v.attributes || Object.keys(v.attributes).length === 0,
  );
  if (!allEmpty) return p;
  const labels = new Set<string>();
  const labelFor = (v: any, i: number) => {
    const parts: string[] = [];
    if (v.sku) parts.push(`SKU ${v.sku}`);
    if (typeof v.price === "number" && v.price > 0) parts.push(`$${v.price.toFixed(2)}`);
    let base = parts.length ? parts.join(" — ") : `Option ${i + 1}`;
    let label = base;
    let n = 2;
    while (labels.has(label)) label = `${base} (${n++})`;
    labels.add(label);
    return label;
  };
  const newVars = p.variations.map((v: any, i: number) => {
    const label = labelFor(v, i);
    return { ...v, attributes: { Option: label } };
  });
  return {
    ...p,
    attributes: [{ name: "Option", options: newVars.map((v: any) => v.attributes.Option) }],
    variations: newVars,
  } as T;
}

/**
 * Woo catalogs frequently contain "ghost" variations that only carry a
 * secondary axis (e.g. a lone `Color: Purple` row on a product whose real
 * choices live on `Variant`). Because the picker cross-filters selections,
 * those ghosts make every real option look unavailable / sold out.
 *
 * We keep only the dominant attribute key-set (the axes most variations
 * actually define), drop the ghost rows, and prune attribute axes that no
 * remaining variation uses.
 */
function normalizeAxes<T extends { attributes: any[]; variations: any[] }>(p: T): T {
  if (!p || !Array.isArray(p.variations) || p.variations.length < 2) return p;
  const keyOf = (v: any) =>
    Object.keys(v?.attributes ?? {})
      .filter((k) => String(v.attributes[k] ?? "").trim())
      .sort()
      .join("|");
  const counts = new Map<string, number>();
  for (const v of p.variations) {
    const k = keyOf(v);
    if (!k) continue;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  if (counts.size < 2) return p;
  // Dominant = most variations; ties broken by the richer (more axes) set.
  let dominant = "";
  let best = -1;
  for (const [k, n] of counts) {
    const richer = k.split("|").length;
    const score = n * 1000 + richer;
    if (score > best) {
      best = score;
      dominant = k;
    }
  }
  const domAxes = new Set(dominant.split("|").filter(Boolean));
  const kept = p.variations.filter((v: any) => {
    const keys = Object.keys(v?.attributes ?? {}).filter((k) =>
      String(v.attributes[k] ?? "").trim(),
    );
    // Keep anything that defines every dominant axis (extra axes are fine).
    return keys.length > 0 && Array.from(domAxes).every((a) => keys.includes(a));
  });
  if (kept.length === 0) return p;
  const usedValues: Record<string, Set<string>> = {};
  for (const v of kept) {
    for (const axis of domAxes) {
      const val = String(v.attributes?.[axis] ?? "").trim();
      if (val) (usedValues[axis] ??= new Set()).add(val.toLowerCase());
    }
  }
  const attributes = (p.attributes ?? [])
    .filter((a: any) => domAxes.has(a?.name))
    .map((a: any) => ({
      name: a.name,
      options: (a.options ?? []).filter((o: string) =>
        usedValues[a.name]?.has(String(o).trim().toLowerCase()),
      ),
    }))
    .filter((a: any) => a.options.length > 0);
  // Strip non-dominant axes off the kept variations so matching stays exact.
  const variations = kept.map((v: any) => {
    const attrs: Record<string, string> = {};
    for (const axis of domAxes) {
      const val = String(v.attributes?.[axis] ?? "").trim();
      if (val) attrs[axis] = val;
    }
    return { ...v, attributes: attrs };
  });
  if (attributes.length === 0) return p;
  return { ...p, attributes, variations } as T;
}