import { describe, it, expect } from "vitest";
import { deliveryWindowsFor } from "./delivery-windows";
import { deliveryWindowsFor as serverWindows } from "../../supabase/functions/_shared/deliveryWindows";
import { isStoreClosed, nextOpenDate } from "../../supabase/functions/_shared/storeClosures";

describe("delivery windows", () => {
  it.each(["2026-12-24", "2026-12-25", "2027-01-01", "2027-01-02"])("blocks fulfillment on %s", (date) => {
    expect(isStoreClosed(date)).toBe(true);
    expect(deliveryWindowsFor(date)).toEqual([]);
    expect(serverWindows(date)).toEqual([]);
  });
  it.each(["2026-12-23", "2026-12-26", "2026-12-31", "2027-01-03"])("keeps open-day ordering available on %s", (date) => {
    expect(isStoreClosed(date)).toBe(false);
    expect(deliveryWindowsFor(date).length).toBeGreaterThan(0);
    expect(serverWindows(date)).toEqual(deliveryWindowsFor(date));
  });
  it("moves Christmas processing to December 26", () => {
    expect(nextOpenDate("2026-12-24")).toBe("2026-12-26");
    expect(nextOpenDate("2026-12-25")).toBe("2026-12-26");
  });
  it("moves New Year processing to January 3", () => {
    expect(nextOpenDate("2027-01-01")).toBe("2027-01-03");
    expect(nextOpenDate("2027-01-02")).toBe("2027-01-03");
  });
  it("Sunday ends by 4 PM with no 5 PM window", () => {
    const w = deliveryWindowsFor("2026-11-22");
    expect(w.at(-1)).toMatchObject({ start: "15:00", end: "16:00" });
    expect(w.find((x) => x.start === "17:00")).toBeUndefined();
  });
  it("Saturday unchanged", () => {
    expect(deliveryWindowsFor("2026-11-21").at(-1)).toMatchObject({ start: "17:00", end: "19:00" });
  });
});
