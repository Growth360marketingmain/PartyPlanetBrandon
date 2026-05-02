import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { COLOR_FILTERS, AUDIENCE_FILTERS, isCostumesPath } from "@/config/catalog";

export interface FiltersState {
  minPrice?: number;
  maxPrice?: number;
  onSaleOnly?: boolean;
  colors?: string[];
  audience?: string[];
}

const FilterSection = ({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/55">
          {title}
        </h3>
        <ChevronDown
          className={`h-3.5 w-3.5 text-foreground/45 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ease-out ${
          open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

export const FilterSidebar = ({
  value,
  onChange,
  onReset,
  activePath,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  onReset: () => void;
  /** Used to show contextual filters (e.g. Audience under Costumes). */
  activePath?: string[];
}) => {
  const toggleColor = (slug: string) => {
    const set = new Set(value.colors ?? []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    onChange({ ...value, colors: set.size ? Array.from(set) : undefined });
  };

  const toggleAudience = (slug: string) => {
    const set = new Set(value.audience ?? []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    onChange({ ...value, audience: set.size ? Array.from(set) : undefined });
  };

  const showAudience = isCostumesPath(activePath ?? []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <span className="font-display text-[18px] font-medium text-foreground">Filters</span>
        <button
          type="button"
          onClick={onReset}
          className="text-[12px] font-semibold text-sage hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Audience (contextual — Costumes only) */}
      {showAudience && (
        <>
          <FilterSection title="Audience">
            <div className="flex flex-wrap gap-2">
              {AUDIENCE_FILTERS.map((a) => {
                const active = value.audience?.includes(a.slug);
                return (
                  <button
                    key={a.slug}
                    type="button"
                    onClick={() => toggleAudience(a.slug)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                      active
                        ? "bg-sage text-sage-foreground shadow-sm"
                        : "bg-sage-soft/70 text-foreground/75 hover:bg-sage-soft"
                    }`}
                  >
                    {a.name}
                  </button>
                );
              })}
            </div>
          </FilterSection>
          <div className="h-px bg-header-border/70" />
        </>
      )}

      {/* Price */}
      <FilterSection title="Price">
        <div className="flex items-center gap-2">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-foreground/55">Min</span>
            <div className="flex items-center rounded-md border border-header-border bg-background px-2.5 transition-colors focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/15">
              <span className="text-[13px] text-foreground/50">$</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={value.minPrice ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    minPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="h-9 w-full bg-transparent px-1 text-[14px] focus:outline-none"
                placeholder="0"
              />
            </div>
          </label>
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] text-foreground/55">Max</span>
            <div className="flex items-center rounded-md border border-header-border bg-background px-2.5 transition-colors focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/15">
              <span className="text-[13px] text-foreground/50">$</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={value.maxPrice ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    maxPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="h-9 w-full bg-transparent px-1 text-[14px] focus:outline-none"
                placeholder="100"
              />
            </div>
          </label>
        </div>
      </FilterSection>

      <div className="h-px bg-header-border/70" />

      {/* Color */}
      <FilterSection title="Color">
        <div className="grid grid-cols-7 gap-2">
          {COLOR_FILTERS.map((c) => {
            const active = value.colors?.includes(c.slug);
            const isLight = ["#ffffff", "#f4f4f4", "#f4ead5", "#aaf0c1", "#bfff00", "#ffd800", "#ffd700"].includes(c.hex.toLowerCase());
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggleColor(c.slug)}
                title={c.name}
                aria-label={c.name}
                aria-pressed={active}
                className={`group relative h-7 w-7 rounded-full transition-all ${
                  active
                    ? "ring-2 ring-sage ring-offset-2 ring-offset-background scale-110"
                    : "ring-1 ring-header-border hover:scale-110"
                } ${isLight ? "ring-header-border" : ""}`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
      </FilterSection>

      <div className="h-px bg-header-border/70" />

      {/* Offers */}
      <FilterSection title="Offers">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 hover:bg-sage-soft/60">
          <input
            type="checkbox"
            checked={!!value.onSaleOnly}
            onChange={(e) => onChange({ ...value, onSaleOnly: e.target.checked })}
            className="h-4 w-4 rounded border-header-border accent-[hsl(var(--sage))]"
          />
          <span>Show on sale only</span>
        </label>
      </FilterSection>
    </div>
  );
};

export default FilterSidebar;
