import { describe, it, expect } from "vitest";
import { mergeFacet, canonicalFacetValue, DROP_VALUE } from "@/lib/shop/facet-normalize";
import { prepareFacets } from "@/lib/shop/facet-display";
import { buildPartyPlan, packsNeeded } from "@/lib/party-planner";

const facet = (facet_key: string, values: string[]) => ({
  facet_key, facet_label: facet_key, display: "checkbox", position: 0, options: {}, range: null,
  values: values.map((value) => ({ value, count: 1 })),
}) as any;

describe("balloon size filters", () => {
  it("merges tier spellings into one Balloon size option each", () => {
    const f = mergeFacet(facet("size_group", ["Standard", 'Standard 15–18"', "Super Shape", 'Supershape 19–34"', 'Jumbo Plus 44"+', "Jumbo Plus", "Jumbo", '17"', '36"']));
    expect(f.values.map((v) => v.value)).toEqual(expect.arrayContaining(['Standard (15–18")', 'Super Shape (19–34")', 'Jumbo (35–43")', 'Jumbo Plus (44"+)']));
    expect(f.values).toHaveLength(4);
    expect(f.values.find((v) => v.value === 'Standard (15–18")')!.count).toBe(2);
  });
  it("keeps tier words out of exact Size and unifies inch spellings", () => {
    expect(canonicalFacetValue("size_norm", "Super Shape")).toBe(DROP_VALUE);
    expect(canonicalFacetValue("size_norm", "Jumbo")).toBe(DROP_VALUE);
    expect(canonicalFacetValue("size_norm", "18 inch")).toBe('18"');
    expect(canonicalFacetValue("size_norm", "Small")).toBe("Small");
  });
  it("shows Balloon size before Size", () => {
    const out = prepareFacets([facet("size_norm", ["5 inch", "11 inch"]), facet("size_group", ["Standard", "Jumbo"])], { includeAvailability: false });
    expect(out.map((f) => f.facet_key)).toEqual(["size_group", "size_norm"]);
  });
  it("merges Hawaiian / Luau and Luau", () => {
    const f = mergeFacet(facet("theme", ["Hawaiian / Luau", "Luau"]));
    expect(f.values).toEqual([{ value: "Luau", count: 2 }]);
  });
});

describe("party planner", () => {
  it("buys enough packs for every guest", () => {
    expect(packsNeeded(20, "Paper Plates 8ct")).toBe(3);
    expect(packsNeeded(16, "Napkins, 16 Count")).toBe(1);
    expect(packsNeeded(10, "Plates")).toBe(2); // unknown pack → assume 8
  });
  it("drops optional items to stay within budget", () => {
    const p = (id: string, price: number) => ({ id, name: id, price, inStock: true } as any);
    const plan = buildPartyPlan(
      { guests: 8, budget: 20 },
      { plates: [p("plates", 5)], cups: [p("cups", 5)], napkins: [p("napkins", 4)], decor: [p("banner", 9)], balloons: [p("latex", 8)], favors: [p("favors", 12)] },
    );
    expect(plan.total).toBeLessThanOrEqual(20);
    expect(plan.lines.map((l) => l.slot)).toContain("plates");
  });
});
