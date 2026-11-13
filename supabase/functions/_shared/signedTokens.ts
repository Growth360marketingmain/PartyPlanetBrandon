// Short-lived HMAC tokens that let the server trust values it issued earlier
// (a shipping rate, a delivery hold, an order) without trusting the browser.
const enc = new TextEncoder();

const b64 = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function key(purpose: string) {
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return crypto.subtle.importKey("raw", enc.encode(`${purpose}:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

async function mac(purpose: string, value: string, exp: string) {
  return b64(await crypto.subtle.sign("HMAC", await key(purpose), enc.encode(`${value}|${exp}`)));
}

/** Token proving the server issued `value` for `purpose`; expires after ttlMs. */
export async function signValue(purpose: string, value: string, ttlMs: number): Promise<string> {
  const exp = String(Date.now() + ttlMs);
  return `${exp}.${await mac(purpose, value, exp)}`;
}

/** True only for an unexpired token issued for exactly this purpose and value. */
export async function verifyValue(purpose: string, value: string, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || token.length > 200) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return (await mac(purpose, value, exp)) === sig;
}

/** Shipping rates are bound to the destination they were quoted for. */
export function shippingAddressKey(a: { street1?: unknown; city?: unknown; state?: unknown; zip?: unknown }) {
  return [a.street1, a.city, a.state, a.zip]
    .map((v) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " "))
    .join("|");
}

export const shippingRateValue = (rateId: string, amountCents: number, carrier: string, service: string, addrKey: string) =>
  JSON.stringify([rateId, amountCents, carrier, service, addrKey]);
