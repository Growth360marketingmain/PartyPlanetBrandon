import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Search } from "lucide-react";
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

  // A search or colour filter belongs to one kind of pick: clear it when the
  // picker reopens for a different step, so a topper search can't empty the
  // weight list. Reopening the same step keeps the shopper's filter.
  const lastTitle = useRef("");
  useEffect(() => {
    if (!open || title === lastTitle.current) return;
    lastTitle.current = title;
    setQuery("");
    setActiveColor(null);
  }, [open, title]);

  // Lock body scroll while open + close on ESC.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // All distinct color families across items (only used when colorFilter is on)
  const allColors = useMemo(() => {
    if (!colorFilter) return [] as string[];
    const s = new Set<string>();
    for (const i of items) for (const f of i.color_family ?? []) s.add(f);
    return [...s].sort();
  }, [items, colorFilter]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = items.filter((i) => {
    if (q && !(i.name.toLowerCase().includes(q) || (i.sku ?? "").toLowerCase().includes(q))) return false;
    if (activeColor && !(i.color_family ?? []).includes(activeColor)) return false;
    return true;
  });

  // Rendered on <body>: the product column keeps a transform after its entrance
  // animation, which would otherwise trap this fixed overlay inside the column.
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/50 p-3 pb-[calc(env(safe-area-inset-bottom)+5rem)] backdrop-blur-md sm:p-6 sm:pb-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-background shadow-[0_30px_80px_-20px_hsl(var(--foreground)/0.45)] ring-1 ring-border-subtle animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle bg-[linear-gradient(180deg,hsl(var(--cream)/0.4),transparent)] px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/45">Choose</p>
            <h3 className="mt-1 font-display text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[12px] text-foreground/60">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle text-foreground/60 transition-colors hover:border-foreground/40 hover:bg-foreground/5 hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-border-subtle px-5 py-3.5 sm:px-6 sm:py-4">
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

        <div className="flex-1 overflow-y-auto bg-[linear-gradient(180deg,hsl(var(--cream)/0.15),transparent)] p-4 sm:p-5">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-foreground/70">
              <p className="font-medium">No matches found.</p>
              <p className="mt-1 text-foreground/40">Try clearing filters or searching a different term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((item) => {
                const selected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPick(item)}
                    className={
                      "group relative flex flex-col gap-2 overflow-hidden rounded-2xl border bg-background p-2.5 text-left transition-all hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 " +
                      (selected
                        ? "border-foreground shadow-[0_8px_24px_-8px_hsl(var(--foreground)/0.35)] ring-2 ring-foreground"
                        : "border-border-subtle hover:border-foreground/50 hover:shadow-[0_8px_20px_-8px_hsl(var(--foreground)/0.22)]")
                    }
                  >
                    <div className={`relative aspect-square w-full overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.6),hsl(var(--background)))] ring-1 transition-[box-shadow,ring] duration-200 ${selected ? "ring-2 ring-foreground shadow-[0_8px_22px_-10px_hsl(var(--foreground)/0.4)]" : "ring-border-subtle/60"}`}>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain p-2 transition-transform duration-300 motion-reduce:transition-none"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-2 text-center text-[11px] font-medium leading-tight text-foreground/70">
                          {item.name}
                        </div>
                      )}
                    </div>
                    <span className="line-clamp-2 px-0.5 text-[11px] font-medium leading-tight text-foreground/70">
                      {item.name}
                    </span>
                    <span className="sr-only">{item.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {onClear && selectedId && (
          <div className="flex justify-end border-t border-border-subtle bg-cream/30 px-5 py-3.5 sm:px-6">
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
    </div>,
    document.body,
  );
}
