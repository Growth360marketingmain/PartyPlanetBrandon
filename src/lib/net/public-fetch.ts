/**
 * Read-only storefront lookups (product lists, filters, options, slots).
 *
 * These endpoints are public, so requests carry no custom headers. That makes
 * them "simple" browser requests: the browser skips the extra preflight
 * (OPTIONS) round-trip, which otherwise doubles the backend function calls.
 *
 * Automated traffic that brings the store no customers (AI-training and SEO
 * crawlers, scraping tools, headless browsers) gets an empty result without
 * contacting the backend. Search engines, shopping/ads checkers, social
 * previews, AI search assistants and shoppers are unaffected.
 *
 * Keep these lists identical to supabase/functions/_shared/crawlers.ts
 * (public-fetch.test.ts checks it).
 */
export const ALLOWED_BOTS =
  /googlebot|google-inspectiontool|storebot-google|adsbot-google|mediapartners-google|googleother|google-read-aloud|bingbot|bingpreview|msnbot|adidxbot|duckduckbot|applebot|yahoo! slurp|facebookexternalhit|facebookcatalog|meta-externalfetcher|twitterbot|linkedinbot|pinterest|slackbot|discordbot|whatsapp|telegrambot|oai-searchbot|chatgpt-user|perplexitybot|perplexity-user|claude-searchbot|claude-user|chrome-lighthouse/i;

export const BLOCKED_BOTS = new RegExp(
  [
    // AI training / bulk data crawlers
    "bytespider", "bytedance", "gptbot", "ccbot", "claudebot", "claude-web", "anthropic-ai",
    "amazonbot", "meta-externalagent", "cohere-ai", "diffbot", "imagesiftbot", "omgili",
    "timpibot", "velenpublicwebcrawler", "ai2bot", "youbot", "petalbot", "aspiegelbot",
    // Foreign search engines with no local shoppers
    "baiduspider", "yandex", "sogou", "360spider", "yisouspider", "seznambot", "naver", "coccocbot",
    // SEO / marketing scrapers
    "ahrefsbot", "semrushbot", "mj12bot", "dotbot", "dataforseobot", "blexbot", "serpstatbot",
    "seokicks", "megaindex", "barkrowler", "zoominfobot", "mauibot", "rogerbot", "screaming frog",
    "sistrix", "linkpadbot", "awariobot", "brandverity", "turnitinbot", "censysinspect", "expanse",
    // Scraping tools, HTTP libraries and headless browsers
    "scrapy", "python-requests", "python-urllib", "python-httpx", "aiohttp", "httpx",
    "go-http-client", "java/", "okhttp", "apache-httpclient", "libwww-perl", "wget", "curl/",
    "node-fetch", "axios/", "undici", "got \\(", "headlesschrome", "phantomjs", "puppeteer",
    "selenium", "zgrab", "masscan", "nmap",
  ].join("|"),
  "i",
);

export function isBlockedCrawler(ua: string = typeof navigator !== "undefined" ? navigator.userAgent : ""): boolean {
  const s = (ua ?? "").trim();
  if (!s) return false; // server-side check handles missing identities
  if (ALLOWED_BOTS.test(s)) return false;
  return BLOCKED_BOTS.test(s);
}

/**
 * Bumped when live store updates arrive so the next lookups skip any copy the
 * browser kept (responses are browser-cacheable for about a minute).
 */
let freshnessEpoch = 0;
export function markPublicDataStale(now: number = Date.now()): void {
  freshnessEpoch = now;
}
export function withFreshness(url: string): string {
  if (!freshnessEpoch) return url;
  return `${url}${url.includes("?") ? "&" : "?"}_v=${freshnessEpoch}`;
}

/** All product lookups use Cloudflare, including preview: an Origin header
 * is not proof of country, so there is no preview-origin bypass at the backend.
 * Other public functions (e.g. delivery slots) stay on Lovable Cloud.
 */
export const STOREFRONT_GATE_LIVE = true;
export const GATED_FUNCTIONS = ["products-list", "category-facets", "search-meta", "product-variations"];
export const STOREFRONT_GATE_URL = "https://storefront-gate.partyplanetbrandon.workers.dev/storefront-api";
export function publicFunctionBase(name: string, gateLive: boolean = STOREFRONT_GATE_LIVE): string {
  if (gateLive && GATED_FUNCTIONS.includes(name)) return `${STOREFRONT_GATE_URL}/${name}`;
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`;
}

export function publicFunctionUrl(name: string, query = ""): string {
  const base = publicFunctionBase(name);
  return query ? `${base}?${query.replace(/^\?/, "")}` : base;
}

/** GET a public backend function without triggering a preflight. */
export function publicGet(url: string, init: { signal?: AbortSignal } = {}): Promise<Response> {
  if (isBlockedCrawler()) {
    return Promise.resolve(
      new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
  }
  return fetch(withFreshness(url), { method: "GET", signal: init.signal });
}
