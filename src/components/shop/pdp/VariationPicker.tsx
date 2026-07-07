import { useMemo } from "react";
import type { VariationAttribute, VariationOption } from "@/lib/woo";

export type SelectedAttrs = Record<string, string>;

/**
 * Real-variations selector. Disables options that are not available in
 * combination with the current selection so customers can't pick a
 * non-existent variant.
 */
export const VariationPicker = ({
  attributes,
  variations,
  value,
  onChange,
}: {
  attributes: VariationAttribute[];
  variations: VariationOption[];
  value: SelectedAttrs;
  onChange: (next: SelectedAttrs) => void;
}) => {
  // For each attribute compute, per option value, whether it's reachable
  // (compatible with the other current selections) and the SUM of remaining
  // stock across the matching variations. We also distinguish "exists but
  // out of stock" so we can disable + label those instead of just hiding.
  type OptionMeta = {
    reachable: boolean; // exists for current other-selections AND in stock
    exists: boolean;    // exists for current other-selections (any stock)
    stock: number | null; // total remaining stock across matching variations; null = unmanaged
    anyUnmanaged: boolean; // if any matching variation does not track stock
  };
  const availability = useMemo(() => {
    const out: Record<string, Map<string, OptionMeta>> = {};
    for (const attr of attributes) {
      const otherSelections = Object.fromEntries(
        Object.entries(value).filter(([k]) => k !== attr.name),
      );
      const compatible = variations.filter((v) =>
        Object.entries(otherSelections).every(
          ([k, val]) => !val || (v.attributes[k] ?? "").toLowerCase() === val.toLowerCase(),
        ),
      );
      const map = new Map<string, OptionMeta>();
      for (const v of compatible) {
        const raw = v.attributes[attr.name];
        if (!raw) continue;
        const key = raw.toLowerCase();
        const prev = map.get(key) ?? {
          reachable: false,
          exists: false,
          stock: 0,
          anyUnmanaged: false,
        };
        prev.exists = true;
        // A variation is "reachable" only when it's marked in-stock AND
        // either has unmanaged stock or has a positive stockQuantity.
        const positive = v.stockQuantity == null ? true : v.stockQuantity > 0;
        if (v.inStock && positive) prev.reachable = true;
        if (v.stockQuantity == null) {
          prev.anyUnmanaged = true;
        } else if (prev.stock != null) {
          prev.stock += Math.max(0, v.stockQuantity);
        }
        map.set(key, prev);
      }
      // If anyUnmanaged is true for an option, show no number (just "In stock").
      for (const meta of map.values()) {
        if (meta.anyUnmanaged) meta.stock = null;
      }
      out[attr.name] = map;
    }
    return out;
  }, [attributes, variations, value]);

  return (
    <div className="flex flex-col gap-5">
      {attributes.map((attr) => {
        const selected = value[attr.name];
        const meta = availability[attr.name] ?? new Map();
        return (
          <div key={attr.name}>
            <p className="mb-2 text-[13px] font-semibold text-foreground">
              {attr.name}: <span className="font-normal text-foreground/70">{selected ?? "Select"}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {attr.options.map((option) => {
                const key = option.toLowerCase();
                const m = meta.get(key);
                const active = selected?.toLowerCase() === key;
                const exists = !!m?.exists;
                const reachable = !!m?.reachable;
                const stock = m?.stock ?? null;
                const isLow = reachable && stock != null && stock > 0 && stock <= 5;
                // Treat zero-stock or non-reachable existing variations as sold out.
                const oos =
                  exists && (!reachable || (stock != null && stock <= 0));
                const tooltip = !exists
                  ? `${option} — unavailable with current selection`
                  : oos
                    ? `${option} — out of stock`
                    : stock != null
                      ? `${option} — ${stock} left`
                      : option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={(!reachable || oos) && !active}
                    onClick={() => onChange({ ...value, [attr.name]: option })}
                    title={tooltip}
                    aria-label={tooltip}
                    className={[
                      "relative inline-flex min-w-[48px] items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-[13px] font-medium transition-all",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : reachable && !oos
                          ? "border-header-border bg-white text-foreground hover:border-foreground/40"
                          : "cursor-not-allowed border-header-border/50 bg-muted/30 text-foreground/35 line-through",
                    ].join(" ")}
                  >
                    <span>{option}</span>
                    {reachable && !oos && stock != null && stock > 0 && (
                      <span
                        className={[
                          "rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums",
                          active
                            ? "bg-background/15 text-background"
                            : isLow
                              ? "bg-destructive/10 text-destructive"
                              : "bg-foreground/8 text-foreground/65",
                        ].join(" ")}
                      >
                        {isLow ? `Only ${stock} left` : `${stock} left`}
                      </span>
                    )}
                    {oos && (
                      <span className="rounded-full bg-foreground/8 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground/70">
                        Sold out
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {selected && (() => {
              const m = meta.get(selected.toLowerCase());
              if (!m) return null;
              if (!m.reachable || (m.stock != null && m.stock <= 0)) {
                return (
                  <p className="mt-2 text-[11.5px] font-medium text-destructive">Out of stock</p>
                );
              }
              if (m.stock != null && m.stock > 0 && m.stock <= 5) {
                return (
                  <p className="mt-2 text-[11.5px] font-semibold text-destructive">
                    Only {m.stock} left!
                  </p>
                );
              }
              return null;
            })()}
          </div>
        );
      })}
    </div>
  );
};

export default VariationPicker;