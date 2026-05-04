import { Truck, Store, CheckCircle2, AlertCircle } from "lucide-react";
import { useFulfillment } from "@/lib/woo";

const PICKUP_ADDRESS = "Party Planet — Tampa, FL";

/** Delivery vs pickup picker with ZIP-based eligibility check. */
const FulfillmentPicker = ({ deliveryFee }: { deliveryFee: number }) => {
  const { method, setMethod, zip, setZip, deliveryEligible } = useFulfillment();

  return (
    <div className="rounded-[10px] border border-header-border bg-card p-4">
      <h3 className="text-[13px] font-bold uppercase tracking-wide text-foreground/65">
        Delivery or pickup?
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMethod("delivery")}
          className={`flex items-center gap-2 rounded-md border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
            method === "delivery"
              ? "border-sage bg-sage-soft/60 text-foreground"
              : "border-header-border bg-background text-foreground/70 hover:border-foreground/30"
          }`}
        >
          <Truck className="h-4 w-4 text-sage" />
          Same-day delivery
        </button>
        <button
          type="button"
          onClick={() => setMethod("pickup")}
          className={`flex items-center gap-2 rounded-md border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
            method === "pickup"
              ? "border-sage bg-sage-soft/60 text-foreground"
              : "border-header-border bg-background text-foreground/70 hover:border-foreground/30"
          }`}
        >
          <Store className="h-4 w-4 text-sage" />
          In-store pickup
        </button>
      </div>

      {method === "delivery" ? (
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
                  We deliver to {zip} — flat ${deliveryFee.toFixed(2)} fee
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5" />
                  We don't deliver to {zip} yet — choose pickup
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