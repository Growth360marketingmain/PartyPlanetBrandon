import { describe, it, expect } from "vitest";
import { getChristmasSeason } from "./christmas";

describe("Christmas season window", () => {
  it("is off on Oct 31 at 11 PM Eastern", () => {
    expect(getChristmasSeason(new Date("2026-11-01T03:00:00Z")).active).toBe(false);
  });
  it("turns on Nov 1 at midnight Eastern", () => {
    expect(getChristmasSeason(new Date("2026-11-01T04:00:00Z")).active).toBe(true);
  });
  it("stays off after the owner ended the 2026 campaign", () => {
    const s = getChristmasSeason(new Date("2026-12-26T04:00:00Z"));
    expect(s.active).toBe(false);
    expect(s.isChristmasDay).toBe(false);
  });
  it("turns off Dec 26 at midnight Eastern", () => {
    expect(getChristmasSeason(new Date("2026-12-26T05:00:00Z")).active).toBe(false);
  });
  it("switches off immediately at the owner's cutoff", () => {
    expect(getChristmasSeason(new Date("2026-12-25T04:30:59Z")).active).toBe(true);
    expect(getChristmasSeason(new Date("2026-12-25T04:31:00Z")).active).toBe(false);
  });
  it("does not disable future Christmas seasons", () => {
    expect(getChristmasSeason(new Date("2027-11-01T04:00:00Z")).active).toBe(true);
  });

});
