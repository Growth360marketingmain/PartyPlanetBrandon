import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { storeUrl, consumerKey, consumerSecret } = await req.json();
    if (typeof storeUrl !== 'string' || typeof consumerKey !== 'string' || typeof consumerSecret !== 'string') {
      return json({ ok: false, error: 'storeUrl, consumerKey, consumerSecret are required strings' }, 400);
    }
    const cleanUrl = storeUrl.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(cleanUrl)) {
      return json({ ok: false, error: 'storeUrl must start with http:// or https://' }, 400);
    }
    if (consumerKey.length < 10 || consumerSecret.length < 10) {
      return json({ ok: false, error: 'Consumer key/secret look too short' }, 400);
    }

    const auth = 'Basic ' + btoa(`${consumerKey}:${consumerSecret}`);
    const endpoint = `${cleanUrl}/wp-json/wc/v3/products?per_page=1`;
    const res = await fetch(endpoint, { headers: { Authorization: auth } });
    const text = await res.text();
    if (!res.ok) {
      return json({ ok: false, status: res.status, error: text.slice(0, 500) }, 200);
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