import { useState } from "react";
import { ChevronDown, Star, X } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import type { FilterState } from "@/lib/mockProducts";
import { countActiveFilters } from "@/lib/mockProducts";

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

/** Re-skinned filter rail: collapsible groups, swatch swatches for color, pill grid for size. */
const Accordion = ({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-header-border/60 first:border-t-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-3.5 text-sm font-semibold text-foreground"
      >
        {title}
        <ChevronDown className={`h-4 w-4 text-foreground/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
};

const PLPFilterRail = ({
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
      <div className="rounded-2xl border border-header-border/60 bg-card px-4 md:px-5 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground/70">Filters</h2>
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
        <p className="mt-1 text-xs text-foreground/55">
          <span className="font-semibold text-foreground">{visibleCount}</span> of {totalCount}
        </p>

        <div className="mt-4">
          <Accordion title="Show me">
            <ul className="space-y-1">
              {([
                { k: "onSale", label: "On sale" },
                { k: "bestseller", label: "Bestsellers" },
                { k: "newOnly", label: "New arrivals" },
              ] as const).map(({ k, label }) => {
                const checked = filters[k];
                return (
                  <li key={k}>
                    <button
                      type="button"
                      onClick={() => onToggleFlag(k)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                        checked ? "bg-sage-soft/60 text-foreground font-semibold" : "text-foreground/80 hover:bg-sage-soft/40"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          checked ? "border-foreground bg-foreground text-background" : "border-foreground/30"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </span>
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Accordion>

          {hi > lo && (
            <Accordion title="Price">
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
                    value={sliderMin}
                    onChange={(e) => onSetPrice(Number(e.target.value), filters.priceMax ?? hi)}
                    className="h-9 text-sm"
                    aria-label="Minimum price"
                  />
                  <span className="text-xs text-foreground/55">to</span>
                  <Input
                    type="number"
                    value={sliderMax}
                    onChange={(e) => onSetPrice(filters.priceMin ?? lo, Number(e.target.value))}
                    className="h-9 text-sm"
                    aria-label="Maximum price"
                  />
                </div>
              </div>
            </Accordion>
          )}

          <Accordion title="Customer rating">
            <ul className="space-y-1">
              {[4, 3, 2].map((r) => {
                const isActive = filters.rating === r;
                return (
                  <li key={r}>
                    <button
                      type="button"
                      onClick={() => onSetRating(isActive ? 0 : r)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                        isActive ? "bg-sage-soft/60 text-foreground font-semibold" : "text-foreground/80 hover:bg-sage-soft/40"
                      }`}
                    >
                      <span className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${i < r ? "fill-amber-400 text-amber-400" : "fill-none text-foreground/25"}`}
                          />
                        ))}
                      </span>
                      <span className="text-xs">& up</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Accordion>

          {available.size.length > 0 && (
            <Accordion title="Size">
              <div className="flex flex-wrap gap-1.5">
                {available.size.map((v) => {
                  const checked = filters.size.has(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onToggleTag("size", v)}
                      className={`min-w-9 rounded-full px-2.5 py-1 text-xs font-medium border transition-all ${
                        checked
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background text-foreground border-header-border hover:border-foreground/40"
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </Accordion>
          )}

          {available.gender.length > 0 && (
            <Accordion title="Gender / Age">
              <ul className="space-y-1">
                {available.gender.map((v) => {
                  const checked = filters.gender.has(v);
                  return (
                    <li key={v}>
                      <button
                        type="button"
                        onClick={() => onToggleTag("gender", v)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                          checked ? "bg-sage-soft/60 text-foreground font-semibold" : "text-foreground/80 hover:bg-sage-soft/40"
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked ? "border-foreground bg-foreground text-background" : "border-foreground/30"
                          }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        {v}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Accordion>
          )}

          {available.season.length > 0 && (
            <Accordion title="Season" defaultOpen={false}>
              <ul className="space-y-1">
                {available.season.map((v) => {
                  const checked = filters.season.has(v);
                  return (
                    <li key={v}>
                      <button
                        type="button"
                        onClick={() => onToggleTag("season", v)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                          checked ? "bg-sage-soft/60 text-foreground font-semibold" : "text-foreground/80 hover:bg-sage-soft/40"
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked ? "border-foreground bg-foreground text-background" : "border-foreground/30"
                          }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        {v}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Accordion>
          )}

          {available.brand.length > 0 && (
            <Accordion title="Brand" defaultOpen={false}>
              <ul className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {available.brand.map((v) => {
                  const checked = filters.brand.has(v);
                  return (
                    <li key={v}>
                      <button
                        type="button"
                        onClick={() => onToggleTag("brand", v)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                          checked ? "bg-sage-soft/60 text-foreground font-semibold" : "text-foreground/80 hover:bg-sage-soft/40"
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked ? "border-foreground bg-foreground text-background" : "border-foreground/30"
                          }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        {v}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Accordion>
          )}
        </div>
      </div>
    </aside>
  );
};

export default PLPFilterRail;