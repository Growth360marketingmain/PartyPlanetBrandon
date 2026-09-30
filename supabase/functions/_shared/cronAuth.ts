import { requireAdmin } from "./adminAuth.ts";

const norm = (v: string | null | undefined) => (v ?? "").trim();

/** True when the request carries a valid internal sync secret or service-role bearer. */
export function isTrustedInternalCall(req: Request): boolean {
  const provided = norm(req.headers.get("x-sync-secret"));
  const s1 = norm(Deno.env.get("WOO_SYNC_SECRET"));
  const s2 = norm(Deno.env.get("WOO_SYNC_SECRET_V2"));
  if (provided && ((s1 && provided === s1) || (s2 && provided === s2))) return true;
  const svc = norm(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  const auth = norm(req.headers.get("Authorization"));
  return !!svc && auth === `Bearer ${svc}`;
}

/** Allow scheduler/internal callers or signed-in admins; otherwise returns an error Response. */
export async function requireCronOrAdmin(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<Response | null> {
  if (isTrustedInternalCall(req)) return null;
  const r = await requireAdmin(req, corsHeaders);
  return r instanceof Response ? r : null;
}
