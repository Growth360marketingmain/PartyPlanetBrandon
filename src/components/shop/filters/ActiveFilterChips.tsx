import { X } from "lucide-react";
import type { DynamicFiltersState } from "./DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

const titleCase = (s: string) =>
  s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

type Chip = { key: string; label: string; onRemove: () => void };

export const ActiveFilterChips = ({
  value,
  onChange,
  facets,
}: {
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  facets: FacetConfig[];
}) => {
  const facetLabelByKey = new Map(facets.map((f) => [f.facet_key, f.facet_label]));

  const chips: Chip[] = [];

  if (value.onSaleOnly) {
    chips.push({
      key: "on_sale",
      label: "On sale",
      onRemove: () => onChange({ ...value, onSaleOnly: false }),
    });
  }

  if (value.inStockOnly) {
    chips.push({
      key: "in_stock",
      label: "In stock",
      onRemove: () => onChange({ ...value, inStockOnly: false }),
    });
  }

  if (value.minPrice != null) {
    chips.push({
      key: "min_price",
      label: `Min $${value.minPrice}`,
      onRemove: () => onChange({ ...value, minPrice: undefined }),
    });
  }
  if (value.maxPrice != null) {
    chips.push({
      key: "max_price",
      label: `Max $${value.maxPrice}`,
      onRemove: () => onChange({ ...value, maxPrice: undefined }),
    });
  }

  for (const [facetKey, vals] of Object.entries(value.facets)) {
    const facetLabel = facetLabelByKey.get(facetKey) ?? titleCase(facetKey);
    for (const v of vals) {
      chips.push({
        key: `${facetKey}:${v}`,
        label: `${facetLabel}: ${titleCase(v)}`,
        onRemove: () => {
          const next = { ...value.facets };
          const remaining = (next[facetKey] ?? []).filter((x) => x !== v);
          if (remaining.length) next[facetKey] = remaining;
          else delete next[facetKey];
          onChange({ ...value, facets: next });
        },
      });
    }
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.onRemove}
          aria-label={`Remove filter ${c.label}`}
          className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-sage/25 bg-sage-soft/60 py-1 pl-2.5 pr-1.5 text-[11.5px] font-semibold text-foreground/80 shadow-[0_1px_0_hsl(var(--sage)/0.08)] transition-all duration-150 hover:-translate-y-0.5 hover:border-sage/60 hover:bg-sage hover:text-sage-foreground hover:shadow-[0_4px_12px_-4px_hsl(var(--sage)/0.45)]"
        >
          <span className="truncate">{c.label}</span>
          <span className="grid h-4 w-4 flex-none place-items-center rounded-full bg-foreground/10 text-foreground/60 transition-colors group-hover:bg-white/25 group-hover:text-sage-foreground">
            <X className="h-2.5 w-2.5" strokeWidth={2.75} />
          </span>
        </button>
      ))}
    </div>
  );
};

export default ActiveFilterChips;