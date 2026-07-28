// Routes WooCommerce backend image URLs through our edge function so the
// origin host's hotlink/403 protection doesn't blank out product tiles.
const PROXIED_HOSTS = new Set([
  "backendpartyplanetbrandon.com",
  "www.backendpartyplanetbrandon.com",
]);

const PROXY_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/image-proxy`;

export function proxifyImageUrl(src?: string | null): string | undefined {
  if (!src) return src ?? undefined;
  try {
    const u = new URL(src, window.location.origin);
    if (!PROXIED_HOSTS.has(u.hostname)) return src;
    return `${PROXY_BASE}?url=${encodeURIComponent(u.toString())}`;
  } catch {
    return src;
  }
}