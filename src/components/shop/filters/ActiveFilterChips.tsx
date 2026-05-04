import { X } from "lucide-react";
import { COLOR_FILTERS } from "@/config/catalog";
import type { DynamicFiltersState } from "./DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

const titleCase = (s: string) =>
  s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const ActiveFilterChips = ({
  value,
  onChange,
  facets,
}: {
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  facets: FacetConfig[];
}) => {
  const chips: { key: string; label: string; clear: () => void }[] = [];

  if (value.onSaleOnly)
    chips.push({ key: "sale", label: "On sale", clear: () => onChange({ ...value, onSaleOnly: false }) });
  if (typeof value.minPrice === "number")
    chips.push({ key: "min", label: `Min $${value.minPrice}`, clear: () => onChange({ ...value, minPrice: undefined }) });
  if (typeof value.maxPrice === "number")
    chips.push({ key: "max", label: `Max $${value.maxPrice}`, clear: () => onChange({ ...value, maxPrice: undefined }) });

  const labelFor = (k: string) => facets.find((f) => f.facet_key === k)?.facet_label ?? titleCase(k);
  for (const [key, vals] of Object.entries(value.facets)) {
    for (const v of vals) {
      const swatch = COLOR_FILTERS.find((c) => c.slug === v);
      const label = `${labelFor(key)}: ${swatch?.name ?? titleCase(v)}`;
      chips.push({
        key: `${key}-${v}`,
        label,
        clear: () => {
          const next = { ...value.facets };
          const remaining = (next[key] ?? []).filter((x) => x !== v);
          if (remaining.length) next[key] = remaining; else delete next[key];
          onChange({ ...value, facets: next });
        },
      });
    }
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
