// One-shot trigger that forwards to the guarded parity-check function using
// the server-side WOO_SYNC_SECRET. Deployed so pg_cron and admins can kick
// off a fresh check without needing the vault-stored service role token
// (which can go stale after a key rotation).
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireCronOrAdmin } from '../_shared/cronAuth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = await requireCronOrAdmin(req, corsHeaders);
  if (denied) return denied;
  let source = 'trigger';
  try {
    const body = await req.json().catch(() => ({}));
    if (typeof body?.source === 'string') source = body.source.slice(0, 64);
  } catch { /* ignore */ }
  const secret = Deno.env.get('WOO_SYNC_SECRET') ?? '';
  const url = `${Deno.env.get('SUPABASE_URL')}/functions/v1/parity-check`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-secret': secret,
    },
    body: JSON.stringify({ source, async: true }),
  });
  const text = await res.text();
  return new Response(text, {
    status: res.status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});