import { describe, expect, it } from "vitest";


import { allowedTaxGapCents, computeSalesTax, normalizeTaxDestination } from "../../supabase/functions/_shared/salesTax";

const rate = (o: Record<string, unknown>) => ({
  id: 1, country: "US", state: "FL", postcode: "", city: "", rate: "7.5000", name: "FL Tax",
  priority: 1, compound: false, shipping: false, order: 0, class: "standard", ...o,
});

describe("checkout tax added back to an order", () => {
  it("is limited to the store's own tax for the order, never the browser's figure", () => {
    const dest = normalizeTaxDestination({ state: "fl", postcode: "33511", city: "Brandon" });
    const t = computeSalesTax([rate({})], dest, 100, 0);
    const serverCents = (t.taxOnItems + t.taxOnShipping) * 100;
    expect(Math.round(serverCents)).toBe(750);
    // Woo charged no tax: the full store tax may be added back, nothing more.
    expect(allowedTaxGapCents(serverCents, 0)).toBe(750);
    // Woo already charged the tax: nothing may be added.
    expect(allowedTaxGapCents(serverCents, 750)).toBe(0);
  });

  it("allows no tax where the store has no rate", () => {
    const dest = normalizeTaxDestination({ state: "GA", postcode: "30301", city: "Atlanta" });
    const t = computeSalesTax([rate({})], dest, 100, 0);
    expect(allowedTaxGapCents((t.taxOnItems + t.taxOnShipping) * 100, 0)).toBe(0);
  });
});
