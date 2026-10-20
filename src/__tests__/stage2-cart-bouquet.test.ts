import { describe, it, expect } from "vitest";
import { cartLineKey } from "@/lib/woo/cart-store";
import { bouquetAddonCents } from "../../supabase/functions/_shared/bouquetFees";

const base = { productId: "67433", variantSummary: undefined };
const red = [{ key: "latex", label: "Latex balloons (7)", value: "7× Red" }, { key: "bag", label: "Transport bag × 1", value: "Included" }];
const blue = [{ key: "latex", label: "Latex balloons (7)", value: "7× Blue" }, { key: "bag", label: "Transport bag × 1", value: "Included" }];

describe("cart line identity", () => {
  it("keeps a red and a blue bouquet of the same product as separate lines", () => {
    expect(cartLineKey({ ...base, customizations: red })).not.toBe(cartLineKey({ ...base, customizations: blue }));
  });
  it("merges identical bouquets", () => {
    expect(cartLineKey({ ...base, customizations: red })).toBe(cartLineKey({ ...base, customizations: [...red].reverse() }));
  });
});

describe("server bouquet add-on pricing", () => {
  it("charges $1 for the transport bag", () => {
    expect(bouquetAddonCents(67433, red).bagCents).toBe(100);
  });
  it("charges $0.60 per latex balloon for Hi-Float", () => {
    const c = [...red, { key: "treatment", label: "Treatment", value: "Hi-Float (up to 3 days)" }];
    expect(bouquetAddonCents(67433, c).treatmentCents).toBe(420);
  });
  it("charges nothing for 'None' treatment", () => {
    const c = [...red, { key: "treatment", label: "Treatment", value: "None (6–8 hours)" }];
    expect(bouquetAddonCents(67433, c).treatmentCents).toBe(0);
  });
  it("does not double-charge Hi-Float SKUs whose price includes treatment", () => {
    const c = [{ key: "latex", label: "Latex balloons (12)", value: "x" }, { key: "treatment", label: "Treatment", value: "Hi-Float (up to 3 days)" }];
    expect(bouquetAddonCents(66057, c).treatmentCents).toBe(0);
  });
});
