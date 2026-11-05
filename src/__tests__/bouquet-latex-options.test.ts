import { describe, expect, it } from "vitest";
import { bouquetLatexOptions } from "@/lib/bouquet-latex-options";
import type { SlotItem } from "@/lib/bouquet-slots";

const plain: SlotItem = { id: "lime", woo_id: 101, name: "Lime Green Latex Balloons", image: "lime.jpg", price: 9, sku: "LIME" };
const bag: SlotItem = { ...plain, id: "bag", woo_id: 102, name: "Lime Green Latex Balloons - 12 in, 72 ct." };
const red: SlotItem = { ...plain, id: "red", woo_id: 103, name: "Red Latex Balloons" };

describe("bouquet-only lime green options", () => {
  it("offers one lime green product, preferring the plain listing regardless of input order", () => {
    for (const items of [[bag, red, plain], [plain, red, bag]]) {
      expect(bouquetLatexOptions(items).map((item) => item.woo_id).sort()).toEqual([101, 103]);
    }
  });

  it("keeps lime green selectable when only the bag listing is available", () => {
    const result = bouquetLatexOptions([bag]);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: "bag", woo_id: 102, price: 9, sku: "LIME", image: "lime.jpg" });
  });

  it("leaves the original retail products and other bouquet choices untouched", () => {
    const original = structuredClone([bag, plain, red]);
    const result = bouquetLatexOptions([bag, plain, red]);
    expect([bag, plain, red]).toEqual(original);
    expect(result.find((item) => item.id === "red")).toBe(red);
  });
});