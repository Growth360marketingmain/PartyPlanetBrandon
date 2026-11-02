import { describe, it, expect } from "vitest";
import { getChristmasSeason } from "./christmas";

describe("Christmas season window", () => {
  it("is off on Oct 31 at 11 PM Eastern", () => {
    expect(getChristmasSeason(new Date("2026-11-01T03:00:00Z")).active).toBe(false);
  });
  it("turns on Nov 1 at midnight Eastern", () => {
    expect(getChristmasSeason(new Date("2026-11-01T04:00:00Z")).active).toBe(true);
  });
  it("is still on Christmas night 11 PM Eastern", () => {
    const s = getChristmasSeason(new Date("2026-12-26T04:00:00Z"));
    expect(s.active).toBe(true);
    expect(s.isChristmasDay).toBe(true);
  });
  it("turns off Dec 26 at midnight Eastern", () => {
    expect(getChristmasSeason(new Date("2026-12-26T05:00:00Z")).active).toBe(false);
  });
});
