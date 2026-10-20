export const STORE_ORIGIN = "939 Oakfield Dr, Brandon, FL 33511";
export const MAX_DELIVERY_MILES = 75;

// A ZIP is only an input check, never proof of distance or deliverability.
export function isDeliveryZip(zip: string): boolean {
  return /^\d{5}$/.test(zip.trim());
}

export function priceForMiles(miles: number): number | null {
  if (!Number.isFinite(miles) || miles < 0 || miles > MAX_DELIVERY_MILES) return null;
  if (miles <= 5) return 4000;
  if (miles <= 10) return 5000;
  if (miles <= 15) return 6000;
  if (miles <= 20) return 7000;
  if (miles <= 25) return 7500;
  if (miles <= 35) return 8500;
  if (miles <= 45) return 10000;
  return 12500;
}

export function quotedDeliveryFee(quote: { addressKey: string; priceCents: number } | null, addressKey: string): number {
  return quote?.addressKey === addressKey ? quote.priceCents / 100 : 0;
}
/** Normalized address used to bind a delivery quote to its destination. */
export function deliveryAddressKey(address: string): string {
  return address.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** Rebuilds the exact address string checkout sends to the quote service (no unit details). */
export function deliveryAddressFromParts(p: { address1?: string; city?: string; state?: string; postcode?: string }): string {
  return `${String(p.address1 ?? "").trim()}, ${String(p.city ?? "").trim()}, ${String(p.state ?? "").trim().toUpperCase()} ${String(p.postcode ?? "").trim()}`;
}

const LIVE_HOSTS = new Set(["partyplanetbrandon.com", "www.partyplanetbrandon.com", "partyplanetbrandon.lovable.app"]);

/**
 * The server decides the payment environment. The public storefront always
 * charges live; only preview/local origins may use test mode.
 */
export function resolvePaymentEnv(origin: string | null | undefined, requested: unknown): "sandbox" | "live" | null {
  if (requested !== "sandbox" && requested !== "live") return null;
  let host = "";
  try { host = origin ? new URL(origin).hostname.toLowerCase() : ""; } catch { host = ""; }
  if (LIVE_HOSTS.has(host)) return "live";
  const previewHost = host === "localhost" || host === "127.0.0.1" || host.endsWith(".lovable.app") || host.endsWith(".lovableproject.com");
  if (requested === "sandbox" && !previewHost) return "live";
  return requested;
}
