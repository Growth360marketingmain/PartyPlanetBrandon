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
  <div className="inline-flex h-11 items-center rounded-full border border-header-border bg-white">
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      className="flex h-11 w-11 items-center justify-center rounded-l-full text-foreground hover:bg-sage-soft disabled:opacity-40"
      disabled={value <= min}
      aria-label="Decrease quantity"
    >
      <Minus className="h-4 w-4" />
    </button>
    <span className="w-10 select-none text-center text-[14px] font-semibold tabular-nums">{value}</span>
    <button
      type="button"
      onClick={() => onChange(Math.min(max, value + 1))}
      className="flex h-11 w-11 items-center justify-center rounded-r-full text-foreground hover:bg-sage-soft disabled:opacity-40"
      disabled={value >= max}
      aria-label="Increase quantity"
    >
      <Plus className="h-4 w-4" />
    </button>
  </div>
);

export default QuantityStepper;