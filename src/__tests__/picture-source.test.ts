import { describe, expect, it } from "vitest";
import { normalizePictureSource } from "@/components/ui/Picture";

describe("picture import normalization", () => {
  it("keeps URL-only imports visible without requiring responsive metadata", () => {
    const result = normalizePictureSource("/src/assets/bouquet.jpg");
    expect(result.img.src).toBe("/src/assets/bouquet.jpg");
    expect(Object.keys(result.sources)).toEqual([]);
  });

  it("preserves responsive sources and original dimensions", () => {
    const source = {
      sources: { avif: "/bouquet.avif 768w", webp: "/bouquet.webp 768w" },
      img: { src: "/bouquet.jpg", w: 768, h: 1152 },
    };
    expect(normalizePictureSource(source)).toEqual(source);
  });

  it("accepts missing format maps without losing the original photo", () => {
    for (const sources of [null, undefined]) {
      const result = normalizePictureSource({ sources, img: { src: "/bouquet.jpg" } });
      expect(result.img.src).toBe("/bouquet.jpg");
      expect(Object.keys(result.sources)).toEqual([]);
    }
  });

  it("handles absent imports and metadata safely without an empty image URL", () => {
    for (const source of [null, undefined, {}, { img: null, sources: null }]) {
      const result = normalizePictureSource(source);
      expect(result.img.src).toBeUndefined();
      expect(Object.keys(result.sources)).toEqual([]);
    }
  });
});