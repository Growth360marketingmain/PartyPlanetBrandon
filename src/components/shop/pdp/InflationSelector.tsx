import { Wind, Truck, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INFLATION_TIER_LABEL,
  type InflationTier,
} from "@/lib/woo";

export type InflationChoice = "non_inflated" | "inflated";

interface Props {
  value: InflationChoice | null;
  onChange: (next: InflationChoice) => void;
  /** Inflation tier (Standard/Super/Jumbo/Jumbo Plus) used to compute the fee. */
  tier: InflationTier;
  /** Inflation fee for the selected tier (already resolved by the page). */
  fee: number;
}

export const InflationSelector = ({ value, onChange, tier, fee }: Props) => {
  const options: Array<{
    key: InflationChoice;
    label: string;
    extra: string;
  }> = [
    {
      key: "non_inflated",
      label: "Flat (uninflated)",
      extra: "No inflation fee",
    },
    {
      key: "inflated",
      label: "Inflated",
      extra: `+$${fee.toFixed(2)} · ${INFLATION_TIER_LABEL[tier]}`,
    },
  ];

  const selectedLabel = options.find((o) => o.key === value)?.label;

  return (
    <div>
      <p className="mb-3 text-[14px] font-medium text-foreground">
        Inflation:{" "}
        <span className="font-normal text-muted-foreground">{selectedLabel ?? "Choose one to continue"}</span>
      </p>
      <div role="radiogroup" aria-label="Inflation" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const selected = value === o.key;
          return (
            <button
              key={o.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(o.key)}
              className={cn(
                "flex min-h-[48px] w-full items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border-subtle bg-background text-foreground hover:border-foreground",
              )}
            >
              {o.key === "inflated" ? (
                <Wind className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              ) : (
                <Truck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              )}
              <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2 leading-tight">
                <span className="text-[14px]">{o.label}</span>
                <span
                  className={cn(
                    "text-[12.5px] tabular-nums",
                    selected ? "text-background/75" : "text-muted-foreground",
                  )}
                >
                  {o.extra}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex items-start gap-2 text-[13px] leading-snug text-muted-foreground">
        {value === "inflated" ? (
          <Store className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        ) : (
          <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        )}
        <span>
          {value === null ? (
            <>Available non-inflated or inflated — choose above before adding to cart.</>
          ) : value === "inflated" ? (
            <>
              <span className="font-medium text-foreground">Local pickup only.</span>{" "}
              {tier === "air_16_letter_number"
                ? "Filled with air only (no helium) — 16\" letters & numbers don't float. Can't be shipped or delivered."
                : "Inflated mylar balloons can't be shipped or delivered."}
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">Ships flat or pickup.</span> Switch to Inflated for
              in-store {tier === "air_16_letter_number" ? "air fill — these don't float" : "helium fill"} (pickup
              only).
            </>
          )}
        </span>
      </p>
    </div>
  );
};

export default InflationSelector;
