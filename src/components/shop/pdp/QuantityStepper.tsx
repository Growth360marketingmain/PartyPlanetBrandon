import { Minus, Plus } from "lucide-react";

export const QuantityStepper = ({
  value,
  onChange,
  min = 1,
  max = 99,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) => (
  <div className="inline-flex h-[52px] shrink-0 items-center rounded-full border border-border-subtle bg-background">
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      className="flex h-full w-10 items-center justify-center rounded-l-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-30"
      disabled={value <= min}
      aria-label="Decrease quantity"
    >
      <Minus className="h-3.5 w-3.5" />
    </button>
    <span className="w-8 select-none text-center text-[15px] tabular-nums" aria-live="polite" aria-label={`Quantity ${value}`}>{value}</span>
    <button
      type="button"
      onClick={() => onChange(Math.min(max, value + 1))}
      className="flex h-full w-10 items-center justify-center rounded-r-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-30"
      disabled={value >= max}
      aria-label="Increase quantity"
    >
      <Plus className="h-3.5 w-3.5" />
    </button>
  </div>
);

export default QuantityStepper;