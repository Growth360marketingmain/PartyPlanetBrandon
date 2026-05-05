import { useMemo, useState } from "react";
import { X, Search, Check } from "lucide-react";
import type { SlotItem } from "@/lib/bouquet-slots";

type Props = {
  open: boolean;
  title: string;
  items: SlotItem[];
  selectedId?: string | null;
  onClose: () => void;
  onPick: (item: SlotItem) => void;
  onClear?: () => void;
  /** When true, render a color filter row built from items[].color_family. */
  colorFilter?: boolean;
  /** Subtitle / helper text under the title. */
  subtitle?: string;
};

function colorSwatch(family: string): string {
  const k = family.toLowerCase();
  const map: Record<string, string> = {
    red: "#dc2626", pink: "#ec4899", orange: "#f97316", yellow: "#facc15",
    green: "#16a34a", teal: "#14b8a6", blue: "#2563eb", navy: "#1e3a8a",
    purple: "#7c3aed", lavender: "#a78bfa", white: "#f8fafc", ivory: "#fef9c3",
    cream: "#fef3c7", black: "#0f172a", gray: "#9ca3af", silver: "#cbd5e1",
    gold: "#d4af37", rose: "#f472b6", coral: "#fb7185", mint: "#86efac",
    brown: "#92400e", chrome: "#94a3b8", clear: "transparent",
  };
  return map[k] ?? "hsl(var(--muted))";
}

export default function SlotPickerModal({
  open,
  title,
  items,
  selectedId,
  onClose,
  onPick,
  onClear,
  colorFilter = false,
  subtitle,
}: Props) {
  const [query, setQuery] = useState("");
  const [activeColor, setActiveColor] = useState<string | null>(null);
  if (!open) return null;

  // All distinct color families across items (only used when colorFilter is on)
  const allColors = useMemo(() => {
    if (!colorFilter) return [] as string[];
    const s = new Set<string>();
    for (const i of items) for (const f of i.color_family ?? []) s.add(f);
    return [...s].sort();
  }, [items, colorFilter]);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((i) => {
    if (q && !(i.name.toLowerCase().includes(q) || (i.sku ?? "").toLowerCase().includes(q))) return false;
    if (activeColor && !(i.color_family ?? []).includes(activeColor)) return false;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 backdrop-blur-md sm:items-center animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-t-3xl bg-background shadow-[0_30px_80px_-20px_hsl(var(--foreground)/0.45)] ring-1 ring-border-subtle sm:rounded-3xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle bg-[linear-gradient(180deg,hsl(var(--cream)/0.4),transparent)] px-6 py-5">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-foreground/45">Choose</p>
            <h3 className="mt-1 font-display text-[22px] font-medium leading-tight tracking-[-0.015em]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[12px] text-foreground/60">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle text-foreground/60 transition-colors hover:border-foreground/40 hover:bg-foreground/5 hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-border-subtle px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or SKU…"
              className="w-full rounded-xl border border-border-subtle bg-background py-2.5 pl-10 pr-3 text-[13.5px] transition-all focus:border-foreground/60 focus:outline-none focus:ring-2 focus:ring-foreground/10"
            />
          </div>
          {colorFilter && allColors.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveColor(null)}
                className={
                  "rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all " +
                  (activeColor === null
                    ? "border-foreground bg-foreground text-background"
                    : "border-border-subtle text-foreground/65 hover:border-foreground/50")
                }
              >
                All colors
              </button>
              {allColors.map((c) => {
                const on = activeColor === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setActiveColor(on ? null : c)}
                    className={
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition-all " +
                      (on
                        ? "border-foreground bg-foreground text-background shadow-sm"
                        : "border-border-subtle text-foreground/70 hover:border-foreground/40")
                    }
                  >
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-foreground/15"
                      style={{ backgroundColor: colorSwatch(c) }}
                    />
                    {c}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] text-foreground/50">
            <span>
              {filtered.length} {filtered.length === 1 ? "option" : "options"}
              {(query || activeColor) && ` of ${items.length}`}
            </span>
            {(query || activeColor) && (
              <button
                type="button"
                onClick={() => { setQuery(""); setActiveColor(null); }}
                className="text-foreground/65 underline-offset-2 hover:text-foreground hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto bg-[linear-gradient(180deg,hsl(var(--cream)/0.15),transparent)] p-5">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-foreground/55">
              <p className="font-medium">No matches found.</p>
              <p className="mt-1 text-foreground/40">Try clearing filters or searching a different term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((item) => {
                const selected = item.id === selectedId;
                const fam = item.color_family?.[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPick(item)}
                    className={
                      "group relative flex flex-col gap-2 overflow-hidden rounded-2xl border bg-background p-2.5 text-left transition-all hover:-translate-y-0.5 " +
                      (selected
                        ? "border-foreground shadow-[0_8px_24px_-8px_hsl(var(--foreground)/0.35)] ring-2 ring-foreground"
                        : "border-border-subtle hover:border-foreground/50 hover:shadow-[0_8px_20px_-8px_hsl(var(--foreground)/0.22)]")
                    }
                  >
                    {selected && (
                      <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background shadow-md">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    )}
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.6),hsl(var(--background)))] ring-1 ring-border-subtle/60">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-foreground/30 text-[11px]">
                          No image
                        </div>
                      )}
                      {fam && (
                        <span
                          className="absolute bottom-1.5 left-1.5 h-3.5 w-3.5 rounded-full ring-2 ring-background shadow-sm"
                          style={{ backgroundColor: colorSwatch(fam) }}
                          title={fam}
                        />
                      )}
                    </div>
                    <div className="px-0.5 pb-0.5">
                      <p className="line-clamp-2 text-[12px] font-medium leading-snug text-foreground">
                        {item.name}
                      </p>
                      {item.price != null && item.price > 0 && (
                        <p className="mt-1 text-[11px] font-semibold tabular-nums text-foreground/70">
                          ${item.price.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {onClear && selectedId && (
          <div className="flex justify-end border-t border-border-subtle bg-cream/30 px-6 py-3.5">
            <button
              type="button"
              onClick={() => {
                onClear();
                onClose();
              }}
              className="text-[12.5px] font-medium text-foreground/60 underline-offset-2 hover:text-foreground hover:underline"
            >
              Clear selection
            </button>
          </div>
        )}
      </div>
    </div>
  );
}