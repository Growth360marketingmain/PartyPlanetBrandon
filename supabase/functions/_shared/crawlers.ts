// Automated traffic that brings the store no customers: AI-training and SEO
// crawlers, scraping tools, headless browsers and scripts with no browser
// identity. They get a tiny empty response before any database work.
//
// Search engines, shopping/ads checkers, social link previews and AI search
// assistants that can send shoppers stay allowed (ALLOWED wins every time).
//
// Keep this list identical to src/lib/net/public-fetch.ts (a test checks it).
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

export function isBlockedUserAgent(ua: string | null | undefined): boolean {
  const s = (ua ?? "").trim();
  // Real browsers always identify themselves.
  if (!s) return true;
  if (ALLOWED_BOTS.test(s)) return false;
  return BLOCKED_BOTS.test(s);
}

/**
 * Every browser attaches Origin (and usually Sec-Fetch-Site / Referer) to the
 * storefront's cross-site lookups. Scripts that copy a browser name but send
 * none of them are scrapers: they caused most product-list and search database
 * work while bringing no shoppers.
 */
export function isScriptedRequest(req: Request): boolean {
  if (req.method === "OPTIONS") return false;
  const h = req.headers;
  if (h.get("origin") || h.get("sec-fetch-site") || h.get("referer")) return false;
  return !ALLOWED_BOTS.test(h.get("user-agent") ?? "");
}

export const isBlockedCrawler = (req: Request) =>
  isBlockedUserAgent(req.headers.get("user-agent")) || isScriptedRequest(req);

/** Minimal response for blocked automated traffic (no database work, ~2 bytes). */
export const blockedCrawlerResponse = (cors: Record<string, string>) =>
  new Response("{}", {
    status: 403,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" },
  });
