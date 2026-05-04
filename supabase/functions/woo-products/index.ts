// Edge function: proxies WooCommerce Store API products with caching.
// GET /functions/v1/woo-products?category=<slug|id>&per_page=10&page=1
//   - category=<slug|id>            single Woo category (legacy / direct)
//   - editorial=<slug>              fan-out across multiple Woo aliases
//   - editorial=uncategorized       products with no top-level cat match
//   - editorial_for=<slug>          when set with editorial=uncategorized,
//                                   only return uncategorized products whose
//                                   name/description matches that section
//   -> { products: WooProduct[], total: number, totalPages: number, cached: boolean, fetchedAt: number }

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

// --- Editorial routing config (kept in sync with src/config/categoryRouting.ts) ---
const EDITORIAL_TO_WOO: Record<string, string[]> = {
  balloons: [
    "balloons", "balloon-accessories", "balloon-kits", "balloon-numbers-toppers",
    "balloon-shapes-bouquet", "balloon-weights", "balloon-weights-bouquet",
    "birthday-balloons", "bouquets", "graduation-balloons", "airloonz-airwalker",
    "5-inch", "11-inch", "17-inch", "24-inch", "36-inch", "260q", "deluxe",
  ],
  birthdays: [
    "birthdays", "avengers", "baby-shark", "barbie", "batman", "bluey",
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
  ],
  "themes-occasions": [
    "baby-shower", "bachelorette", "casino", "college", "disco", "decades",
    "1920s", "20s", "70s", "80s", "80s-decades", "90s", "90s-decades",
    "baseball", "basketball", "fishing",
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

// 5-minute in-memory cache per (category|per_page|page) key.
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; payload: unknown }>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const category = url.searchParams.get("category")?.trim() ?? "";
    const editorial = url.searchParams.get("editorial")?.trim() ?? "";
    const editorialFor = url.searchParams.get("editorial_for")?.trim() ?? "";
    const perPageRaw = Number(url.searchParams.get("per_page") ?? "10");
    const per_page = Math.min(Math.max(Number.isFinite(perPageRaw) ? perPageRaw : 10, 1), 100);
    const pageRaw = Number(url.searchParams.get("page") ?? "1");
    const page = Math.max(Number.isFinite(pageRaw) ? pageRaw : 1, 1);
    const force = url.searchParams.get("refresh") === "1";

    const cacheKey = `${editorial}|${editorialFor}|${category}|${per_page}|${page}`;
    const hit = cache.get(cacheKey);
    if (!force && hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return json({ ...(hit.payload as object), cached: true });
    }

    const rawStoreUrl = (Deno.env.get("WOO_STORE_URL") ?? "").trim();
    let storeOrigin = "";
    try {
      storeOrigin = new URL(rawStoreUrl).origin;
    } catch { /* noop */ }
    if (!storeOrigin) {
      return json({ error: "WOO_STORE_URL is not configured", products: [] }, 500);
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "LovableStorefront/1.0 (+edge-function)",
    };
    const ck = Deno.env.get("WOO_CONSUMER_KEY");
    const cs = Deno.env.get("WOO_CONSUMER_SECRET");
    if (ck && cs) headers.Authorization = `Basic ${btoa(`${ck}:${cs}`)}`;

    // --- Editorial fan-out path ---------------------------------------------
    if (editorial) {
      if (editorial === "uncategorized") {
        const payload = await fetchUncategorized(
          storeOrigin,
          headers,
          per_page,
          editorialFor || null,
        );
        cache.set(cacheKey, { at: Date.now(), payload });
        return json(payload);
      }
      const aliases = EDITORIAL_TO_WOO[editorial] ?? [];
      if (aliases.length === 0) {
        return json({ error: `Unknown editorial slug: ${editorial}`, products: [] }, 404);
      }
      const payload = await fetchEditorial(
        storeOrigin,
        headers,
        aliases,
        per_page,
        editorial,
      );
      cache.set(cacheKey, { at: Date.now(), payload });
      return json(payload);
    }

    // Build query — Store API accepts `category` as a numeric id list.
    // If a slug was passed, resolve to id first via the categories endpoint.
    let categoryParam = "";
    if (category) {
      const asNum = Number(category);
      if (Number.isFinite(asNum) && asNum > 0) {
        categoryParam = `&category=${asNum}`;
      } else {
        const id = await resolveCategoryId(storeOrigin, category);
        if (!id) {
          return json({ error: `Category not found: ${category}`, products: [] }, 404);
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
      const text = await res.text().catch(() => "");
      return json(
        {
          error: `WooCommerce request failed [${res.status}]`,
          contentType: ct,
          detail: text.slice(0, 300),
          products: [],
        },
        502,
      );
    }

    const total = Number(res.headers.get("x-wp-total") ?? "0");
    const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
    const raw = (await res.json()) as Array<Record<string, unknown>>;
    const products: WooProduct[] = raw.map(normalize);

    const payload = {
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
    return json({ error: message, products: [] }, 500);
  }
});

// --- helpers ---

const catIdCache = new Map<string, number>();
async function resolveCategoryId(storeOrigin: string, slug: string): Promise<number | null> {
  const key = slug.toLowerCase();
  if (catIdCache.has(key)) return catIdCache.get(key)!;
  const url =
    `${storeOrigin}/?rest_route=/wc/store/v1/products/categories&slug=${encodeURIComponent(slug)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return null;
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
) {
  // Resolve every alias slug to its Woo id (in parallel; cached).
  const ids = (
    await Promise.all(aliases.map((s) => resolveCategoryId(storeOrigin, s)))
  ).filter((x): x is number => typeof x === "number" && x > 0);

  // Fetch each category page (limited per_page each) in parallel, dedupe by id.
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

  // Auto-route Uncategorized: any product in the "uncategorized" Woo bucket
  // that matches this editorial section by keyword rules (or alias name in
  // its title/description) is folded in here so nothing gets stranded.
  try {
    const rescued = await fetchUncategorizedForEditorial(
      storeOrigin,
      headers,
      editorial,
      aliases,
    );
    for (const p of rescued) {
      if (!p.id || seen.has(p.id)) continue;
      seen.add(p.id);
      merged.push(p);
    }
  } catch (e) {
    console.warn("uncategorized rescue failed", e);
  }

  // Sort by review_count then average_rating as a popularity proxy.
  merged.sort((a, b) => {
    const rc = (b.review_count ?? 0) - (a.review_count ?? 0);
    if (rc !== 0) return rc;
    return Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0);
  });

  const products = merged.slice(0, per_page);
  return {
    products,
    total: merged.length,
    totalPages: 1,
    page: 1,
    per_page,
    fetchedAt: Date.now(),
    cached: false,
  };
}

// Pulls the Woo "uncategorized" bucket once, classifies each product, and
// returns those that belong in the given editorial section. Results are
// memoised at the module level for the cache TTL window.
const uncatPoolCache: { at: number; products: WooProduct[] } = { at: 0, products: [] };
async function getUncategorizedPool(
  storeOrigin: string,
  headers: Record<string, string>,
): Promise<WooProduct[]> {
  if (Date.now() - uncatPoolCache.at < CACHE_TTL_MS && uncatPoolCache.products.length) {
    return uncatPoolCache.products;
  }
  const id = await resolveCategoryId(storeOrigin, "uncategorized");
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
) {
  const id = await resolveCategoryId(storeOrigin, "uncategorized");
  if (!id) {
    return { products: [], total: 0, totalPages: 0, page: 1, per_page, fetchedAt: Date.now(), cached: false };
  }
  // Pull the first 100 uncategorized products to classify locally.
  const endpoint =
    `${storeOrigin}/?rest_route=/wc/store/v1/products` +
    `&per_page=100&orderby=popularity&order=desc&category=${id}`;
  const res = await fetch(endpoint, { headers });
  const ct = res.headers.get("content-type") ?? "";
  if (!res.ok || !ct.includes("application/json")) {
    return { products: [], total: 0, totalPages: 0, page: 1, per_page, fetchedAt: Date.now(), cached: false };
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