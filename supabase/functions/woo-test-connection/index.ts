import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireAdmin } from "../_shared/adminAuth.ts";

// Reject private/link-local/loopback/metadata hosts to prevent SSRF.
function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  // IPv6 loopback / link-local / unique local
  if (h === '::1' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) return true;
  // IPv4 numeric checks
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [parseInt(m[1], 10), parseInt(m[2], 10)];
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 0) return true;
  }
  // AWS/GCP/Azure metadata hostnames
  if (h === 'metadata.google.internal' || h === 'metadata') return true;
  return false;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const adminCheck = await requireAdmin(req, corsHeaders);
    if (adminCheck instanceof Response) return adminCheck;

    const { storeUrl, consumerKey, consumerSecret } = await req.json();
    if (typeof storeUrl !== 'string' || typeof consumerKey !== 'string' || typeof consumerSecret !== 'string') {
      return json({ ok: false, error: 'storeUrl, consumerKey, consumerSecret are required strings' }, 400);
    }
    const cleanUrl = storeUrl.trim().replace(/\/+$/, '');
    if (!/^https:\/\//i.test(cleanUrl)) {
      return json({ ok: false, error: 'storeUrl must start with https://' }, 400);
    }
    let parsed: URL;
    try { parsed = new URL(cleanUrl); } catch {
      return json({ ok: false, error: 'storeUrl is not a valid URL' }, 400);
    }
    if (isBlockedHost(parsed.hostname)) {
      return json({ ok: false, error: 'storeUrl host is not allowed' }, 400);
    }
    // Only the store's own configured WooCommerce host may be tested.
    const configured = (Deno.env.get('WOO_STORE_URL') ?? '').trim();
    let allowedHost = '';
    try { allowedHost = new URL(configured).hostname.toLowerCase(); } catch {}
    if (!allowedHost || parsed.hostname.toLowerCase() !== allowedHost) {
      return json({ ok: false, error: 'storeUrl must be the store\'s configured WooCommerce address' }, 400);
    }
    if (consumerKey.length < 10 || consumerSecret.length < 10) {
      return json({ ok: false, error: 'Consumer key/secret look too short' }, 400);
    }

    const basicAuth = 'Basic ' + btoa(`${consumerKey}:${consumerSecret}`);
    const endpoint = `${cleanUrl}/wp-json/wc/v3/products?per_page=1`;
    const res = await fetch(endpoint, { headers: { Authorization: basicAuth }, redirect: 'manual' });
    const text = await res.text();
    if (!res.ok) {
      return json({ ok: false, status: res.status, error: `Store responded with status ${res.status}` }, 200);
    }
    let count = 0;
    try { count = JSON.parse(text).length ?? 0; } catch {}
    const total = res.headers.get('x-wp-total');
    return json({ ok: true, sampleCount: count, totalProducts: total ? Number(total) : null, storeUrl: cleanUrl });
  } catch (e) {
    return json({ ok: false, error: String(e?.message ?? e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}