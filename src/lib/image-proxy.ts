// Product images are served directly from the store's media host — no more
// routing through the /functions/v1/image-proxy edge function, so every image
// load is a plain browser request with zero edge invocations or egress.
//
// Two things still need handling:
// 1. Legacy product records point /wp-content/ URLs at the storefront domain
//    even though the files live on the WordPress backend — rewrite those.
// 2. The origin host's hotlink protection can refuse browser requests. When
//    that happens callers fall back to Jetpack Photon (i0.wp.com), the free
//    WordPress.com CDN that mirrors every /wp-content/ file — still no edge
//    function involved.

const REWRITE_TO_BACKEND = new Set([
  "partyplanetbrandon.com",
  "www.partyplanetbrandon.com",
]);

const IMAGE_HOSTS = new Set([
  ...REWRITE_TO_BACKEND,
  "backendpartyplanetbrandon.com",
  "www.backendpartyplanetbrandon.com",
]);

/** Resolve an image URL to its direct origin URL (legacy rewrites applied). */
export function proxifyImageUrl(src?: string | null): string | undefined {
  if (!src) return src ?? undefined;
  try {
    const u = new URL(src, window.location.origin);
    if (REWRITE_TO_BACKEND.has(u.hostname) && u.pathname.startsWith("/wp-content/")) {
      u.hostname = "backendpartyplanetbrandon.com";
    }
    return u.toString();
  } catch {
    return src;
  }
}

/**
 * Free WordPress.com CDN mirror used when the origin host refuses the browser
 * request. Only meaningful for store /wp-content/ images.
 */
export function imageFallbackUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  try {
    const u = new URL(src, window.location.origin);
    if (!IMAGE_HOSTS.has(u.hostname) || !u.pathname.startsWith("/wp-content/")) {
      return undefined;
    }
    return `https://i0.wp.com/${u.host}${u.pathname}${u.search}`;
  } catch {
    return undefined;
  }
}

/**
 * Resized copy from the WordPress.com CDN (CORS-enabled, so pixels can be read
 * for colour sampling). Returns undefined for non-store images.
 */
export function photonUrl(src?: string | null, width = 600): string | undefined {
  const base = imageFallbackUrl(proxifyImageUrl(src));
  if (!base) return undefined;
  const u = new URL(base);
  u.searchParams.set("w", String(width));
  return u.toString();
}
