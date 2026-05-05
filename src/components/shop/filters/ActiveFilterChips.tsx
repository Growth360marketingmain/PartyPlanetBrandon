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

  const clearAll = () =>
    onChange({ facets: {}, onSaleOnly: false, minPrice: undefined, maxPrice: undefined });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/45">
        Active
      </span>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.clear}
          className="group inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-sage-soft/70 px-3 py-1 text-[12px] font-medium text-foreground transition-all hover:border-sage hover:bg-sage hover:text-sage-foreground"
        >
          {c.label}
          <X className="h-3 w-3 opacity-70 group-hover:opacity-100" />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={clearAll}
          className="ml-1 text-[12px] font-semibold text-foreground/55 underline-offset-4 transition-colors hover:text-sage hover:underline"
        >
          Clear all
        </button>
      )}
    </div>
  );
};

export default ActiveFilterChips;
