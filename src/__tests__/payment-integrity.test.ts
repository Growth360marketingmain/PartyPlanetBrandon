import { describe, it, expect } from "vitest";
import { resolvePaymentEnv, deliveryAddressFromParts, deliveryAddressKey } from "../../supabase/functions/_shared/deliveryRules";

describe("payment environment is server-owned", () => {
  it("live site cannot request test mode", () => {
    expect(resolvePaymentEnv("https://partyplanetbrandon.com", "sandbox")).toBe("live");
    expect(resolvePaymentEnv("https://www.partyplanetbrandon.com", "sandbox")).toBe("live");
  });
  it("unknown origins cannot request test mode", () => {
    expect(resolvePaymentEnv("https://evil.example", "sandbox")).toBe("live");
    expect(resolvePaymentEnv(null, "sandbox")).toBe("live");
  });
  it("preview cannot use test mode either", () => {
    expect(resolvePaymentEnv("http://localhost:8080", "sandbox")).toBe("live");
  });
  it("rejects invalid values", () => {
    expect(resolvePaymentEnv("https://partyplanetbrandon.com", "free")).toBeNull();
  });
});

describe("delivery quote is bound to its address", () => {
  it("checkout parts rebuild the quoted address", () => {
    const quoted = "4115 W Spruce St, Tampa, FL 33609";
    const rebuilt = deliveryAddressFromParts({ address1: " 4115 W Spruce St ", city: "Tampa", state: "fl", postcode: "33609" });
    expect(deliveryAddressKey(rebuilt)).toBe(deliveryAddressKey(quoted));
  });
  it("a different address does not match", () => {
    const a = deliveryAddressKey("939 Oakfield Dr, Brandon, FL 33511");
    const b = deliveryAddressKey(deliveryAddressFromParts({ address1: "1 Main St", city: "Orlando", state: "FL", postcode: "32801" }));
    expect(a).not.toBe(b);
  });
});
