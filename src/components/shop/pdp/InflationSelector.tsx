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
    sub: string;
    extra?: string;
  }> = [
    {
      key: "non_inflated",
      label: "Non-inflated",
      sub: "Ships flat or local pickup",
      extra: "No extra charge",
    },
    {
      key: "inflated",
      label: "Inflated",
      sub: `${INFLATION_TIER_LABEL[tier]} size`,
      extra: `+$${fee.toFixed(2)} · Local pickup only`,
    },
  ];

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
          Inflation
        </p>
        <p className="text-[11px] text-foreground/55">
          Choose how you'd like it
        </p>
      </div>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const selected = value === o.key;
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => onChange(o.key)}
              aria-pressed={selected}
              className={cn(
                "group flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all",
                selected
                  ? "border-foreground bg-foreground text-background shadow-[0_6px_16px_-8px_hsl(220_15%_20%/0.45)]"
                  : "border-border-subtle bg-card text-foreground hover:border-foreground/50",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1",
                  selected
                    ? "bg-background/15 text-background ring-background/30"
                    : "bg-sage-soft/60 text-foreground/70 ring-foreground/10",
                )}
              >
                {o.key === "inflated" ? (
                  <Wind className="h-4 w-4" strokeWidth={2.25} />
                ) : (
                  <Truck className="h-4 w-4" strokeWidth={2.25} />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="text-[13.5px] font-semibold">{o.label}</span>
                <span
                  className={cn(
                    "mt-0.5 text-[11.5px]",
                    selected ? "text-background/75" : "text-foreground/60",
                  )}
                >
                  {o.sub}
                </span>
                <span
                  className={cn(
                    "mt-1 text-[11.5px] font-semibold",
                    selected
                      ? "text-background"
                      : o.key === "inflated"
                        ? "text-[hsl(var(--logo-pink))]"
                        : "text-sage",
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
