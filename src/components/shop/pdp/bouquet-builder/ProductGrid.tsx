import { useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import type { SlotItem } from "@/lib/bouquet-slots";
import { familyLatexShade, shadeCss } from "@/lib/latex-shades";

const PAGE = 12;

/** Searchable, paged grid of balloon cards (2 columns on phones, 3 from tablets up). */
export default function ProductGrid({
  items, renderCard, label, colorFilter = false,
}: {
  items: SlotItem[];
  renderCard: (item: SlotItem) => ReactNode;
  label: string;
  colorFilter?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [color, setColor] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  const colors = useMemo(() => {
    if (!colorFilter) return [];
    const s = new Set<string>();
    for (const i of items) for (const f of i.color_family ?? []) if (!/assort/i.test(f)) s.add(f);
    return [...s].sort();
  }, [items, colorFilter]);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((i) => {
    if (q && !i.name.toLowerCase().includes(q)) return false;
    if (color && !(i.color_family ?? []).includes(color)) return false;
    return true;
  });
  const visible = filtered.slice(0, shown);
  const searchable = items.length > PAGE;

  return (
    <div>
      {searchable && (
        <div className="mb-4 space-y-3">
          <label className="relative block">
            <span className="sr-only">Search {label}</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
              placeholder={`Search ${items.length} ${label}`}
              className="field-base h-11 w-full rounded-xl border border-border-subtle bg-card pl-10 pr-10 text-[16px] placeholder:text-muted-foreground focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          {colors.length > 1 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filter by color">
              {colors.map((c) => {
                const on = color === c;
                const shade = familyLatexShade({ name: "", color_family: [c] });
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setColor(on ? null : c); setShown(PAGE); }}
                    className={
                      "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[14px] font-medium transition-colors " +
                      (on ? "border-sage bg-sage-soft text-sage" : "border-border-subtle bg-card text-foreground/80 hover:border-foreground/30")
                    }
                  >
                    <span aria-hidden="true" className="h-4 w-4 rounded-full ring-1 ring-foreground/15" style={{ background: shadeCss(shade) }} />
                    {c}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle px-4 py-10 text-center">
          <p className="text-[15px] font-medium text-foreground">No matches</p>
          <p className="mt-1 text-[14px] text-muted-foreground">Try another name or clear the filters.</p>
          <button type="button" onClick={() => { setQuery(""); setColor(null); }}
            className="mt-3 h-11 rounded-xl px-4 text-[14px] font-semibold text-sage hover:bg-sage-soft">Clear filters</button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {visible.map((item) => <FragmentKey key={item.id}>{renderCard(item)}</FragmentKey>)}
        </ul>
      )}

      {filtered.length > visible.length && (
        <div className="mt-4 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => setShown((n) => n + 24)}
            className="btn-base btn-secondary h-11 rounded-xl px-5 text-[14px] font-semibold"
          >
            Show more {label}
          </button>
          <p className="text-[13px] text-muted-foreground">Showing {visible.length} of {filtered.length}</p>
        </div>
      )}
    </div>
  );
}

function FragmentKey({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
