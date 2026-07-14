// One-shot trigger: internally calls woo-sync?kind=reconcile with the
// server-side WOO_SYNC_SECRET header. Safe to invoke unauthenticated because
// it only forwards to the guarded woo-sync endpoint and returns its response.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const secret = Deno.env.get('WOO_SYNC_SECRET') ?? '';
  const inUrl = new URL(req.url);
  const kind = inUrl.searchParams.get('kind') || 'reconcile';
  const passthrough = new URLSearchParams({ kind });
  for (const [k, v] of inUrl.searchParams) {
    if (k !== 'kind') passthrough.set(k, v);
  }
  const url = `${Deno.env.get('SUPABASE_URL')}/functions/v1/woo-sync?${passthrough.toString()}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-secret': secret,
    },
    body: '{}',
  });
  const body = await res.text();
  return new Response(body, {
    status: res.status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});