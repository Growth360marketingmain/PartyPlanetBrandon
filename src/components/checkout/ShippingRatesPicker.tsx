import { Loader2, Package, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

export type ShippoRate = {
  rateId: string;
  carrier: string;
  service: string;
  serviceToken?: string;
  amount: number;
  currency: string;
  estimatedDays: number | null;
  durationTerms?: string;
  /** Server-issued proof of this rate's price for the quoted address. */
  rateToken?: string;
};

interface Props {
  rates: ShippoRate[];
  loading: boolean;
  error: string | null;
  selectedRateId: string | null;
  onSelect: (rate: ShippoRate) => void;
  onFetch: () => void;
  canFetch: boolean;
}

export const ShippingRatesPicker = ({
  rates, loading, error, selectedRateId, onSelect, onFetch, canFetch,
}: Props) => {
  if (rates.length === 0) {
    return (
      <div className="rounded-md bg-sage-soft/40 p-3 ring-1 ring-sage/20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-[12.5px] text-foreground/70">
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-sage" />}
            {loading
              ? "Fetching live USPS, UPS & FedEx rates…"
              : !canFetch
                ? "Enter your shipping address above — rates will load automatically."
                : "We'll quote live carrier rates from USPS, UPS and FedEx for your address."}
          </p>
          {canFetch && !loading && (
            <button
              type="button"
              onClick={onFetch}
              className="text-[11.5px] font-semibold text-foreground/70 underline-offset-2 hover:text-foreground hover:underline"
            >
              Retry
            </button>
          )}
        </div>
        {error && <p className="mt-2 text-[11.5px] font-medium text-badge-red">{error}</p>}
      </div>
    );
  }

  const sortedRates = rates
    .map((rate) => ({ ...rate, amount: Number(rate.amount) }))
    .filter((rate) => Number.isFinite(rate.amount) && rate.amount > 0)
    .sort((a, b) => a.amount - b.amount);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold text-foreground/65">
          Choose a shipping method — cheapest selected by default
        </p>
        <button
          type="button"
          onClick={onFetch}
          disabled={loading}
          className="text-[11.5px] font-semibold text-foreground/60 underline-offset-2 hover:text-foreground hover:underline"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      <ul role="radiogroup" className="grid gap-2">
        {sortedRates.map((r, idx) => {
          const selected = r.rateId === selectedRateId;
          const cheapest = idx === 0;
          return (
            <li key={r.rateId}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect(r)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-md border p-3 text-left transition-colors",
                  selected
                    ? "border-foreground bg-sage-soft/40 ring-1 ring-foreground"
                    : "border-header-border bg-card hover:border-foreground/40",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                    {r.carrier.toLowerCase().includes("usps") ? (
                      <Package className="h-4 w-4" />
                    ) : (
                      <Truck className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-foreground">
                      {r.carrier} <span className="text-foreground/70 font-medium">· {r.service}</span>
                      {cheapest && (
                        <span className="ml-2 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sage">
                          Lowest
                        </span>
                      )}
                    </p>
                    <p className="text-[11.5px] text-foreground/70">
                      {r.estimatedDays != null
                        ? `Arrives in ~${r.estimatedDays} business day${r.estimatedDays === 1 ? "" : "s"}`
                        : r.durationTerms || "Delivery time varies"}
                    </p>
                  </div>
                </div>
                <span className="text-[14px] font-bold tabular-nums text-foreground">
                  ${r.amount.toFixed(2)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p className="text-[11.5px] font-medium text-badge-red">{error}</p>}
    </div>
  );
};

export default ShippingRatesPicker;