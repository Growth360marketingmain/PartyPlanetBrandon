// Per-caller usage limits for public endpoints that call paid services.
// deno-lint-ignore no-explicit-any
type Supa = any;

export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

async function hashKey(key: string) {
  const salt = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`rl:${salt}:${key}`));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

/** Counts one use; returns false when the caller is over the limit. Fails open on errors. */
export async function consumeRateLimit(sb: Supa, bucket: string, key: string, limit: number, windowSeconds: number) {
  try {
    const { data, error } = await sb.rpc("consume_rate_limit", {
      _bucket: bucket,
      _key_hash: await hashKey(key),
      _limit: limit,
      _window_seconds: windowSeconds,
    });
    if (error) {
      console.error(`[rateLimit] ${bucket} check failed`, error.message);
      return true;
    }
    return data !== false;
  } catch (e) {
    console.error(`[rateLimit] ${bucket} check error`, e);
    return true;
  }
}
