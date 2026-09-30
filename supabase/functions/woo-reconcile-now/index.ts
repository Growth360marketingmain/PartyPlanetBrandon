// One-shot trigger: internally calls woo-sync?kind=reconcile with the
// server-side WOO_SYNC_SECRET header. Restricted to admins and internal schedulers.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireCronOrAdmin } from '../_shared/cronAuth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = await requireCronOrAdmin(req, corsHeaders);
  if (denied) return denied;
  const secret = Deno.env.get('WOO_SYNC_SECRET') ?? '';
  const inUrl = new URL(req.url);
  const kind = inUrl.searchParams.get('kind') || 'reconcile';
  const wait = inUrl.searchParams.get('wait') === '1';
  const passthrough = new URLSearchParams({ kind });
  for (const [k, v] of inUrl.searchParams) {
    if (k !== 'kind' && k !== 'wait') passthrough.set(k, v);
  }
  const url = `${Deno.env.get('SUPABASE_URL')}/functions/v1/woo-sync?${passthrough.toString()}`;
  const doFetch = () => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-sync-secret': secret },
    body: '{}',
  });
  if (wait) {
    const res = await doFetch();
    const body = await res.text();
    return new Response(body, { status: res.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
  // Fire-and-forget: kick off the inner sync and return immediately so the
  // client can disconnect without aborting the long-running reconcile.
  // @ts-ignore EdgeRuntime is available in Supabase Edge Functions runtime
  (globalThis as any).EdgeRuntime?.waitUntil?.(doFetch().catch((e) => console.error('woo-reconcile-now background:', e)));
  return new Response(JSON.stringify({ ok: true, dispatched: kind, background: true }), {
    status: 202,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});