import { describe, expect, it } from "vitest";
import { getHolidayClosure } from "./holiday-closure";

describe("automatic holiday closure notices", () => {
  it.each(["2026-12-24", "2026-12-25"])("shows a neutral New-Year-styled holiday notice on %s", (date) => {
    expect(getHolidayClosure(new Date(`${date}T17:00:00Z`))).toMatchObject({
      theme: "new-year", greeting: "Our store is closed. Your next celebration starts online.", reopening: "December 26",
    });
  });
  it.each(["2027-01-01", "2027-01-02"])("shows New Year notice on %s", (date) => {
    expect(getHolidayClosure(new Date(`${date}T17:00:00Z`))).toMatchObject({
      theme: "new-year", reopening: "January 3",
    });
  });
  it.each(["2026-12-23", "2026-12-26", "2026-12-31", "2027-01-03", "2027-12-24"])("does not say closed on %s", (date) => {
    expect(getHolidayClosure(new Date(`${date}T17:00:00Z`))).toBeNull();
  });
  it("changes at Eastern midnight, not the visitor's timezone", () => {
    expect(getHolidayClosure(new Date("2026-12-24T04:59:59Z"))).toBeNull();
    expect(getHolidayClosure(new Date("2026-12-24T05:00:00Z"))).toMatchObject({ theme: "new-year" });
    expect(getHolidayClosure(new Date("2026-12-26T04:59:59Z"))).toMatchObject({ theme: "new-year" });
    expect(getHolidayClosure(new Date("2026-12-26T05:00:00Z"))).toBeNull();
    expect(getHolidayClosure(new Date("2027-01-01T04:59:59Z"))).toBeNull();
    expect(getHolidayClosure(new Date("2027-01-01T05:00:00Z"))).toMatchObject({ theme: "new-year" });
    expect(getHolidayClosure(new Date("2027-01-03T05:00:00Z"))).toBeNull();
  });
});