import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, Search, X } from "lucide-react";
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

const STORAGE_KEY = "pp:filter-sections";

/** Filters that should default to OPEN — most useful for shoppers. */
const PRIORITY_OPEN = new Set([
  "color_family", "color_exact", "size_norm", "price",
  "occasion", "theme", "audience_gender", "balloon_type",
]);

const Section = ({
  id, title, valueCount, optionCount, defaultOpen = true, openMap, setOpenMap, children,
}: {
  id: string;
  title: string;
  valueCount?: number;
  optionCount?: number;
  defaultOpen?: boolean;
  openMap: Record<string, boolean>;
  setOpenMap: (next: Record<string, boolean>) => void;
  children: ReactNode;
}) => {
  const open = openMap[id] ?? defaultOpen;
  const toggle = () => setOpenMap({ ...openMap, [id]: !open });
  return (
    <div className="group/section">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-md py-1 text-left transition-colors"
      >
        <span className="flex items-center gap-2">
          <h3 className="font-display text-[14.5px] font-medium leading-none tracking-tight text-foreground">
            {title}
          </h3>
          {valueCount && valueCount > 0 ? (
            <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage px-1.5 text-[10.5px] font-semibold text-sage-foreground">
              {valueCount}
            </span>
          ) : typeof optionCount === "number" && optionCount > 0 ? (
            <span className="text-[11.5px] font-medium tabular-nums text-foreground/40">{optionCount}</span>
          ) : null}
        </span>
        <ChevronDown className={`h-4 w-4 text-foreground/50 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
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
    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all ${
      active
        ? "border-sage bg-sage text-sage-foreground shadow-sm"
        : "border-header-border/80 bg-background text-foreground/75 hover:border-sage/60 hover:bg-sage-soft/60"
    }`}
  >
    {children}
  </button>
);

const Check = ({ active, onClick, label, count, swatch }: { active?: boolean; onClick: () => void; label: string; count: number; swatch?: string }) => (
  <label
    className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-[13.5px] transition-colors ${
      active ? "bg-sage-soft/70 text-foreground" : "text-foreground/80 hover:bg-sage-soft/50"
    }`}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <input
        type="checkbox"
        checked={!!active}
        onChange={onClick}
        className="h-[15px] w-[15px] flex-none rounded border-header-border accent-[hsl(var(--sage))]"
      />
      {swatch && (
        <span
          aria-hidden
          className="inline-block h-4 w-4 flex-none rounded-full ring-1 ring-black/10"
          style={swatch.startsWith("conic") || swatch.startsWith("linear") ? { background: swatch } : { backgroundColor: swatch }}
        />
      )}
      <span className="truncate">{label}</span>
    </span>
    <span className="flex-none text-[11px] tabular-nums text-foreground/45">{count}</span>
  </label>
);

/** Tiny inline search for long facet lists. */
const FacetSearch = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div className="relative mb-2">
    <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-8 w-full rounded-md border border-header-border bg-background pl-7 pr-2 text-[12.5px] placeholder:text-foreground/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15"
    />
  </div>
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
  // Persist open/closed sections per session.
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(openMap)); } catch { /* ignore */ }
  }, [openMap]);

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

  const totalActive = useMemo(() => {
    let n = 0;
    if (value.onSaleOnly) n++;
    if (value.minPrice != null) n++;
    if (value.maxPrice != null) n++;
    for (const arr of Object.values(value.facets)) n += arr.length;
    return n;
  }, [value]);

  return (
    <div className="flex flex-col">
      <div className="flex items-end justify-between pb-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-[22px] font-medium leading-none tracking-tight text-foreground">
            Filters
          </span>
          {totalActive > 0 && (
            <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-sage px-1.5 text-[11px] font-semibold text-sage-foreground">
              {totalActive}
            </span>
          )}
        </div>
        {totalActive > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/55 transition-colors hover:text-sage"
          >
            Clear
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {loading && facets.length === 0 ? (
        <div className="space-y-3 pt-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-sage-soft/40" />
          ))}
        </div>
      ) : facets.length === 0 ? (
        <p className="text-[13px] text-foreground/55">No filters available for this category.</p>
      ) : (
        <div className="divide-y divide-header-border/60">
        {facets.map((f) => {
          const selected = value.facets[f.facet_key] ?? [];
          const defaultOpen = PRIORITY_OPEN.has(f.facet_key) || selected.length > 0;
          const sectionWrap = (children: ReactNode) => (
            <div key={f.facet_key} className="py-4 first:pt-1 last:pb-1">
              <Section
                id={f.facet_key}
                title={f.facet_label}
                valueCount={selected.length}
                optionCount={"values" in f ? (f.values?.length ?? 0) : undefined}
                defaultOpen={defaultOpen}
                openMap={openMap}
                setOpenMap={setOpenMap}
              >
                {children}
              </Section>
            </div>
          );

          // Price range
          if (f.facet_key === "price") {
            return sectionWrap(
              <>
                <div className="flex items-center gap-2">
                    {(["min", "max"] as const).map((edge) => (
                      <label key={edge} className="flex flex-1 flex-col gap-1">
                        <span className="text-[11px] capitalize text-foreground/55">{edge}</span>
                        <div className="flex items-center rounded-md border border-header-border bg-background px-2.5 transition-colors focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/15">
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
              </>
            );
          }

          // On-sale toggle
          if (f.facet_key === "on_sale" || f.display === "toggle") {
            return sectionWrap(
              <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[14px] text-foreground/80 hover:bg-sage-soft/60">
                    <input
                      type="checkbox"
                      checked={!!value.onSaleOnly}
                      onChange={(e) => onChange({ ...value, onSaleOnly: e.target.checked })}
                      className="h-4 w-4 rounded border-header-border accent-[hsl(var(--sage))]"
                    />
                    <span>Show on sale only</span>
                  </label>
            );
          }

          if (f.values.length === 0) return null;

          // Color swatches
          if (f.display === "swatches") {
            return sectionWrap(
              <div className="grid grid-cols-2 gap-1.5">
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
                      className={`group inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-all ${
                        active ? "bg-sage-soft/80 text-foreground ring-1 ring-sage" : "text-foreground/80 hover:bg-sage-soft/50"
                      }`}
                    >
                      <span
                        className={`relative inline-block h-5 w-5 flex-none rounded-full ring-1 ${
                          active ? "ring-sage shadow-sm" : isLight ? "ring-header-border" : "ring-black/10"
                        }`}
                        style={isGradient ? { background: hex } : { backgroundColor: hex }}
                      />
                      <span className="flex-1 truncate">{name}</span>
                      <span className="text-[10.5px] tabular-nums text-foreground/45">{v.count}</span>
                    </button>
                  );
                })}
              </div>
            );
          }

          // Chips (compact)
          if (f.display === "chips") {
            const showSearch = f.values.length > 12;
            const q = (queries[f.facet_key] ?? "").toLowerCase();
            const filtered = q ? f.values.filter((v) => v.value.toLowerCase().includes(q)) : f.values;
            return sectionWrap(
              <>
                {showSearch && (
                  <FacetSearch value={queries[f.facet_key] ?? ""} onChange={(v) => setQuery(f.facet_key, v)} placeholder={`Search ${f.facet_label.toLowerCase()}…`} />
                )}
                <div className="flex flex-wrap gap-1.5">
                  {filtered.slice(0, 36).map((v) => (
                    <Chip key={v.value} active={selected.includes(v.value)} onClick={() => toggleFacet(f.facet_key, v.value)}>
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

          // Checkboxes (default, scrollable)
          {
            const showSearch = f.values.length > 8;
            const q = (queries[f.facet_key] ?? "").toLowerCase();
            const filtered = q ? f.values.filter((v) => v.value.toLowerCase().includes(q)) : f.values;
            const isColor = f.facet_key === "color_family" || f.facet_key === "color_exact";
            return sectionWrap(
              <>
                {showSearch && (
                  <FacetSearch value={queries[f.facet_key] ?? ""} onChange={(v) => setQuery(f.facet_key, v)} placeholder={`Search ${f.facet_label.toLowerCase()}…`} />
                )}
                <div className="max-h-64 space-y-0.5 overflow-y-auto pr-1">
                  {filtered.slice(0, 80).map((v) => (
                    <Check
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
          }
        })}
        </div>
      )}
    </div>
  );
};

export default DynamicFilterSidebar;