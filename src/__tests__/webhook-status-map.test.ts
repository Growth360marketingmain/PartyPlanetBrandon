import { describe, it, expect } from "vitest";

// Import the pure helper from the Deno edge function via file path — Vitest
// uses the same tsconfig alias resolution. The helper has zero Deno-specific
// runtime dependencies, so importing it in Node works.
import {
  extractWooOrderId,
  isAllowedTransition,
  mapStripeEventToWooOutcome,
} from "../../supabase/functions/_shared/payment-events";

describe("mapStripeEventToWooOutcome", () => {
  it("maps payment_intent.succeeded to processing/paid with amount", () => {
    const out = mapStripeEventToWooOutcome({
      type: "payment_intent.succeeded",
      data: { object: { id: "pi_1", amount_received: 4250, metadata: { woo_order_id: "10" } } },
    });
    expect(out.targetStatus).toBe("processing");
    expect(out.setPaid).toBe(true);
    expect(out.amountCents).toBe(4250);
    expect(out.customerSuccessEmail).toBe(true);
  });

  it("marks payment_intent.payment_failed as failed and triggers a customer email", () => {
    const out = mapStripeEventToWooOutcome({
      type: "payment_intent.payment_failed",
      data: { object: { id: "pi_2", last_payment_error: { message: "Your card was declined." } } },
    });
    expect(out.targetStatus).toBe("failed");
    expect(out.setPaid).toBe(false);
    expect(out.customerFailedEmail).toBe(true);
    expect(out.reason).toContain("declined");
  });

  it("maps payment_intent.canceled to failed with cancellation reason", () => {
    const out = mapStripeEventToWooOutcome({
      type: "payment_intent.canceled",
      data: { object: { id: "pi_3", cancellation_reason: "abandoned" } },
    });
    expect(out.targetStatus).toBe("failed");
    expect(out.reason).toBe("abandoned");
  });

  it("maps payment_intent.processing to on-hold for ACH-style methods", () => {
    const out = mapStripeEventToWooOutcome({
      type: "payment_intent.processing",
      data: { object: { id: "pi_4" } },
    });
    expect(out.targetStatus).toBe("on-hold");
    expect(out.setPaid).toBe(false);
    expect(out.extraMeta?.some((m) => m.key === "_pp_stripe_pending")).toBe(true);
  });

  it("maps a full charge.refunded to refunded status", () => {
    const out = mapStripeEventToWooOutcome({
      type: "charge.refunded",
      data: { object: { id: "ch_1", amount: 5000, amount_refunded: 5000, payment_intent: "pi_5" } },
    });
    expect(out.targetStatus).toBe("refunded");
    expect(out.amountCents).toBe(5000);
  });

  it("maps a partial refund to on-hold, not refunded", () => {
    const out = mapStripeEventToWooOutcome({
      type: "charge.refunded",
      data: { object: { id: "ch_2", amount: 5000, amount_refunded: 1000, payment_intent: "pi_6" } },
    });
    expect(out.targetStatus).toBe("on-hold");
    expect(out.reason).toBe("partially_refunded");
  });

  it("maps charge.dispute.created to on-hold with dispute meta", () => {
    const out = mapStripeEventToWooOutcome({
      type: "charge.dispute.created",
      data: { object: { id: "dp_1", reason: "fraudulent", payment_intent: "pi_7" } },
    });
    expect(out.targetStatus).toBe("on-hold");
    expect(out.extraMeta?.find((m) => m.key === "_pp_stripe_dispute_id")?.value).toBe("dp_1");
  });

  it("returns null target for unhandled events", () => {
    const out = mapStripeEventToWooOutcome({ type: "customer.created", data: { object: {} } });
    expect(out.targetStatus).toBeNull();
  });

  it("skips payment when checkout session payment_status is unpaid", () => {
    const out = mapStripeEventToWooOutcome({
      type: "checkout.session.completed",
      data: { object: { id: "cs_1", payment_status: "unpaid" } },
    });
    expect(out.targetStatus).toBeNull();
  });
});

describe("isAllowedTransition", () => {
  it("blocks regressions from terminal states", () => {
    expect(isAllowedTransition("completed", "processing")).toBe(false);
    expect(isAllowedTransition("refunded", "processing")).toBe(false);
    expect(isAllowedTransition("cancelled", "failed")).toBe(false);
  });
  it("blocks a paid order from bouncing to failed on late webhooks", () => {
    expect(isAllowedTransition("processing", "failed")).toBe(false);
  });
  it("allows normal forward transitions", () => {
    expect(isAllowedTransition("pending", "processing")).toBe(true);
    expect(isAllowedTransition("pending", "failed")).toBe(true);
    expect(isAllowedTransition("processing", "refunded")).toBe(true);
    expect(isAllowedTransition(null, "processing")).toBe(true);
  });
});

describe("extractWooOrderId", () => {
  it("reads from direct metadata", () => {
    expect(extractWooOrderId({ metadata: { woo_order_id: "42" } })).toBe("42");
  });
  it("reads from nested payment_intent metadata", () => {
    expect(extractWooOrderId({ payment_intent: { metadata: { woo_order_id: "43" } } })).toBe("43");
  });
  it("reads from charges array metadata", () => {
    expect(extractWooOrderId({ charges: { data: [{ metadata: { woo_order_id: "44" } }] } })).toBe("44");
  });
  it("returns undefined when no metadata is present", () => {
    expect(extractWooOrderId({ id: "pi_x" })).toBeUndefined();
  });
});