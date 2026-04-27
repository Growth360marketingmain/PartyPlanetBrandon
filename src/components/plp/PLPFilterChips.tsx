import { X } from "lucide-react";
import type { FilterState } from "@/lib/mockProducts";

type Chip = { key: string; label: string; clear: (n: FilterState) => void };

export const buildChips = (f: FilterState): Chip[] => {
  const chips: Chip[] = [];
  const tagGroups: Array<["gender" | "size" | "season" | "brand", string]> = [
    ["gender", "Gender"], ["size", "Size"], ["season", "Season"], ["brand", "Brand"],
  ];
  for (const [g, label] of tagGroups) {
    f[g].forEach((v) => chips.push({
      key: `${g}:${v}`,
      label: `${label}: ${v}`,
      clear: (n) => n[g].delete(v),
    }));
  }
  if (f.rating > 0) chips.push({ key: "rating", label: `${f.rating}★ & up`, clear: (n) => { n.rating = 0; } });
  if (f.priceMin != null || f.priceMax != null) {
    chips.push({
      key: "price",
      label: `$${f.priceMin ?? 0} – $${f.priceMax ?? "∞"}`,
      clear: (n) => { n.priceMin = null; n.priceMax = null; },
    });
  }
  if (f.onSale) chips.push({ key: "sale", label: "On sale", clear: (n) => { n.onSale = false; } });
  if (f.bestseller) chips.push({ key: "best", label: "Bestsellers", clear: (n) => { n.bestseller = false; } });
  if (f.newOnly) chips.push({ key: "new", label: "New arrivals", clear: (n) => { n.newOnly = false; } });
  return chips;
};

type Props = {
  chips: Chip[];
  onRemove: (chip: Chip) => void;
  onClearAll: () => void;
};

const PLPFilterChips = ({ chips, onRemove, onClearAll }: Props) => {
  if (chips.length === 0) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 animate-fade-in">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemove(chip)}
          className="inline-flex items-center gap-1 rounded-full border border-foreground/15 bg-foreground/5 px-3 py-1 text-xs font-medium text-foreground hover:bg-foreground/10 hover:border-foreground/35 transition-all"
        >
          {chip.label}
          <X className="h-3 w-3" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-semibold text-foreground/60 hover:text-foreground hover:underline ml-1"
      >
        Clear all
      </button>
    </div>
  );
};

export default PLPFilterChips;