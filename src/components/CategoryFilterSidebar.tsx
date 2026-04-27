import { Star, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import type { FilterState } from "@/lib/mockProducts";
import { countActiveFilters } from "@/lib/mockProducts";

/**
 * Faceted filter sidebar for category + search PLPs.
 * Stateless — parent owns filter state and writes URL params.
 */
type TagGroupKey = "gender" | "size" | "season" | "brand";

type Props = {
  filters: FilterState;
  available: { gender: string[]; size: string[]; season: string[]; brand: string[] };
  priceBounds: [number, number];
  onToggleTag: (group: TagGroupKey, value: string) => void;
  onSetRating: (rating: number) => void;
  onSetPrice: (min: number | null, max: number | null) => void;
  onToggleFlag: (flag: "onSale" | "bestseller" | "newOnly") => void;
  onClear: () => void;
  totalCount: number;
  visibleCount: number;
};

const groupLabels: Record<TagGroupKey, string> = {
  gender: "Gender / Age",
  size: "Size",
  season: "Season",
  brand: "Brand",
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-5 border-t border-header-border pt-4">
    <h3 className="text-sm font-semibold text-foreground">{title}</h3>
    <div className="mt-2">{children}</div>
  </div>
);

const CategoryFilterSidebar = ({
  filters,
  available,
  priceBounds,
  onToggleTag,
  onSetRating,
  onSetPrice,
  onToggleFlag,
  onClear,
  totalCount,
  visibleCount,
}: Props) => {
  const active = countActiveFilters(filters);
  const [lo, hi] = priceBounds;
  const sliderMin = filters.priceMin ?? lo;
  const sliderMax = filters.priceMax ?? hi;

  return (
    <aside className="w-full">
      <div className="rounded-2xl border border-header-border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Filters</h2>
          {active > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 text-xs font-medium text-sage hover:underline"
            >
              <X className="h-3 w-3" />
              Clear ({active})
            </button>
          )}
        </div>

        <p className="mt-1 text-xs text-header-muted">
          Showing <span className="font-semibold text-foreground">{visibleCount}</span> of {totalCount}
        </p>

        {/* Quick promo flags */}
        <Section title="Show me">
          <ul className="space-y-1.5">
            {[
              { k: "onSale", label: "On sale" },
              { k: "bestseller", label: "Bestsellers" },
              { k: "newOnly", label: "New arrivals" },
            ].map(({ k, label }) => {
              const id = `flag-${k}`;
              const checked = filters[k as "onSale" | "bestseller" | "newOnly"];
              return (
                <li key={k}>
                  <label htmlFor={id} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm text-foreground hover:bg-sage-soft/50">
                    <Checkbox id={id} checked={checked} onCheckedChange={() => onToggleFlag(k as "onSale" | "bestseller" | "newOnly")} />
                    <span className="select-none">{label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Section>

        {/* Price range */}
        {hi > lo && (
          <Section title="Price">
            <div className="px-1">
              <Slider
                min={lo}
                max={hi}
                step={1}
                value={[sliderMin, sliderMax]}
                onValueChange={(v) => onSetPrice(v[0], v[1])}
                className="my-3"
              />
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  inputMode="numeric"
                  value={sliderMin}
                  onChange={(e) => onSetPrice(Number(e.target.value), filters.priceMax ?? hi)}
                  className="h-9 text-sm"
                  aria-label="Minimum price"
                />
                <span className="text-xs text-header-muted">to</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={sliderMax}
                  onChange={(e) => onSetPrice(filters.priceMin ?? lo, Number(e.target.value))}
                  className="h-9 text-sm"
                  aria-label="Maximum price"
                />
              </div>
            </div>
          </Section>
        )}

        {/* Rating */}
        <Section title="Customer rating">
          <ul className="space-y-1">
            {[4, 3, 2].map((r) => {
              const active = filters.rating === r;
              return (
                <li key={r}>
                  <button
                    type="button"
                    onClick={() => onSetRating(active ? 0 : r)}
                    className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-sm hover:bg-sage-soft/50 ${active ? "bg-sage-soft text-foreground font-semibold" : "text-foreground"}`}
                  >
                    <span className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < r ? "fill-amber-400 text-amber-400" : "fill-none text-muted-foreground/40"}`}
                        />
                      ))}
                    </span>
                    <span>& up</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>

        {/* Tag groups */}
        {(Object.keys(groupLabels) as TagGroupKey[]).map((group) => {
          const values = available[group];
          if (!values || values.length === 0) return null;
          return (
            <Section key={group} title={groupLabels[group]}>
              <ul className="space-y-1.5">
                {values.map((value) => {
                  const id = `flt-${group}-${value}`;
                  const checked = filters[group].has(value);
                  return (
                    <li key={value}>
                      <label htmlFor={id} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm text-foreground hover:bg-sage-soft/50">
                        <Checkbox id={id} checked={checked} onCheckedChange={() => onToggleTag(group, value)} />
                        <span className="select-none">{value}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </Section>
          );
        })}
      </div>
    </aside>
  );
};

export default CategoryFilterSidebar;
