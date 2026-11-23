import { useMemo, useState, type ReactNode } from "react";
import { Check as CheckIcon, Search } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { COLOR_FILTERS } from "@/config/catalog";
import type { FacetConfig } from "@/lib/woo/useCategoryFacets";
import { DEFAULT_OPEN_FACETS } from "@/lib/shop/facet-display";

/** Dynamic, category-driven filter state. */
export type DynamicFiltersState = {
  minPrice?: number;
  maxPrice?: number;
  onSaleOnly?: boolean;
  /** Hide backorder-only items — "ready to buy right now". */
  inStockOnly?: boolean;
  /** facet_key -> selected raw values */
  facets: Record<string, string[]>;
};

/** Count of applied filters — shared by every control that shows a badge. */
export function countActiveFilters(value: DynamicFiltersState): number {
  let n = 0;
  if (value.onSaleOnly) n += 1;
  if (value.inStockOnly) n += 1;
  if (value.minPrice != null) n += 1;
  if (value.maxPrice != null) n += 1;
  for (const vals of Object.values(value.facets ?? {})) n += vals.length;
  return n;
}

const COLOR_HEX = new Map<string, string>();
for (const c of COLOR_FILTERS) {
  COLOR_HEX.set(c.slug, c.hex);
  COLOR_HEX.set(c.name.toLowerCase(), c.hex);
  COLOR_HEX.set(c.slug.replace(/-/g, " "), c.hex);
}
// Common fallbacks for facet values that don't map to a defined filter color
const FALLBACK_HEX: Record<string, string> = {
  assorted: "conic-gradient(from 0deg, #ef4444, #f59e0b, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)",
  multi: "conic-gradient(from 0deg, #ef4444, #f59e0b, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)",
  multicolor: "conic-gradient(from 0deg, #ef4444, #f59e0b, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)",
  rainbow: "conic-gradient(from 0deg, #ef4444, #f59e0b, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)",
  neutral: "#a8a29e",
  blue: "#3b82f6",
  green: "#22c55e",
  pink: "#f5a3c7",
  purple: "#7c3aed",
  red: "#d62828",
  orange: "#ff8c1a",
  yellow: "#ffd700",
  white: "#ffffff",
  black: "#1a1a1a",
  gold: "#d4af37",
  silver: "#c0c0c0",
  clear: "#f4f4f4",
};
const COLOR_NAME = new Map(COLOR_FILTERS.map((c) => [c.slug, c.name] as const));

const resolveColorHex = (raw: string): string | undefined => {
  const v = raw.toLowerCase().trim();
  return COLOR_HEX.get(v) ?? COLOR_HEX.get(v.replace(/\s+/g, "-")) ?? FALLBACK_HEX[v];
};

const titleCase = (s: string) =>
  s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const Chip = ({
  active, onClick, children,
}: { active?: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] transition-colors duration-150",
      active
        ? "border-foreground bg-background text-foreground ring-1 ring-foreground"
        : "border-border-subtle bg-background text-foreground/80 hover:border-foreground/50 hover:text-foreground",
    )}
  >
    {children}
  </button>
);

const CheckRow = ({
  active, onClick, label, count, swatch,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  count: number;
  swatch?: string;
}) => {
  const isGradient = !!swatch && (swatch.startsWith("conic") || swatch.startsWith("linear"));
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group flex w-full items-center justify-between gap-3 rounded-md px-1 py-2 text-left text-[14px] transition-colors",
        active ? "text-foreground" : "text-foreground/80 hover:text-foreground",
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {swatch && (
          <span
            aria-hidden
            className="inline-block h-4 w-4 flex-none rounded-full ring-1 ring-foreground/10"
            style={isGradient ? { background: swatch } : { backgroundColor: swatch }}
          />
        )}
        <span className={cn("truncate", active && "font-medium")}>{label}</span>
        <span className="flex-none text-[11.5px] tabular-nums text-muted-foreground">
          {count.toLocaleString()}
        </span>
      </span>
      {active && <CheckIcon aria-hidden className="h-4 w-4 flex-none text-sage" strokeWidth={2.25} />}
    </button>
  );
};

/** Tiny inline search for long facet lists. */
const FacetSearch = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div className="relative mb-2">
    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-9 w-full rounded-md border-0 bg-secondary pl-8 pr-2 text-[13px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
    />
  </div>
);

export const DynamicFilterSidebar = ({
  facets, value, onChange, onReset: _onReset, loading,
}: {
  facets: FacetConfig[];
  value: DynamicFiltersState;
  onChange: (next: DynamicFiltersState) => void;
  onReset: () => void;
  loading?: boolean;
}) => {
  // `null` = untouched, so the most useful groups start open. Once the shopper
  // opens/closes anything we respect their choice exactly.
  const [openIds, setOpenIds] = useState<string[] | null>(null);
  const effectiveOpenIds = useMemo(() => {
    if (openIds) return openIds;
    const present = new Set(facets.map((f) => f.facet_key));
    const auto = DEFAULT_OPEN_FACETS.filter((k) => present.has(k));
    // Also open any group that already has a selection applied.
    for (const [k, vals] of Object.entries(value.facets ?? {})) {
      if (vals.length && present.has(k) && !auto.includes(k)) auto.push(k);
    }
    return auto;
  }, [openIds, facets, value.facets]);

  // Per-facet inline search query (Theme, Character, Brand…)
  const [queries, setQueries] = useState<Record<string, string>>({});
  const setQuery = (k: string, v: string) => setQueries((q) => ({ ...q, [k]: v }));

  const toggleFacet = (key: string, val: string) => {
    const cur = new Set(value.facets[key] ?? []);
    if (cur.has(val)) cur.delete(val); else cur.add(val);
    const next = { ...value.facets };
    if (cur.size) next[key] = Array.from(cur);
    else delete next[key];
    onChange({ ...value, facets: next });
  };

  if (loading && facets.length === 0) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-[52px] animate-pulse rounded-lg border border-border-subtle bg-card" />
        ))}
      </div>
    );
  }

  if (facets.length === 0) {
    return (
      <p className="px-1 py-6 text-[13px] text-foreground/70">
        No filters available for this category.
      </p>
    );
  }

  const renderBody = (f: FacetConfig) => {
    const selected = value.facets[f.facet_key] ?? [];

    if (f.facet_key === "price") {
      const bands: { label: string; min?: number; max?: number }[] = [
        { label: "Under $10", max: 10 },
        { label: "$10 – $25", min: 10, max: 25 },
        { label: "$25 – $50", min: 25, max: 50 },
        { label: "$50+", min: 50 },
      ];
      const bandActive = (b: { min?: number; max?: number }) =>
        value.minPrice === b.min && value.maxPrice === b.max;
      return (
        <>
          <div className="mb-3 grid grid-cols-2 gap-2">
            {bands.map((b) => (
              <Chip
                key={b.label}
                active={bandActive(b)}
                onClick={() =>
                  onChange(
                    bandActive(b)
                      ? { ...value, minPrice: undefined, maxPrice: undefined }
                      : { ...value, minPrice: b.min, maxPrice: b.max },
                  )
                }
              >
                <span className="w-full text-center">{b.label}</span>
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {(["min", "max"] as const).map((edge) => (
              <label key={edge} className="flex flex-1 flex-col gap-1">
                <span className="text-[12px] capitalize text-muted-foreground">{edge}</span>
                <div className="flex items-center rounded-md border border-border-subtle bg-background px-2.5 transition-colors focus-within:border-foreground">
                  <span className="text-[13px] text-muted-foreground">$</span>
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
            <p className="mt-2 text-[12px] text-muted-foreground">
              Range ${f.range.min} – ${f.range.max}
            </p>
          )}
        </>
      );
    }

    if (f.facet_key === "availability" || f.display === "availability") {
      const checked = !!value.inStockOnly;
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange({ ...value, inStockOnly: !checked })}
          className={cn(
            "group flex w-full items-center justify-between gap-3 rounded-md px-1 py-2 text-left text-[14px] text-foreground/85 transition-colors hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={cn(
                "grid h-[18px] w-[18px] flex-none place-items-center rounded-[4px] border transition-colors duration-150",
                checked ? "border-foreground bg-foreground text-background" : "border-foreground/30 bg-background group-hover:border-foreground/60",
              )}
            >
              {checked && <CheckIcon className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span>In stock only</span>
          </span>
        </button>
      );
    }

    if (f.facet_key === "on_sale" || f.display === "toggle") {
      const checked = !!value.onSaleOnly;
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange({ ...value, onSaleOnly: !checked })}
          className={cn(
            "group flex w-full items-center justify-between gap-3 rounded-md px-1 py-2 text-left text-[14px] text-foreground/85 transition-colors hover:text-foreground",
          )}
        >
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={cn(
                "grid h-[18px] w-[18px] flex-none place-items-center rounded-[4px] border transition-colors duration-150",
                checked ? "border-foreground bg-foreground text-background" : "border-foreground/30 bg-background group-hover:border-foreground/60",
              )}
            >
              {checked && <CheckIcon className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span>Show on sale only</span>
          </span>
        </button>
      );
    }

    if (!("values" in f) || !f.values || f.values.length === 0) return null;

    if (f.display === "swatches") {
      return (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {f.values.map((v) => {
            const resolved = resolveColorHex(v.value);
            const hex = resolved ?? "#cccccc";
            const isGradient = hex.startsWith("conic") || hex.startsWith("linear");
            const name = COLOR_NAME.get(v.value.toLowerCase().replace(/\s+/g, "-")) ?? titleCase(v.value);
            const active = selected.includes(v.value);
            const lc = v.value.toLowerCase();
            const isLight = ["white", "clear", "ivory", "cream", "pastel"].some((k) => lc.includes(k));
            return (
              <button
                key={v.value}
                type="button"
                onClick={() => toggleFacet(f.facet_key, v.value)}
                aria-pressed={active}
                aria-label={`${name} (${v.count})`}
                title={`${name} (${v.count})`}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full transition-shadow focus-visible:outline-none",
                  active
                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                    : "hover:ring-2 hover:ring-foreground/30 hover:ring-offset-2 hover:ring-offset-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                )}
              >
                <span
                  className={cn("inline-block h-7 w-7 rounded-full ring-1", isLight ? "ring-border" : "ring-foreground/10")}
                  style={isGradient ? { background: hex } : { backgroundColor: hex }}
                />
              </button>
            );
          })}
        </div>
      );
    }

    if (f.display === "chips") {
      const showSearch = f.values.length > 12;
      const q = (queries[f.facet_key] ?? "").toLowerCase();
      const filtered = q ? f.values.filter((v) => v.value.toLowerCase().includes(q)) : f.values;
      return (
        <>
          {showSearch && (
            <FacetSearch
              value={queries[f.facet_key] ?? ""}
              onChange={(v) => setQuery(f.facet_key, v)}
              placeholder={`Search ${f.facet_label.toLowerCase()}…`}
            />
          )}
          <div className="flex flex-wrap gap-1.5">
            {filtered.slice(0, 36).map((v) => (
              <Chip
                key={v.value}
                active={selected.includes(v.value)}
                onClick={() => toggleFacet(f.facet_key, v.value)}
              >
                <span>{titleCase(v.value)}</span>
                <span className="ml-0.5 text-[10.5px] opacity-60">{v.count}</span>
              </Chip>
            ))}
            {filtered.length === 0 && (
              <p className="px-1 text-[12px] text-foreground/45">No matches.</p>
            )}
          </div>
        </>
      );
    }

    // Checkboxes (default)
    const showSearch = f.values.length > 8;
    const q = (queries[f.facet_key] ?? "").toLowerCase();
    const filtered = q ? f.values.filter((v) => v.value.toLowerCase().includes(q)) : f.values;
    const isColor = f.facet_key === "color_family" || f.facet_key === "color_exact";
    return (
      <>
        {showSearch && (
          <FacetSearch
            value={queries[f.facet_key] ?? ""}
            onChange={(v) => setQuery(f.facet_key, v)}
            placeholder={`Search ${f.facet_label.toLowerCase()}…`}
          />
        )}
        <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/10">
          {filtered.slice(0, 80).map((v) => (
            <CheckRow
              key={v.value}
              active={selected.includes(v.value)}
              onClick={() => toggleFacet(f.facet_key, v.value)}
              label={titleCase(v.value)}
              count={v.count}
              swatch={isColor ? resolveColorHex(v.value) : undefined}
            />
          ))}
          {filtered.length === 0 && (
            <p className="px-2 py-1 text-[12px] text-foreground/45">No matches.</p>
          )}
        </div>
      </>
    );
  };

  return (
    <Accordion
      type="multiple"
      value={effectiveOpenIds}
      onValueChange={setOpenIds}
      className="space-y-2"
    >
      {facets.map((f) => {
        const selected = value.facets[f.facet_key] ?? [];
        return (
          <AccordionItem
            key={f.facet_key}
            value={f.facet_key}
            className="rounded-lg border border-border-subtle bg-card px-4"
          >
            <AccordionTrigger className="group py-3.5 hover:no-underline">
              <div className="flex flex-1 items-center gap-2 pr-2 text-left">
                <h3 className="text-[14px] font-medium leading-none text-foreground">
                  {f.facet_label}
                </h3>
                {selected.length > 0 ? (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground px-1.5 text-[10.5px] font-medium text-background">
                    {selected.length}
                  </span>
                ) : null}
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 pt-1">
              {renderBody(f)}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
};

export default DynamicFilterSidebar;