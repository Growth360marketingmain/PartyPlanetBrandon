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
    <div>
      <h3 className="text-[14px] font-medium text-foreground">
        Delivery or pickup?
      </h3>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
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
          className={`flex h-11 items-center justify-center gap-2 rounded-[10px] border px-3 text-[14px] font-medium leading-tight transition-colors ${
            method === "delivery"
              ? "border-foreground bg-secondary text-foreground ring-1 ring-foreground"
              : "border-border-subtle bg-background text-foreground/80 hover:border-foreground/40"
          } ${!deliveryAllowed ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <Truck className="h-4 w-4 shrink-0 text-foreground/70" />
          Delivery
        </button>
        <button
          type="button"
          onClick={() => setMethod("pickup")}
          className={`flex h-11 items-center justify-center gap-2 rounded-[10px] border px-3 text-[14px] font-medium leading-tight transition-colors ${
            method === "pickup"
              ? "border-foreground bg-secondary text-foreground ring-1 ring-foreground"
              : "border-border-subtle bg-background text-foreground/80 hover:border-foreground/40"
          }`}
        >
          <Store className="h-4 w-4 shrink-0 text-foreground/70" />
          Pickup
        </button>
      </div>

      {hasInflatedMylar ? (
        <p className="mt-3 flex items-start gap-1.5 rounded-md bg-[hsl(var(--logo-pink)/0.10)] px-3 py-2 text-[12px] leading-snug text-foreground/75 ring-1 ring-[hsl(var(--logo-pink)/0.25)]">
          <Wind className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--logo-pink))]" />
          You have inflated mylar balloons in your cart — these are <span className="font-semibold text-foreground">local pickup only</span> and cannot be shipped or delivered.
        </p>
      ) : !deliveryAllowed ? (
        <p className="mt-3 text-[13px] leading-snug text-muted-foreground">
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
            className="field-base h-11 w-full rounded-[10px] border border-border-subtle bg-background px-3 text-[15px] tabular-nums focus:border-foreground focus:outline-none"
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
        <p className="mt-3 text-[13px] leading-snug text-muted-foreground">
          Pick up at {PICKUP_ADDRESS} — usually ready in 2 hours.
        </p>
      )}
    </div>
  );
};

export default FulfillmentPicker;