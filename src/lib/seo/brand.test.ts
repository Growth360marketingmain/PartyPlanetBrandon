import { describe, it, expect } from "vitest";
import { detectBrand } from "./brand";

describe("detectBrand", () => {
  it("uses stored brand", () => expect(detectBrand("x", "Sempertex")).toBe("Sempertex"));
  it("finds brand in name", () => expect(detectBrand('Anagram 18" Happy Birthday Foil')).toBe("Anagram"));
  it("normalizes Rubies", () => expect(detectBrand("Rubies Batman Costume")).toBe("Rubie's"));
  it("falls back to store", () => expect(detectBrand("Blue Plates")).toBe("Party Planet Brandon"));
});
