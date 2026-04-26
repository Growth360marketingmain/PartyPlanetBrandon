import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  description?: string;
  priceModifier?: number;
  selected: boolean;
  onSelect: () => void;
  icon?: string;
};

const OptionTile = ({ label, description, priceModifier, selected, onSelect, icon }: Props) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full min-h-[64px] items-center gap-3 rounded-[12px] border bg-white px-3 py-3 text-left transition-all duration-200",
        "ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]",
        selected
          ? "border-primary ring-2 ring-primary/40 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.12)]"
          : "border-transparent hover:-translate-y-0.5 hover:ring-black/15",
      )}
    >
      {icon && (
        <span aria-hidden className="text-2xl leading-none">
          {icon}
        </span>
      )}
      <span className="flex-1">
        <span className="block text-[14px] font-semibold text-foreground leading-tight">{label}</span>
        {description && (
          <span className="mt-0.5 block text-[12px] text-muted-foreground leading-tight">{description}</span>
        )}
      </span>
      {typeof priceModifier === "number" && priceModifier > 0 && (
        <span className="text-[12px] font-medium text-foreground/70">+${priceModifier.toFixed(2)}</span>
      )}
      {selected && (
        <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-3 w-3" />
        </span>
      )}
    </button>
  );
};

export default OptionTile;