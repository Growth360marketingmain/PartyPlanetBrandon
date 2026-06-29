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
          className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-black/5 bg-white px-2.5 py-1 text-[11.5px] font-semibold text-foreground/75 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sage/30 hover:text-sage hover:shadow-md"
        >
          <span className="truncate">{c.label}</span>
          <X className="h-3 w-3 flex-none text-foreground/40 transition-colors group-hover:text-sage" />
        </button>
      ))}
    </div>
  );
};

export default ActiveFilterChips;