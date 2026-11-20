import { describe, it, expect } from "vitest";
import { setPickQty } from "@/lib/bouquet-pick-qty";
import type { SlotItem } from "@/lib/bouquet-slots";

const b = (id: string): SlotItem => ({ id, woo_id: 1, name: id, image: null, price: null, sku: null });
const pink = b("pink"), blue = b("blue"), purple = b("purple");
const ids = (l: SlotItem[]) => l.map((x) => x.id);

describe("changing a latex quantity keeps every colour where the shopper put it", () => {
  it("2 pink, 1 blue, 1 purple stays in that order when pink goes up", () => {
    let l = [pink, blue, purple];
    l = setPickQty(l, pink, 2, 5);
    expect(ids(l)).toEqual(["pink", "pink", "blue", "purple"]);
  });
  it("raising blue changes blue only, not the row next to it", () => {
    const l = setPickQty([pink, pink, blue, purple], blue, 2, 5);
    expect(ids(l)).toEqual(["pink", "pink", "blue", "blue", "purple"]);
  });
  it("lowering to zero removes only that colour", () => {
    expect(ids(setPickQty([pink, pink, blue, purple], pink, 0, 5))).toEqual(["blue", "purple"]);
  });
  it("never goes past the bouquet's balloon count (#1 Standard = 5)", () => {
    expect(setPickQty([pink, pink, blue, purple], blue, 9, 5).length).toBe(5);
  });
});
