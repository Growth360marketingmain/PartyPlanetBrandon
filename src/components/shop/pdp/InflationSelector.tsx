import { Wind, Truck, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INFLATION_TIER_LABEL,
  type InflationTier,
} from "@/lib/woo";

export type InflationChoice = "non_inflated" | "inflated";

interface Props {
  value: InflationChoice;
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

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
          Inflation
        </p>
        <p className="text-[11px] text-foreground/55">Choose how you'd like it</p>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {options.map((o) => {
          const selected = value === o.key;
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => onChange(o.key)}
              aria-pressed={selected}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition-all",
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border-subtle bg-card text-foreground hover:border-foreground/40",
              )}
            >
              {o.key === "inflated" ? (
                <Wind className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
              ) : (
                <Truck className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
              )}
              <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2 leading-tight">
                <span className="text-[12.5px] font-semibold">{o.label}</span>
                <span
                  className={cn(
                    "text-[11px] font-medium tabular-nums",
                    selected ? "text-background/80" : "text-foreground/55",
                  )}
                >
                  {o.extra}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {value === "inflated" ? (
        <p className="mt-2.5 inline-flex items-start gap-1.5 text-[11.5px] leading-snug text-foreground/65">
          <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--logo-pink))]" strokeWidth={2.25} />
          Inflated mylar balloons are <span className="font-semibold text-foreground">local pickup only</span> — shipping isn't available.
        </p>
      ) : (
        <p className="mt-2.5 inline-flex items-start gap-1.5 text-[11.5px] leading-snug text-foreground/65">
          <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={2.25} />
          Non-inflated balloons can be <span className="font-semibold text-foreground">shipped or picked up</span>. Switch to Inflated to add helium fill.
        </p>
      )}
    </div>
  );
};

export default InflationSelector;
