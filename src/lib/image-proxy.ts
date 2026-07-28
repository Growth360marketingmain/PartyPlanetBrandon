// Routes WooCommerce backend image URLs through our edge function so the
// origin host's hotlink/403 protection doesn't blank out product tiles.
const PROXIED_HOSTS = new Set([
  "backendpartyplanetbrandon.com",
  "www.backendpartyplanetbrandon.com",
]);

// Some legacy product records point image URLs at the storefront domain even
// though the files actually live on the WordPress backend. Rewrite those to
// the backend host so the proxy can fetch them.
const REWRITE_TO_BACKEND = new Set([
  "partyplanetbrandon.com",
  "www.partyplanetbrandon.com",
]);

const PROXY_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/image-proxy`;

export function proxifyImageUrl(src?: string | null): string | undefined {
  if (!src) return src ?? undefined;
  try {
    const u = new URL(src, window.location.origin);
    if (REWRITE_TO_BACKEND.has(u.hostname) && u.pathname.startsWith("/wp-content/")) {
      u.hostname = "backendpartyplanetbrandon.com";
    }
    if (!PROXIED_HOSTS.has(u.hostname)) return src;
    return `${PROXY_BASE}?url=${encodeURIComponent(u.toString())}`;
  } catch {
    return src;
  }
}