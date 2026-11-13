/**
 * Read-only storefront lookups (product lists, filters, options, slots).
 *
 * These endpoints are public, so requests carry no custom headers. That makes
 * them "simple" browser requests: the browser skips the extra preflight
 * (OPTIONS) round-trip, which otherwise doubles the backend function calls.
 *
 * Crawlers that bring the store no customers (TikTok's Bytespider, Baidu) get
 * an empty result without contacting the backend. Google, Bing, social
 * previews and shoppers are unaffected.
 */
const BLOCKED_CRAWLERS = /bytespider|bytedance|baiduspider/i;

export function isBlockedCrawler(ua: string = typeof navigator !== "undefined" ? navigator.userAgent : ""): boolean {
  return BLOCKED_CRAWLERS.test(ua);
}

export function publicFunctionUrl(name: string, query = ""): string {
  const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`;
  return query ? `${base}?${query.replace(/^\?/, "")}` : base;
}

/** GET a public backend function without triggering a preflight. */
export function publicGet(url: string, init: { signal?: AbortSignal } = {}): Promise<Response> {
  if (isBlockedCrawler()) {
    return Promise.resolve(
      new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
  }
  return fetch(url, { method: "GET", signal: init.signal });
}
