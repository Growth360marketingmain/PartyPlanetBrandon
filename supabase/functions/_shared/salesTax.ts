// Sales tax from the store's WooCommerce tax table. Shared so the checkout
// estimate and the order-creation check always use the same calculation.
// Pure math only (rates are loaded by taxRates.ts) so it can be unit tested.

export type WooTaxRate = {
  id: number;
  country: string;
  state: string;
  postcode: string;
  city: string;
  rate: string; // e.g. "7.5000"
  name: string;
  priority: number;
  compound: boolean;
  shipping: boolean;
  order: number;
  class: string;
};

export type TaxDestination = { country: string; state: string; postcode: string; city: string };

export function matchesLocation(r: WooTaxRate, dest: TaxDestination) {
  const cc = (r.country || "").toUpperCase();
  if (cc && cc !== "*" && cc !== dest.country) return false;
  const st = (r.state || "").toUpperCase();
  if (st && st !== "*" && st !== dest.state) return false;
  const pc = (r.postcode || "").trim();
  if (pc && pc !== "*" && pc !== dest.postcode) return false;
  const ct = (r.city || "").trim().toUpperCase();
  if (ct && ct !== "*" && ct !== dest.city) return false;
  return true;
}

export function normalizeTaxDestination(d?: { country?: unknown; state?: unknown; postcode?: unknown; city?: unknown }): TaxDestination {
  return {
    country: String(d?.country || "US").toUpperCase().slice(0, 2),
    state: String(d?.state || "FL").toUpperCase().slice(0, 3),
    postcode: String(d?.postcode || "").trim().slice(0, 10),
    city: String(d?.city || "").trim().toUpperCase().slice(0, 80),
  };
}

/** Tax (dollars) on a taxable amount and shipping for the matching rates. */
export function computeSalesTax(rates: WooTaxRate[], dest: TaxDestination, taxable: number, shipping: number) {
  const matches = rates
    .filter((r) => matchesLocation(r, dest))
    .sort((a, b) => a.priority - b.priority || a.order - b.order);
  // Woo semantics: compound rates apply on top of the running total,
  // non-compound rates on the base.
  let taxOnItems = 0;
  let taxOnShipping = 0;
  let runningBase = taxable;
  const breakdown: Array<{ name: string; rate: number; amount: number }> = [];
  for (const r of matches) {
    const rate = Number(r.rate) / 100;
    if (!Number.isFinite(rate) || rate <= 0) continue;
    const base = r.compound ? runningBase : taxable;
    const itemTax = base * rate;
    const shipTax = r.shipping && shipping > 0 ? shipping * rate : 0;
    taxOnItems += itemTax;
    taxOnShipping += shipTax;
    if (r.compound) runningBase += itemTax;
    breakdown.push({
      name: r.name || `${r.state || dest.state} Tax`,
      rate: Number((rate * 100).toFixed(4)),
      amount: Math.round((itemTax + shipTax) * 100) / 100,
    });
  }
  return { taxOnItems, taxOnShipping, breakdown, matched: matches.length };
}

/**
 * Largest "tax Woo left off" amount (cents) checkout may add back: the tax
 * the store's own rates give for this order, minus what Woo already charged.
 */
export function allowedTaxGapCents(serverTaxCents: number, wooTaxCents: number) {
  return Math.max(0, Math.round(serverTaxCents) - Math.round(wooTaxCents));
}
