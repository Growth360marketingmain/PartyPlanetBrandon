// Streams product images from the WooCommerce backend to bypass hotlink/403
// protection on the origin host. Only whitelisted hosts are proxied.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const ALLOWED_HOSTS = new Set([
  'backendpartyplanetbrandon.com',
  'www.backendpartyplanetbrandon.com',
  'partyplanetbrandon.com',
  'www.partyplanetbrandon.com',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const target = url.searchParams.get('url');
  if (!target) {
    return new Response(JSON.stringify({ error: 'missing url param' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return new Response(JSON.stringify({ error: 'invalid url' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return new Response(JSON.stringify({ error: 'host not allowed' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Legacy records sometimes reference /wp-content/ on the storefront domain.
  // Rewrite those to the WordPress backend before fetching.
  if (
    (parsed.hostname === 'partyplanetbrandon.com' ||
      parsed.hostname === 'www.partyplanetbrandon.com') &&
    parsed.pathname.startsWith('/wp-content/')
  ) {
    parsed.hostname = 'backendpartyplanetbrandon.com';
  }

  try {
    const browserHeaders = {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      Referer: `${parsed.protocol}//${parsed.hostname}/`,
      Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    };

    let upstream = await fetch(parsed.toString(), { headers: browserHeaders });

    // Kinsta / WordPress hotlink protection blocks datacenter IPs with 403.
    // Fall back to Jetpack Photon (i0.wp.com), which mirrors the file and
    // is served from a CDN without the same block.
    if (upstream.status === 403) {
      const photonUrl = `https://i0.wp.com/${parsed.hostname}${parsed.pathname}${parsed.search}`;
      const photon = await fetch(photonUrl, { headers: browserHeaders });
      if (photon.ok && photon.body) {
        upstream = photon;
      }
    }

    if (!upstream.ok || !upstream.body) {
      return new Response(
        JSON.stringify({ error: 'upstream failed', status: upstream.status }),
        {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const contentType = upstream.headers.get('content-type') ?? 'image/jpeg';
    return new Response(upstream.body, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': contentType,
        // Cache aggressively at the edge and browser — images are content-addressed by URL.
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable',
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'fetch failed', message: (err as Error).message }),
      {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});