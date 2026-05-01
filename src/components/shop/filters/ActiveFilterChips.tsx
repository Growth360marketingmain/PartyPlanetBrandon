import { X } from "lucide-react";
import type { FiltersState } from "./FilterSidebar";
import { COLOR_FILTERS, AUDIENCE_FILTERS } from "@/config/catalog";

export const ActiveFilterChips = ({
  value,
  onChange,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
}) => {
  const chips: { key: string; label: string; clear: () => void }[] = [];

  if (value.onSaleOnly)
    chips.push({ key: "sale", label: "On sale", clear: () => onChange({ ...value, onSaleOnly: false }) });
  if (typeof value.minPrice === "number")
    chips.push({
      key: "min",
      label: `Min $${value.minPrice}`,
      clear: () => onChange({ ...value, minPrice: undefined }),
    });
  if (typeof value.maxPrice === "number")
    chips.push({
      key: "max",
      label: `Max $${value.maxPrice}`,
      clear: () => onChange({ ...value, maxPrice: undefined }),
    });
  for (const slug of value.colors ?? []) {
    const c = COLOR_FILTERS.find((x) => x.slug === slug);
    if (!c) continue;
    chips.push({
      key: `color-${slug}`,
      label: c.name,
      clear: () =>
        onChange({
          ...value,
          colors: (value.colors ?? []).filter((s) => s !== slug).length
            ? (value.colors ?? []).filter((s) => s !== slug)
            : undefined,
        }),
    });
  }
  for (const slug of value.audience ?? []) {
    const a = AUDIENCE_FILTERS.find((x) => x.slug === slug);
    if (!a) continue;
    chips.push({
      key: `audience-${slug}`,
      label: a.name,
      clear: () =>
        onChange({
          ...value,
          audience: (value.audience ?? []).filter((s) => s !== slug).length
            ? (value.audience ?? []).filter((s) => s !== slug)
            : undefined,
        }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.clear}
          className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-[12px] font-medium text-foreground hover:bg-sage hover:text-sage-foreground transition-colors"
        >
          {c.label}
          <X className="h-3 w-3" />
        </button>
      ))}
    </div>
  );
};

export default ActiveFilterChips;
