import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { DynamicFiltersState } from "./DynamicFilterSidebar";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";
import { prettyFacetValue } from "@/lib/shop/facet-display";

/**
 * One-tap filters for phones and tablets. Shows the highest-value narrowing
 * options inline so shoppers don't have to open the full filter sheet:
 * availability, sale, price bands, then the top values of the first two
 * meaningful facet groups for the list they're looking at.
 */

type PriceBand = { label: string; min?: number; max?: number };

const PRICE_BANDS: PriceBand[] = [
  { label: "Under $10", max: 10 },
  { label: "$10–$25", min: 10, max: 25 },
  { label: "$25–$50", min: 25, max: 50 },
  { label: "$50+", min: 50 },
];

const QUICK_FACET_KEYS = [
  "department",
  "color_family",
  "size_norm",
  "size_group",
  "theme",
  "product_type_norm",
  "balloon_type",
  "occasion",
];

export const QuickFilterBar = ({
  value,
  onChange,
  facets,
  className,
}: {
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  facets: FacetConfig[];
  className?: string;
}) => {
  const quickFacets = useMemo(() => {
    const byKey = new Map(facets.map((f) => [f.facet_key, f]));
    return QUICK_FACET_KEYS.map((k) => byKey.get(k))
      .filter((f): f is FacetConfig => !!f && Array.isArray(f.values) && f.values.length > 1)
      .slice(0, 2);
  }, [facets]);

  const toggleFacetValue = (key: string, val: string) => {
    const cur = new Set(value.facets[key] ?? []);
    if (cur.has(val)) cur.delete(val);
    else cur.add(val);
    const next = { ...value.facets };
    if (cur.size) next[key] = Array.from(cur);
    else delete next[key];
    onChange({ ...value, facets: next });
  };

  const bandActive = (b: PriceBand) =>
    value.minPrice === b.min && value.maxPrice === b.max;

  const toggleBand = (b: PriceBand) =>
    onChange(
      bandActive(b)
        ? { ...value, minPrice: undefined, maxPrice: undefined }
        : { ...value, minPrice: b.min, maxPrice: b.max },
    );

  const chip = (key: string, label: string, active: boolean, onClick: () => void) => (
    <Button
      key={key}
      type="button"
      variant="outline"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 flex-none rounded-xl border px-3.5 text-[12.5px] font-medium shadow-none transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
          : "border-header-border/90 bg-card text-foreground/65 hover:border-foreground/30 hover:bg-muted/55 hover:text-foreground",
      )}
    >
      {label}
    </Button>
  );

  return (
    <div
      className={cn(
        "-mx-3 flex gap-2 overflow-x-auto border-b border-header-border/70 px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-4 sm:px-4",
        className,
      )}
    >
      {chip("stock", "In stock", !!value.inStockOnly, () =>
        onChange({ ...value, inStockOnly: !value.inStockOnly }),
      )}
      {chip("sale", "On sale", !!value.onSaleOnly, () =>
        onChange({ ...value, onSaleOnly: !value.onSaleOnly }),
      )}
      {PRICE_BANDS.map((b) =>
        chip(`price-${b.label}`, b.label, bandActive(b), () => toggleBand(b)),
      )}
      {quickFacets.flatMap((f) =>
        f.values.slice(0, 6).map((v) =>
          chip(
            `${f.facet_key}:${v.value}`,
            prettyFacetValue(v.value),
            (value.facets[f.facet_key] ?? []).includes(v.value),
            () => toggleFacetValue(f.facet_key, v.value),
          ),
        ),
      )}
    </div>
  );
};

export default QuickFilterBar;
