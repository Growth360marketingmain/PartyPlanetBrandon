import { describe, it, expect } from "vitest";
import { getLockedBouquetRule } from "./bouquet-rules";

const DEALS = [66051, 66053, 66055, 66057, 66043, 66045, 66047, 66049];

describe("half dozen and dozen deals", () => {
  it.each(DEALS)("product %i includes no balloon weight", (id) => {
    const r = getLockedBouquetRule(id)!;
    expect(r.weight_count).toBe(0);
    expect(r.what_you_get.some((l) => /anchor/i.test(l))).toBe(false);
  });
  it("Big Day bundle still includes 2 weights", () => {
    expect(getLockedBouquetRule(44070)!.weight_count).toBe(2);
  });
});
