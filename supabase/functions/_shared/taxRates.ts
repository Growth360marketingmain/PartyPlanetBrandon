// Loads the store's WooCommerce tax table for _shared/salesTax.ts.
import { wooJson } from "./woo.ts";
import type { WooTaxRate } from "./salesTax.ts";

// Woo tax rates change rarely; a 10-minute TTL per warm instance keeps
// lookups fast without holding onto stale rates for long.
const RATE_CACHE_TTL_MS = 10 * 60 * 1000;
const rateCache = new Map<string, { at: number; rates: WooTaxRate[] }>();

export async function getTaxRatesCached(country: string): Promise<WooTaxRate[]> {
  const key = country.toUpperCase();
  const hit = rateCache.get(key);
  if (hit && Date.now() - hit.at < RATE_CACHE_TTL_MS) return hit.rates;
  const rates = await wooJson<WooTaxRate[]>(
    `/taxes?per_page=100&class=standard&country=${encodeURIComponent(key)}`,
  );
  const arr = Array.isArray(rates) ? rates : [];
  rateCache.set(key, { at: Date.now(), rates: arr });
  return arr;
}
