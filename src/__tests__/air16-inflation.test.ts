import { describe, it, expect } from "vitest";
import { inflationFeeForSize } from "@/lib/woo/mylar";
import { inflationTier, INFLATION_FEES } from "../../supabase/functions/_shared/inflationFee";

describe("16-inch letter/number air fill", () => {
  it("16\" letter is $0.50", () => {
    expect(inflationFeeForSize(null, { name: "16'' Silver Letter Foil Balloons.", categoryNames: [] })).toBe(0.5);
    expect(INFLATION_FEES[inflationTier(null, "16'' Gold Letter Foil Balloons", [])]).toBe(0.5);
  });
  it("16\" number is $0.50", () => {
    expect(inflationFeeForSize("16 inch", { name: "Gold Number 5 Balloon", categoryNames: ["Number"] })).toBe(0.5);
  });
  it("34\" number stays $3.50", () => {
    expect(inflationFeeForSize("34 inch", { name: "Gold Number 5 Balloon", categoryNames: ["Number"] })).toBe(3.5);
  });
  it("18\" standard stays $1.50", () => {
    expect(inflationFeeForSize(null, { name: "18\" Tennis Ball Balloon #161", categoryNames: ["Standard"] })).toBe(1.5);
  });
});
