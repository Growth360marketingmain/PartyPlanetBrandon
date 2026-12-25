import { describe, expect, it } from "vitest";
import { getNewYearState, NEW_YEAR_END, NEW_YEAR_MIDNIGHT } from "./new-year";

describe("New Year banner timing in Eastern time", () => {
  it("counts down to midnight January 1, not UTC midnight", () => {
    expect(getNewYearState(Date.parse("2027-01-01T00:00:00Z"))).toMatchObject({ celebrating: false, hours: 5, minutes: 0 });
    expect(getNewYearState(NEW_YEAR_MIDNIGHT - 1000)).toMatchObject({ celebrating: false, seconds: 1 });
  });
  it("switches to the celebration at exactly midnight", () => {
    expect(getNewYearState(NEW_YEAR_MIDNIGHT)).toMatchObject({ celebrating: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it("keeps the greeting through January 2 and fades before cleanup", () => {
    expect(getNewYearState(Date.parse("2027-01-02T23:00:00-05:00"))).toMatchObject({ celebrating: true, fading: false });
    expect(getNewYearState(NEW_YEAR_END - 1000)).toMatchObject({ celebrating: true, fading: true });
  });
  it("removes the effect after January 2 and never repeats in another year", () => {
    expect(getNewYearState(NEW_YEAR_END)).toBeNull();
    expect(getNewYearState(Date.parse("2028-01-01T05:00:00Z"))).toBeNull();
    expect(getNewYearState(Date.parse("2026-12-23T17:00:00Z"))).toBeNull();
  });
});