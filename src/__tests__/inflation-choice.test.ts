import { describe, it, expect } from "vitest";
import { isInflatedChoice } from "../../supabase/functions/_shared/inflationFee";

describe("isInflatedChoice (helium fee trigger)", () => {
  it.each([
    "Inflated (Number) — local pickup only",
    "Inflated (Super) — local pickup only",
    "Inflated (Jumbo) — local pickup only",
    "Inflated",
  ])("charges helium for %s", (v) => expect(isInflatedChoice(v)).toBe(true));

  it.each(["Non-inflated", "Non inflated", "Flat (uninflated)", "uninflated", "Flat", ""])(
    "no helium for %s",
    (v) => expect(isInflatedChoice(v)).toBe(false),
  );
});
