import { describe, it, expect } from "vitest";
import { displayName } from "@/lib/seo/display-name";

describe("displayName", () => {
  it("renames internal letter bouquets and keeps the code", () => {
    expect(displayName("#17 Bouquet C")).toBe("Balloon Bouquet – Style C (#17)");
    expect(displayName("#16 Floor Bouquet B")).toBe("Floor Balloon Bouquet – Style B (#16)");
  });
  it("leaves descriptive names alone", () => {
    expect(displayName("#1 Standard Bouquet")).toBe("#1 Standard Bouquet");
    expect(displayName("16 oz Red Party Cup 240 ct. Club Pack")).toBe("16 oz Red Party Cup 240 ct. Club Pack");
  });
});
