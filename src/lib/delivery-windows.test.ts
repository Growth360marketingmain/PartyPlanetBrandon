import { describe, it, expect } from "vitest";
import { deliveryWindowsFor } from "./delivery-windows";

describe("delivery windows", () => {
  it("Sunday ends by 4 PM with no 5 PM window", () => {
    const w = deliveryWindowsFor("2026-11-22");
    expect(w.at(-1)).toMatchObject({ start: "15:00", end: "16:00" });
    expect(w.find((x) => x.start === "17:00")).toBeUndefined();
  });
  it("Saturday unchanged", () => {
    expect(deliveryWindowsFor("2026-11-21").at(-1)).toMatchObject({ start: "17:00", end: "19:00" });
  });
});
