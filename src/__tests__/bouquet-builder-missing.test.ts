import { describe, it, expect } from "vitest";
import { STANDARD_BOUQUET_RULE, MILESTONE_BOUQUET_RULE } from "@/lib/bouquet-rules";
import {
  emptySteppedSelection, firstMissingChoice, isSteppedSelectionComplete, stepAnchorId,
} from "@/components/shop/pdp/SteppedBouquetBuilder";
import type { SlotItem } from "@/lib/bouquet-slots";

const b = (id: string): SlotItem => ({ id, woo_id: 1, name: id, image: null, price: null, sku: null });

describe("order button names the exact missing choice", () => {
  const rule = { ...STANDARD_BOUQUET_RULE, treatment_locked_on: false };

  it("starts with the topper", () => {
    const m = firstMissingChoice(rule, emptySteppedSelection)!;
    expect(m.label).toBe("Choose your topper");
    expect(stepAnchorId(m.step)).toBe("bq-choice-topper");
  });

  it("counts the latex balloons still needed", () => {
    const sel = { ...emptySteppedSelection, topper: [b("t")], latex: [b("pink"), b("pink"), b("blue"), b("blue")] };
    const m = firstMissingChoice(rule, sel)!;
    expect(m.label).toBe(`Choose ${rule.latex_count - 4} more latex balloon${rule.latex_count - 4 === 1 ? "" : "s"}`);
    expect(stepAnchorId(m.step)).toBe("bq-choice-latex");
  });

  it("delivery without a ZIP asks for the ZIP", () => {
    const sel = {
      ...emptySteppedSelection,
      topper: [b("t")], latex: Array.from({ length: rule.latex_count }, () => b("pink")),
      weight: [b("w")], treatment: false, fulfillment: { method: "delivery" as const, zip: "" },
    };
    expect(firstMissingChoice(rule, sel)!.label).toBe("Enter your delivery ZIP");
  });

  it("returns nothing once every choice is made", () => {
    const sel = {
      ...emptySteppedSelection,
      topper: [b("t")], latex: Array.from({ length: rule.latex_count }, () => b("pink")),
      weight: [b("w")], treatment: false, fulfillment: { method: "pickup" as const },
    };
    expect(firstMissingChoice(rule, sel)).toBeNull();
    expect(isSteppedSelectionComplete(rule, sel)).toBe(true);
  });

  it("ordered toppers point at one topper group", () => {
    const sel = { ...emptySteppedSelection, topper: [b("2")] };
    const m = firstMissingChoice(MILESTONE_BOUQUET_RULE, sel)!;
    expect(m.label).toBe("Choose 1 more topper");
    expect(stepAnchorId(m.step)).toBe("bq-choice-topper");
  });
});
