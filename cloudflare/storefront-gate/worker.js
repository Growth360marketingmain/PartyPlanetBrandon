// Cloudflare Worker: storefront-gate.partyplanetbrandon.workers.dev/storefront-api/*.
// It is the only door to the shop's public product lookups: Cloudflare tells
// it the visitor's real country (callers cannot fake it), US visitors and
// verified search/social bots are passed to the backend with a private pass,
// everyone else gets a tiny empty answer and never reaches the backend.
//
// Keep ALLOWED_BOTS identical to supabase/functions/_shared/crawlers.ts
// (public-fetch.test.ts checks it). Deployed copy: Workers script
// "storefront-gate"; its GATE_SECRET must hash to GATE_HASH in
// supabase/functions/_shared/storefrontGate.ts.
export const ALLOWED_BOTS =
  /googlebot|google-inspectiontool|storebot-google|adsbot-google|mediapartners-google|googleother|google-read-aloud|bingbot|bingpreview|msnbot|adidxbot|duckduckbot|applebot|yahoo! slurp|facebookexternalhit|facebookcatalog|meta-externalfetcher|twitterbot|linkedinbot|pinterest|slackbot|discordbot|whatsapp|telegrambot|oai-searchbot|chatgpt-user|perplexitybot|perplexity-user|claude-searchbot|claude-user|chrome-lighthouse/i;

export const GATED_FUNCTIONS = ["products-list", "category-facets", "search-meta", "product-variations"];
const UPSTREAM = "https://reqbruiygikwbtduuxpw.supabase.co/functions/v1/";
const FORWARDED = ["user-agent", "origin", "referer", "sec-fetch-site", "accept", "accept-language"];

/** Which backend lookup a path names, or null when it is not one of ours. */
export function gatedFunction(pathname) {
  const m = /^\/storefront-api\/([a-z-]+)\/?$/.exec(pathname);
  return m && GATED_FUNCTIONS.includes(m[1]) ? m[1] : null;
}

/**
 * country and verifiedBot come from Cloudflare's own request data, never from
 * headers. A bot name alone is not enough outside the US: it must be verified.
 */
export function allowsVisitor({ country, verifiedBot, userAgent }) {
  if (country === "US") return true;
  return verifiedBot === true && ALLOWED_BOTS.test(userAgent || "");
}

const json = (status, cache) =>
  new Response(JSON.stringify(status === 403 ? { error: "Product shopping is available to US visitors.", countryRestricted: true } : {}), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": cache, "Access-Control-Allow-Origin": "*" },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const fn = gatedFunction(url.pathname);
    if (!fn) return json(404, "no-store");
    if (request.method !== "GET" && request.method !== "HEAD") return json(405, "no-store");

    const cf = request.cf || {};
    const verifiedBot = Boolean(cf.verifiedBotCategory) || cf.botManagement?.verifiedBot === true;
    const userAgent = request.headers.get("user-agent") || "";
    if (!allowsVisitor({ country: cf.country, verifiedBot, userAgent })) {
      return json(403, "private, max-age=300");
    }

    const headers = new Headers({ "x-storefront-gate": env.GATE_SECRET });
    for (const name of FORWARDED) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const upstream = await fetch(UPSTREAM + fn + url.search, { method: request.method, headers });
    const response = new Response(upstream.body, upstream);
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Vary", "Origin");
    return response;
  },
};
