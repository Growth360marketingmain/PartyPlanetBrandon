import { describe, expect, it } from "vitest";
import { isDeliveryZip, priceForMiles, quotedDeliveryFee, STORE_ORIGIN } from "../../supabase/functions/_shared/deliveryRules";

describe("Delivery eligibility and accurate rates", () => {
  it("accepts every five-digit ZIP without any prefix exclusions", () => {
    for (let value = 0; value <= 99999; value++) {
      expect(isDeliveryZip(String(value).padStart(5, "0"))).toBe(true);
    }
  });
  it.each(["33609", "33602", "33511", "33701", "33801", "34236", "34601"])("allows ZIP %s to reach the address quote", zip => {
    expect(isDeliveryZip(zip)).toBe(true);
  });
  it.each(["3360", "3360x", "336091", ""])("rejects malformed ZIP %s", zip => {
    expect(isDeliveryZip(zip)).toBe(false);
  });
  it("includes the full 75-mile range", () => expect(priceForMiles(75)).toBe(12500));
  it("excludes addresses beyond 75 miles", () => expect(priceForMiles(75.01)).toBeNull());
  it.each([[0, 4000], [5, 4000], [5.01, 5000], [10, 5000], [10.01, 6000], [15.01, 7000], [20.01, 7500], [25.01, 8500], [35.01, 10000], [45.01, 12500]])("quotes %s driving miles as %s cents", (miles, cents) => {
    expect(priceForMiles(miles)).toBe(cents);
  });
  it("uses the canonical store origin", () => expect(STORE_ORIGIN).toBe("939 Oakfield Dr, Brandon, FL 33511"));
  it("charges the actual address quote without a ZIP gate", () => {
    expect(quotedDeliveryFee({ addressKey: "Tampa 33609", priceCents: 7000 }, "Tampa 33609")).toBe(70);
  });
  it("does not substitute a $12 fee before quoting", () => expect(quotedDeliveryFee(null, "Tampa 33609")).toBe(0));
  it("does not charge a stale address quote", () => expect(quotedDeliveryFee({ addressKey: "old", priceCents: 4000 }, "new")).toBe(0));
});