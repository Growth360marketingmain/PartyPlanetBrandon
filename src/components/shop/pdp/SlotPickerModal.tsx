import { useState } from "react";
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
};

export default function SlotPickerModal({
  open,
  title,
  items,
  selectedId,
  onClose,
  onPick,
  onClear,
}: Props) {
  const [query, setQuery] = useState("");
  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (i) => i.name.toLowerCase().includes(q) || (i.sku ?? "").toLowerCase().includes(q),
      )
    : items;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-t-2xl bg-background shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h3 className="font-display text-[18px] font-medium tracking-[-0.01em]">
            Choose: {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/60 hover:bg-foreground/5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-border-subtle px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or SKU…"
              className="w-full rounded-lg border border-border-subtle bg-background py-2 pl-9 pr-3 text-[13px] focus:border-foreground/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-foreground/55">
              No items available for this slot yet.
              <br />
              <span className="text-foreground/40">An admin can curate items in the dashboard.</span>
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
                      "group flex flex-col gap-2 overflow-hidden rounded-xl border bg-background p-2 text-left transition-all " +
                      (selected
                        ? "border-foreground ring-2 ring-foreground"
                        : "border-border-subtle hover:border-foreground/50 hover:shadow-md")
                    }
                  >
                    <div className="aspect-square w-full overflow-hidden rounded-lg bg-cream/40">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-foreground/30 text-[11px]">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="px-1">
                      <p className="line-clamp-2 text-[12px] font-medium text-foreground">
                        {item.name}
                      </p>
                      {item.sku && (
                        <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.1em] text-foreground/45">
                          {item.sku}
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
          <div className="flex justify-end border-t border-border-subtle px-5 py-3">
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