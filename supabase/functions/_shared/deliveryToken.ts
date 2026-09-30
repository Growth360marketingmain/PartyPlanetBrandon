// Signs delivery quotes so checkout can trust the fee without re-querying maps.
const enc = new TextEncoder();
const TTL_MS = 6 * 60 * 60 * 1000;

async function key() {
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return crypto.subtle.importKey("raw", enc.encode(`delivery-quote:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export async function signDeliveryQuote(priceCents: number): Promise<string> {
  const exp = Date.now() + TTL_MS;
  const payload = `${priceCents}.${exp}`;
  const sig = b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload)));
  return `${payload}.${sig}`;
}

/** Returns the verified price in cents, or null if the token is missing/invalid/expired. */
export async function verifyDeliveryQuote(token: unknown): Promise<number | null> {
  if (typeof token !== "string") return null;
  const [price, exp, sig] = token.split(".");
  if (!price || !exp || !sig) return null;
  if (!(Number(exp) > Date.now())) return null;
  const expected = b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(`${price}.${exp}`)));
  if (expected !== sig) return null;
  const cents = Number(price);
  return Number.isInteger(cents) && cents > 0 ? cents : null;
}
