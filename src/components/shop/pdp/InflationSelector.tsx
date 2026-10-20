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

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
          Inflation
          {value === null && (
            <span className="rounded-full bg-sage/15 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-[0.12em] text-sage ring-1 ring-sage/25">
              Required
            </span>
          )}
        </p>
        <p className="text-[11px] text-foreground/70">Choose how you'd like it</p>
      </div>
      <div
        className={cn(
          "mt-2 grid grid-cols-2 gap-2 rounded-xl transition-shadow",
          value === null && "p-1 ring-2 ring-sage/40 ring-offset-2 ring-offset-background",
        )}
      >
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
                    selected ? "text-background/80" : "text-foreground/70",
                  )}
                >
                  {o.extra}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div
        className={cn(
          "mt-3 flex items-start gap-2.5 rounded-lg px-3 py-2.5 ring-1",
          value === null
            ? "bg-muted/40 ring-border-subtle"
            : value === "inflated"
              ? "bg-[hsl(var(--logo-pink)/0.06)] ring-[hsl(var(--logo-pink)/0.18)]"
              : "bg-sage/5 ring-sage/15",
        )}
      >
        <span
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
            value === null
              ? "bg-foreground/10 text-foreground/60"
              : value === "inflated"
                ? "bg-[hsl(var(--logo-pink)/0.15)] text-[hsl(var(--logo-pink))]"
                : "bg-sage/15 text-sage",
          )}
        >
          {value === "inflated" ? (
            <Store className="h-3 w-3" strokeWidth={2.5} />
          ) : (
            <Truck className="h-3 w-3" strokeWidth={2.5} />
          )}
        </span>
        <p className="text-[11.5px] leading-snug text-foreground/75">
          {value === null ? (
            <>
              <span className="font-semibold text-foreground">Pick how you'd like it.</span>{" "}
              You'll need to choose Flat or Inflated before adding to cart.
            </>
          ) : value === "inflated" ? (
            <>
              <span className="font-semibold text-foreground">Local pickup only.</span>{" "}
              {tier === "air_16_letter_number"
                ? "Filled with air only (no helium) — 16\" letters & numbers don't float. Can't be shipped or delivered."
                : "Inflated mylar balloons can't be shipped or delivered."}
            </>
          ) : (
            <>
              <span className="font-semibold text-foreground">Ships flat or pickup.</span>{" "}
              Uninflated mylar can be shipped or picked up in store. Switch to Inflated for in-store {tier === "air_16_letter_number" ? "air fill — these don't float" : "helium fill"} (pickup only).
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default InflationSelector;
