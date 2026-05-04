const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

type WooImage = { src: string; alt?: string };
type WooPrices = {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
};
type WooProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  on_sale: boolean;
  is_in_stock: boolean;
  short_description?: string;
  prices: WooPrices | null;
  images: WooImage[];
  average_rating?: string;
  review_count?: number;
  categories?: Array<{ id: number; name: string; slug: string }>;
};

type ProductPayload = {
  products: WooProduct[];
  total: number;
  totalPages: number;
  page: number;
  per_page: number;
  fetchedAt: number;
  cached: boolean;
  fallback?: boolean;
  stale?: boolean;
  error?: string;
  detail?: string;
  contentType?: string;
  sourceStatus?: number;
};

const EDITORIAL_TO_WOO: Record<string, string[]> = {
  balloons: [
    "balloons", "balloon-accessories", "balloon-kits", "balloon-numbers-toppers",
    "balloon-shapes-bouquet", "balloon-weights", "balloon-weights-bouquet",
    "birthday-balloons", "bouquets", "graduation-balloons", "airloonz-airwalker",
    "5-inch", "11-inch", "17-inch", "24-inch", "36-inch", "260q", "deluxe",
    "latex", "mylar", "shapes", "heart", "jumbo-plus",
  ],
  birthdays: [
    "birthdays", "sonic", "avengers", "baby-shark", "barbie", "batman", "bluey",
    "building-blocks", "cars", "coco-melon", "construction", "disney-princess",
    "encanto", "dr-seuss", "cartoon-characters", "dc", "babies", "boys",
    "16th", "18th", "21st", "30th", "40th", "50th", "60th", "70th", "80th",
    "90th", "100th",
  ],
  costumes: [
    "costumes", "accessories", "beach-tropical-costumes",
    "fantasy-fairy-angel-witch", "clowns", "animals", "demons", "army",
    "airforce", "coast-guard",
  ],
  seasonal: [
    "christmas", "christmas-seasonal", "easter", "fall", "fathers-day",
    "fiesta", "breast-cancer",
  ],
  "party-supplies": [
    "candles", "candy", "favor-bags", "beads", "buttons", "curtains", "catering",
    "wrapping-paper", "gift-wrap", "plates", "napkins", "cups", "tableware",
  ],
  "themes-occasions": [
    "baby-shower", "bachelorette", "casino", "college", "disco", "decades",
    "1920s", "20s", "70s", "80s", "80s-decades", "90s", "90s-decades",
    "baseball", "basketball", "fishing",
    "retirement", "graduation", "anniversary", "gender-reveal",
  ],
  "custom-printing": ["custom-printing"],
};

const KEYWORD_RULES: Array<{ editorial: string; patterns: RegExp[] }> = [
  { editorial: "balloons", patterns: [/\bballoon/i, /\bmylar\b/i, /\blatex\b/i, /\bfoil\b/i, /\bhelium\b/i, /\bbouquet/i] },
  { editorial: "costumes", patterns: [/\bcostume/i, /\bwig\b/i, /\bmask\b/i, /\bcape\b/i] },
  { editorial: "seasonal", patterns: [/\bhalloween/i, /\bchristmas\b/i, /\bxmas\b/i, /\beaster\b/i, /\bvalentine/i, /\b4th of july\b/i, /\bthanksgiving\b/i, /\bpumpkin\b/i, /\bsanta\b/i] },
  { editorial: "birthdays", patterns: [/\bbirthday/i, /\bcake topper\b/i, /\bnumber candle/i] },
  { editorial: "party-supplies", patterns: [/\bplate(s)?\b/i, /\bnapkin/i, /\bcup(s)?\b/i, /\btableware/i, /\bfavor/i, /\bcandle/i, /\bcandy/i, /\bgift bag/i, /\bstreamer/i, /\bconfetti/i] },
  { editorial: "themes-occasions", patterns: [/\bbaby shower/i, /\bbachelorette/i, /\bgraduation/i, /\bgender reveal/i, /\bretirement/i, /\banniversary/i, /\bcasino\b/i] },
];

function classifyByKeywords(haystack: string): string | null {
  for (const { editorial, patterns } of KEYWORD_RULES) {
    if (patterns.some((re) => re.test(haystack))) return editorial;
  }
  return null;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; payload: ProductPayload }>();
const catIdCache = new Map<string, number>();
const uncatPoolCache: { at: number; products: WooProduct[] } = { at: 0, products: [] };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category")?.trim() ?? "";
    const editorial = url.searchParams.get("editorial")?.trim() ?? "";
    const editorialFor = url.searchParams.get("editorial_for")?.trim() ?? "";
    const slug = url.searchParams.get("slug")?.trim() ?? "";
    const perPageRaw = Number(url.searchParams.get("per_page") ?? "10");
    const per_page = Math.min(Math.max(Number.isFinite(perPageRaw) ? perPageRaw : 10, 1), 100);
    const pageRaw = Number(url.searchParams.get("page") ?? "1");
    const page = Math.max(Number.isFinite(pageRaw) ? pageRaw : 1, 1);
    const force = url.searchParams.get("refresh") === "1";

    const cacheKey = `${editorial}|${editorialFor}|${category}|${per_page}|${page}`;
    const hit = cache.get(cacheKey);
    if (!force && hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return json({ ...hit.payload, cached: true });
    }

    const storeOrigin = getStoreOrigin((Deno.env.get("WOO_STORE_URL") ?? "").trim());
    if (!storeOrigin) {
      return json(buildFallback({ category, editorial, per_page, page, error: "WOO_STORE_URL is not configured" }));
    }

    const headers = buildWooHeaders();

    if (slug) {
      const endpoint =
        `${storeOrigin}/?rest_route=/wc/store/v1/products&slug=${encodeURIComponent(slug)}&per_page=1`;
      const res = await fetch(endpoint, { headers });
      const ct = res.headers.get("content-type") ?? "";
      if (!res.ok || !ct.includes("application/json")) {
        const text = await safeReadText(res);
        return json(
          buildFallback({
            per_page,
            page,
            error: `WooCommerce request failed [${res.status}]`,
            detail: text.slice(0, 300),
            contentType: ct,
            sourceStatus: res.status,
          }),
        );
      }
      const raw = (await res.json()) as Array<Record<string, unknown>>;
      const products = raw.map(normalize);
      const payload: ProductPayload = {
        products,
        total: products.length,
        totalPages: 1,
        page: 1,
        per_page,
        fetchedAt: Date.now(),
        cached: false,
      };
      cache.set(cacheKey, { at: Date.now(), payload });
      return json(payload);
    }

    if (editorial) {
      if (editorial === "uncategorized") {
        const payload = await fetchUncategorized(storeOrigin, headers, per_page, editorialFor || null);
        cache.set(cacheKey, { at: Date.now(), payload });
        return json(payload);
      }

      const aliases = EDITORIAL_TO_WOO[editorial] ?? [];
      if (aliases.length === 0) {
        const payload = buildFallback({ editorial, per_page, page, error: `Unknown editorial slug: ${editorial}` });
        cache.set(cacheKey, { at: Date.now(), payload });
        return json(payload);
      }

      const payload = await fetchEditorial(storeOrigin, headers, aliases, per_page, editorial);
      cache.set(cacheKey, { at: Date.now(), payload });
      return json(payload);
    }

    let categoryParam = "";
    if (category) {
      const asNum = Number(category);
      if (Number.isFinite(asNum) && asNum > 0) {
        categoryParam = `&category=${asNum}`;
      } else {
        const id = await resolveCategoryId(storeOrigin, headers, category);
        if (!id) {
          const payload = buildFallback({
            category,
            per_page,
            page,
            error: `Category not found: ${category}`,
            detail: "Category slug missing or unavailable in Woo staging.",
          });
          cache.set(cacheKey, { at: Date.now(), payload });
          return json(payload);
        }
        categoryParam = `&category=${id}`;
      }
    }

    const endpoint =
      `${storeOrigin}/?rest_route=/wc/store/v1/products` +
      `&per_page=${per_page}&page=${page}&orderby=popularity&order=desc${categoryParam}`;

    const res = await fetch(endpoint, { headers });
    const ct = res.headers.get("content-type") ?? "";
    if (!res.ok || !ct.includes("application/json")) {
      const text = await safeReadText(res);
      return json(
        buildFallback({
          category,
          editorial,
          per_page,
          page,
          error: `WooCommerce request failed [${res.status}]`,
          detail: text.slice(0, 300),
          contentType: ct,
          sourceStatus: res.status,
        }),
      );
    }

    const total = Number(res.headers.get("x-wp-total") ?? "0");
    const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
    const raw = (await res.json()) as Array<Record<string, unknown>>;
    const products: WooProduct[] = raw.map(normalize);

    const payload: ProductPayload = {
      products,
      total,
      totalPages,
      page,
      per_page,
      fetchedAt: Date.now(),
      cached: false,
    };
    cache.set(cacheKey, { at: Date.now(), payload });
    return json(payload);
  } catch (err) {
    console.error("woo-products error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return json(buildFallback({ error: message }));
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
  if (ck && cs) headers.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;
  return headers;
}

async function safeReadText(res: Response) {
  return await res.text().catch(() => "");
}

function buildFallback(opts: {
  category?: string;
  editorial?: string;
  per_page?: number;
  page?: number;
  error?: string;
  detail?: string;
  contentType?: string;
  sourceStatus?: number;
}): ProductPayload {
  const { category = "", editorial = "", per_page = 10, page = 1, error, detail, contentType, sourceStatus } = opts;
  const stalePayload = getBestStalePayload({ category, editorial, per_page, page });
  return {
    ...stalePayload,
    cached: false,
    fallback: true,
    stale: stalePayload.products.length > 0,
    error,
    detail,
    contentType,
    sourceStatus,
  };
}

function getBestStalePayload(opts: {
  category?: string;
  editorial?: string;
  per_page: number;
  page: number;
}): ProductPayload {
  const { category = "", editorial = "", per_page, page } = opts;
  const candidates = [
    `${editorial}|${""}|${category}|${per_page}|${page}`,
    `||${category}|${per_page}|${page}`,
    `${editorial}|||${per_page}|${page}`,
  ];
  for (const key of candidates) {
    const hit = cache.get(key);
    if (hit) return { ...hit.payload };
  }
  return {
    products: [],
    total: 0,
    totalPages: 1,
    page,
    per_page,
    fetchedAt: Date.now(),
    cached: false,
  };
}

async function resolveCategoryId(
  storeOrigin: string,
  headers: Record<string, string>,
  slug: string,
): Promise<number | null> {
  const key = slug.toLowerCase();
  if (catIdCache.has(key)) return catIdCache.get(key)!;

  const url =
    `${storeOrigin}/?rest_route=/wc/store/v1/products/categories&slug=${encodeURIComponent(slug)}`;
  const res = await fetch(url, { headers });
  const contentType = res.headers.get("content-type") ?? "";
  if (!res.ok || !contentType.includes("application/json")) return null;
  const data = (await res.json()) as Array<{ id: number; slug: string }>;
  const match = Array.isArray(data) ? data.find((c) => c.slug?.toLowerCase() === key) : null;
  if (match?.id) {
    catIdCache.set(key, match.id);
    return match.id;
  }
  return null;
}

async function fetchEditorial(
  storeOrigin: string,
  headers: Record<string, string>,
  aliases: string[],
  per_page: number,
  editorial: string,
): Promise<ProductPayload> {
  const ids = (
    await Promise.all(aliases.map((s) => resolveCategoryId(storeOrigin, headers, s)))
  ).filter((x): x is number => typeof x === "number" && x > 0);

  const pageSize = Math.min(per_page, 20);
  const batches = await Promise.all(
    ids.map(async (id) => {
      const endpoint =
        `${storeOrigin}/?rest_route=/wc/store/v1/products` +
        `&per_page=${pageSize}&orderby=popularity&order=desc&category=${id}`;
      const res = await fetch(endpoint, { headers });
      const ct = res.headers.get("content-type") ?? "";
      if (!res.ok || !ct.includes("application/json")) return [] as Array<Record<string, unknown>>;
      return (await res.json()) as Array<Record<string, unknown>>;
    }),
  );

  const seen = new Set<number>();
  const merged: WooProduct[] = [];
  for (const batch of batches) {
    for (const raw of batch) {
      const p = normalize(raw);
      if (!p.id || seen.has(p.id)) continue;
      seen.add(p.id);
      merged.push(p);
    }
  }

  try {
    const rescued = await fetchUncategorizedForEditorial(storeOrigin, headers, editorial, aliases);
    for (const p of rescued) {
      if (!p.id || seen.has(p.id)) continue;
      seen.add(p.id);
      merged.push(p);
    }
  } catch (e) {
    console.warn("uncategorized rescue failed", e);
  }

  merged.sort((a, b) => {
    const rc = (b.review_count ?? 0) - (a.review_count ?? 0);
    if (rc !== 0) return rc;
    return Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0);
  });

  return {
    products: merged.slice(0, per_page),
    total: merged.length,
    totalPages: 1,
    page: 1,
    per_page,
    fetchedAt: Date.now(),
    cached: false,
  };
}

async function getUncategorizedPool(
  storeOrigin: string,
  headers: Record<string, string>,
): Promise<WooProduct[]> {
  if (Date.now() - uncatPoolCache.at < CACHE_TTL_MS && uncatPoolCache.products.length) {
    return uncatPoolCache.products;
  }
  const id = await resolveCategoryId(storeOrigin, headers, "uncategorized");
  if (!id) return [];
  const endpoint =
    `${storeOrigin}/?rest_route=/wc/store/v1/products` +
    `&per_page=100&orderby=popularity&order=desc&category=${id}`;
  const res = await fetch(endpoint, { headers });
  const ct = res.headers.get("content-type") ?? "";
  if (!res.ok || !ct.includes("application/json")) return [];
  const raw = (await res.json()) as Array<Record<string, unknown>>;
  const products = raw.map(normalize);
  uncatPoolCache.at = Date.now();
  uncatPoolCache.products = products;
  return products;
}

async function fetchUncategorizedForEditorial(
  storeOrigin: string,
  headers: Record<string, string>,
  editorial: string,
  aliases: string[],
): Promise<WooProduct[]> {
  const pool = await getUncategorizedPool(storeOrigin, headers);
  if (pool.length === 0) return [];
  const aliasTokens = aliases
    .map((a) => a.replace(/-/g, " ").toLowerCase())
    .filter((a) => a.length >= 3);
  return pool.filter((p) => {
    const hay = `${p.name} ${p.short_description ?? ""}`;
    if (classifyByKeywords(hay) === editorial) return true;
    const lower = hay.toLowerCase();
    return aliasTokens.some((t) => lower.includes(t));
  });
}

async function fetchUncategorized(
  storeOrigin: string,
  headers: Record<string, string>,
  per_page: number,
  editorialFilter: string | null,
): Promise<ProductPayload> {
  const id = await resolveCategoryId(storeOrigin, headers, "uncategorized");
  if (!id) {
    return buildFallback({ editorial: editorialFilter ?? "uncategorized", per_page, page: 1, error: "Category not found: uncategorized" });
  }

  const endpoint =
    `${storeOrigin}/?rest_route=/wc/store/v1/products` +
    `&per_page=100&orderby=popularity&order=desc&category=${id}`;
  const res = await fetch(endpoint, { headers });
  const ct = res.headers.get("content-type") ?? "";
  if (!res.ok || !ct.includes("application/json")) {
    const detail = await safeReadText(res);
    return buildFallback({
      editorial: editorialFilter ?? "uncategorized",
      per_page,
      page: 1,
      error: `WooCommerce request failed [${res.status}]`,
      detail: detail.slice(0, 300),
      contentType: ct,
      sourceStatus: res.status,
    });
  }

  const raw = (await res.json()) as Array<Record<string, unknown>>;
  const all = raw.map(normalize);

  let filtered = all;
  if (editorialFilter) {
    filtered = all.filter((p) => {
      const hay = `${p.name} ${p.short_description ?? ""}`;
      return classifyByKeywords(hay) === editorialFilter;
    });
  }

  return {
    products: filtered.slice(0, per_page),
    total: filtered.length,
    totalPages: 1,
    page: 1,
    per_page,
    fetchedAt: Date.now(),
    cached: false,
  };
}

function normalize(p: Record<string, unknown>): WooProduct {
  const images = Array.isArray(p.images)
    ? (p.images as Array<Record<string, unknown>>).map((img) => ({
        src: String(img.src ?? ""),
        alt: String(img.alt ?? ""),
      }))
    : [];
  const prices = (p.prices && typeof p.prices === "object")
    ? (p.prices as WooPrices)
    : null;
  const categories = Array.isArray(p.categories)
    ? (p.categories as Array<Record<string, unknown>>).map((c) => ({
        id: Number(c.id),
        name: String(c.name ?? ""),
        slug: String(c.slug ?? ""),
      }))
    : [];
  return {
    id: Number(p.id),
    name: String(p.name ?? ""),
    slug: String(p.slug ?? ""),
    permalink: String(p.permalink ?? ""),
    type: String(p.type ?? "simple"),
    on_sale: Boolean(p.on_sale),
    is_in_stock: Boolean(p.is_in_stock),
    short_description: typeof p.short_description === "string" ? p.short_description : "",
    prices,
    images,
    average_rating: typeof p.average_rating === "string" ? p.average_rating : undefined,
    review_count: typeof p.review_count === "number" ? p.review_count : undefined,
    categories,
  };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
