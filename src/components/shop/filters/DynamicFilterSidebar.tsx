import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { COLOR_FILTERS } from "@/config/catalog";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";

/** Dynamic, category-driven filter state. */
export type DynamicFiltersState = {
  minPrice?: number;
  maxPrice?: number;
  onSaleOnly?: boolean;
  /** facet_key -> selected raw values */
  facets: Record<string, string[]>;
};

const COLOR_HEX = new Map(COLOR_FILTERS.map((c) => [c.slug, c.hex] as const));
const COLOR_NAME = new Map(COLOR_FILTERS.map((c) => [c.slug, c.name] as const));

const titleCase = (s: string) =>
  s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const Section = ({
  title, count, defaultOpen = true, children,
}: { title: string; count?: number; defaultOpen?: boolean; children: ReactNode }) => {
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
          {typeof count === "number" && count > 0 && (
            <span className="ml-1.5 text-foreground/40 normal-case tracking-normal font-medium">({count})</span>
          )}
        </h3>
        <ChevronDown className={`h-3.5 w-3.5 text-foreground/45 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`grid transition-all duration-300 ease-out ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

const Chip = ({ active, onClick, children }: { active?: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-all ${
      active ? "bg-sage text-sage-foreground shadow-sm" : "bg-sage-soft/70 text-foreground/75 hover:bg-sage-soft"
    }`}
  >
    {children}
  </button>
);

const Check = ({ active, onClick, label, count }: { active?: boolean; onClick: () => void; label: string; count: number }) => (
  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[13.5px] text-foreground/80 hover:bg-sage-soft/60">
    <span className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={!!active}
        onChange={onClick}
        className="h-4 w-4 rounded border-header-border accent-[hsl(var(--sage))]"
      />
      <span>{label}</span>
    </span>
    <span className="text-[11px] tabular-nums text-foreground/40">{count}</span>
  </label>
);

export const DynamicFilterSidebar = ({
  facets, value, onChange, onReset, loading,
}: {
  facets: FacetConfig[];
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  onReset: () => void;
  loading?: boolean;
}) => {
  const toggleFacet = (key: string, val: string) => {
    const cur = new Set(value.facets[key] ?? []);
    if (cur.has(val)) cur.delete(val); else cur.add(val);
    const next = { ...value.facets };
    if (cur.size) next[key] = Array.from(cur);
    else delete next[key];
    onChange({ ...value, facets: next });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <span className="font-display text-[18px] font-medium text-foreground">Filters</span>
        <button type="button" onClick={onReset} className="text-[12px] font-semibold text-sage hover:underline">
          Reset
        </button>
      </div>

      {loading && facets.length === 0 ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-md bg-sage-soft/40" />
          ))}
        </div>
      ) : facets.length === 0 ? (
        <p className="text-[13px] text-foreground/55">No filters available for this category.</p>
      ) : (
        facets.map((f, idx) => {
          const selected = value.facets[f.facet_key] ?? [];

          // Price range
          if (f.facet_key === "price") {
            return (
              <div key={f.facet_key}>
                {idx > 0 && <div className="-mt-3 mb-5 h-px bg-header-border/70" />}
                <Section title={f.facet_label}>
                  <div className="flex items-center gap-2">
                    {(["min", "max"] as const).map((edge) => (
                      <label key={edge} className="flex flex-1 flex-col gap-1">
                        <span className="text-[11px] capitalize text-foreground/55">{edge}</span>
                        <div className="flex items-center rounded-md border border-header-border bg-background px-2.5 focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/15">
                          <span className="text-[13px] text-foreground/50">$</span>
                          <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            value={(edge === "min" ? value.minPrice : value.maxPrice) ?? ""}
                            onChange={(e) => {
                              const n = e.target.value ? Number(e.target.value) : undefined;
                              onChange(edge === "min" ? { ...value, minPrice: n } : { ...value, maxPrice: n });
                            }}
                            className="h-9 w-full bg-transparent px-1 text-[14px] focus:outline-none"
                            placeholder={edge === "min" ? String(f.range?.min ?? 0) : String(f.range?.max ?? 100)}
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                  {f.range && (
                    <p className="mt-2 text-[11px] text-foreground/45">
                      Range ${f.range.min} – ${f.range.max}
                    </p>
                  )}
                </Section>
              </div>
            );
          }

          // On-sale toggle
          if (f.facet_key === "on_sale" || f.display === "toggle") {
            return (
              <div key={f.facet_key}>
                {idx > 0 && <div className="-mt-3 mb-5 h-px bg-header-border/70" />}
                <Section title={f.facet_label}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 hover:bg-sage-soft/60">
                    <input
                      type="checkbox"
                      checked={!!value.onSaleOnly}
                      onChange={(e) => onChange({ ...value, onSaleOnly: e.target.checked })}
                      className="h-4 w-4 rounded border-header-border accent-[hsl(var(--sage))]"
                    />
                    <span>Show on sale only</span>
                  </label>
                </Section>
              </div>
            );
          }

          if (f.values.length === 0) return null;

          // Color swatches
          if (f.display === "swatches") {
            return (
              <div key={f.facet_key}>
                {idx > 0 && <div className="-mt-3 mb-5 h-px bg-header-border/70" />}
                <Section title={f.facet_label} count={f.values.length}>
                  <div className="grid grid-cols-7 gap-2">
                    {f.values.map((v) => {
                      const hex = COLOR_HEX.get(v.value) ?? "#cccccc";
                      const name = COLOR_NAME.get(v.value) ?? titleCase(v.value);
                      const active = selected.includes(v.value);
                      return (
                        <button
                          key={v.value}
                          type="button"
                          onClick={() => toggleFacet(f.facet_key, v.value)}
                          title={`${name} (${v.count})`}
                          aria-label={name}
                          aria-pressed={active}
                          className={`group relative h-7 w-7 rounded-full transition-all ${
                            active ? "ring-2 ring-sage ring-offset-2 ring-offset-background scale-110" : "ring-1 ring-header-border hover:scale-110"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </Section>
              </div>
            );
          }

          // Chips (compact)
          if (f.display === "chips") {
            return (
              <div key={f.facet_key}>
                {idx > 0 && <div className="-mt-3 mb-5 h-px bg-header-border/70" />}
                <Section title={f.facet_label} count={f.values.length}>
                  <div className="flex flex-wrap gap-2">
                    {f.values.slice(0, 24).map((v) => (
                      <Chip key={v.value} active={selected.includes(v.value)} onClick={() => toggleFacet(f.facet_key, v.value)}>
                        {titleCase(v.value)} <span className="ml-1 text-[10.5px] opacity-60">{v.count}</span>
                      </Chip>
                    ))}
                  </div>
                </Section>
              </div>
            );
          }

          // Checkboxes (default, scrollable)
          return (
            <div key={f.facet_key}>
              {idx > 0 && <div className="-mt-3 mb-5 h-px bg-header-border/70" />}
              <Section title={f.facet_label} count={f.values.length}>
                <div className="max-h-56 space-y-0.5 overflow-y-auto pr-1">
                  {f.values.slice(0, 60).map((v) => (
                    <Check
                      key={v.value}
                      active={selected.includes(v.value)}
                      onClick={() => toggleFacet(f.facet_key, v.value)}
                      label={titleCase(v.value)}
                      count={v.count}
                    />
                  ))}
                </div>
              </Section>
            </div>
          );
        })
      )}
    </div>
  );
};

export default DynamicFilterSidebar;