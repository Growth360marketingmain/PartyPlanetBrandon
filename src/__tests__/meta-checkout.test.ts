import { describe, it, expect } from "vitest";
import { parseMetaProducts } from "@/lib/meta-checkout";

describe("Meta checkout URL", () => {
  it("parses catalog ids and quantities", () => {
    expect(parseMetaProducts("woo-123:2,woo-456:1")).toEqual([
      { wooId: 123, quantity: 2 },
      { wooId: 456, quantity: 1 },
    ]);
  });
  it("ignores junk ids", () => {
    expect(parseMetaProducts("abc:2,woo-7:x")).toEqual([{ wooId: 7, quantity: 1 }]);
  });
});
