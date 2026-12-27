// Public product lookups are served only through the Cloudflare Worker
// (cloudflare/storefront-gate/worker.js), which checks the visitor's real
// country before forwarding with a private pass. Requests that arrive here
// without that pass are refused, so the country rule cannot be skipped by
// calling the backend directly. Only the pass's SHA-256 is kept here; the pass
// itself lives in the Worker.
export const GATE_HEADER = "x-storefront-gate";
const GATE_HASH = "510725ecaba32e77a91373d1bc68c8e68a3f64d7185beb6028e45a7797047aad";
const PROJECT_ID = "72b3d269-650a-4100-a3f4-44afbaa14b3c";

// Off until the Worker's routes are live on the domain and the site is
// published using them; while off, the live site may still call directly.
// Turn on together with STOREFRONT_GATE_LIVE in src/lib/net/public-fetch.ts.
export const ENFORCE_GATE = false;
const LIVE_HOSTS = ["partyplanetbrandon.com", "www.partyplanetbrandon.com"];

function originHost(origin: string | null): string {
  try {
    return origin ? new URL(origin).hostname : "";
  } catch {
    return "";
  }
}

/** Lovable previews of this project (and the local dev server) skip the Worker. */
export function isPreviewOrigin(origin: string | null): boolean {
  const host = originHost(origin);
  if (!host) return false;
  if (host === "localhost" || host === "127.0.0.1") return true;
  return host.includes(PROJECT_ID) && (host.endsWith(".lovable.app") || host.endsWith(".lovableproject.com"));
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function passesStorefrontGate(req: Request, enforce: boolean = ENFORCE_GATE): Promise<boolean> {
  if (req.method === "OPTIONS") return true;
  const pass = req.headers.get(GATE_HEADER);
  if (pass && (await sha256Hex(pass)) === GATE_HASH) return true;
  const origin = req.headers.get("origin");
  if (isPreviewOrigin(origin)) return true;
  return !enforce && LIVE_HOSTS.includes(originHost(origin));
}

/** Refusal that browsers do not keep, so a reload after the switch recovers. */
export const gateRefusedResponse = (cors: Record<string, string>) =>
  new Response("{}", {
    status: 403,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
