import { useEffect } from "react";
import { Truck, Store, CheckCircle2, AlertCircle, Wind } from "lucide-react";
import { useCart, useFulfillment } from "@/lib/woo";
import { hasDeliveryException } from "@/lib/delivery-exceptions";

const PICKUP_ADDRESS = "939 Oakfield Dr, Brandon, FL 33511";

/** Delivery vs pickup picker with ZIP-based eligibility check. */
const FulfillmentPicker = () => {
  const { method, setMethod, zip, setZip, deliveryEligible } = useFulfillment();
  const { items } = useCart();
  const hasInflatedMylar = items.some((i) =>
    !hasDeliveryException(i.slug) &&
    (i.customizations ?? []).some(
      (c) => c.key === "inflation" && /inflated/i.test(c.value) && !/non-?inflated/i.test(c.value),
    ),
  );
  // Local delivery is only available when EVERY item in the cart is a
  // bouquet. Mixed carts (e.g. a bouquet + a single mylar) lose delivery.
  const deliveryAllowed =
    !hasInflatedMylar &&
    items.length > 0 &&
    items.every((i) => i.eligibleForLocalDelivery === true);

  // Force pickup whenever delivery isn't available for the current cart.
  useEffect(() => {
    if (!deliveryAllowed && method === "delivery") setMethod("pickup");
  }, [deliveryAllowed, method, setMethod]);

  return (
    <div className="rounded-[10px] border border-header-border bg-card p-3.5">
      <h3 className="text-[12px] font-bold uppercase tracking-wide text-foreground/65">
        Delivery or pickup?
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => deliveryAllowed && setMethod("delivery")}
          disabled={!deliveryAllowed}
          aria-disabled={!deliveryAllowed}
          title={
            hasInflatedMylar
              ? "Inflated mylar balloons are local pickup only"
              : !deliveryAllowed
                ? "Local delivery is only available for balloon bouquets"
                : undefined
          }
          className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-left text-[12.5px] font-semibold leading-tight transition-colors ${
            method === "delivery"
              ? "border-sage bg-sage-soft/60 text-foreground"
              : "border-header-border bg-background text-foreground/70 hover:border-foreground/30"
          } ${!deliveryAllowed ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <Truck className="h-3.5 w-3.5 shrink-0 text-sage" />
          Delivery
        </button>
        <button
          type="button"
          onClick={() => setMethod("pickup")}
          className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-left text-[12.5px] font-semibold leading-tight transition-colors ${
            method === "pickup"
              ? "border-sage bg-sage-soft/60 text-foreground"
              : "border-header-border bg-background text-foreground/70 hover:border-foreground/30"
          }`}
        >
          <Store className="h-3.5 w-3.5 shrink-0 text-sage" />
          Pickup
        </button>
      </div>

      {hasInflatedMylar ? (
        <p className="mt-3 flex items-start gap-1.5 rounded-md bg-[hsl(var(--logo-pink)/0.10)] px-3 py-2 text-[12px] leading-snug text-foreground/75 ring-1 ring-[hsl(var(--logo-pink)/0.25)]">
          <Wind className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--logo-pink))]" />
          You have inflated mylar balloons in your cart — these are <span className="font-semibold text-foreground">local pickup only</span> and cannot be shipped or delivered.
        </p>
      ) : !deliveryAllowed ? (
        <p className="mt-3 text-[12px] leading-snug text-foreground/65">
          Local delivery is only available for <span className="font-semibold text-foreground">balloon bouquets</span>. Choose in-store pickup or shipping at checkout.
        </p>
      ) : method === "delivery" ? (
        <div className="mt-3 space-y-2">
          <label className="text-[12px] font-medium text-foreground/70">
            Delivery ZIP
          </label>
          <input
            inputMode="numeric"
            placeholder="33602"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            className="h-10 w-full rounded-md border border-header-border bg-background px-3 text-[14px] tabular-nums focus:border-sage focus:outline-none"
          />
          {zip.length === 5 && (
            <p
              className={`flex items-center gap-1.5 text-[12px] ${
                deliveryEligible ? "text-sage" : "text-badge-red"
              }`}
            >
              {deliveryEligible ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ZIP {zip} entered — exact rate and 75-mile eligibility confirmed using your address at checkout.
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5" />
                  Enter a valid 5-digit ZIP.
                </>
              )}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-[12px] text-foreground/70">
          Pick up at {PICKUP_ADDRESS} — usually ready in 2 hours.
        </p>
      )}
    </div>
  );
};

export default FulfillmentPicker;