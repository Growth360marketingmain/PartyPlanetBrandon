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

    // Race the origin against Jetpack Photon (i0.wp.com), which mirrors the
    // file on a CDN. The origin blocks datacenter IPs with 403 and
    // intermittently returns 5xx, so waiting for it to fail before trying
    // Photon doubled the latency of every cold image. Whichever succeeds
    // first wins; prefer the origin if both succeed at the same time.
    const photonUrl = `https://i0.wp.com/${parsed.hostname}${parsed.pathname}${parsed.search}`;
    const tryFetch = async (u: string): Promise<Response | null> => {
      try {
        const r = await fetch(u, { headers: browserHeaders });
        return r.ok && r.body ? r : null;
      } catch {
        return null;
      }
    };

    const originPromise = tryFetch(parsed.toString());
    const photonPromise = tryFetch(photonUrl);

    let upstream: Response | null = await Promise.race([
      originPromise,
      photonPromise.then((r) => r ?? new Promise<Response | null>((res) => originPromise.then(res))),
    ]);

    // If the race winner failed, wait for the other source.
    if (!upstream) {
      upstream = (await originPromise) ?? (await photonPromise);
    }

    if (!upstream) {
      upstream = new Response(null, { status: 502 });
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
        'Cache-Control': 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400, immutable',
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