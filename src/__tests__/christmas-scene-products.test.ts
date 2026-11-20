import { describe, it, expect } from "vitest";
import { CHRISTMAS_SCENE_PRODUCTS } from "@/config/christmas-scene";

// The hero video is rendered from these exact catalog items; the "Shop the scene"
// cards must link to the same products in the same order they appear on screen.
describe("Christmas shop scene products", () => {
  it("features the tree, truck and elves in order of appearance", () => {
    expect(CHRISTMAS_SCENE_PRODUCTS.map((p) => p.wooId)).toEqual([41268, 39559, 39943]);
  });

  it("links each card to its exact product page", () => {
    expect(CHRISTMAS_SCENE_PRODUCTS.map((p) => p.slug)).toEqual([
      "39-opal-christmas-tree-balloon",
      "47-christmas-truck-balloon",
      "53-christmas-elves-airloonz-balloon",
    ]);
  });
});
