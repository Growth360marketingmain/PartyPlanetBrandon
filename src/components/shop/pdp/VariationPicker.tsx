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
  // For each attribute compute which option values are reachable given the
  // current selection of every OTHER attribute.
  const availability = useMemo(() => {
    const out: Record<string, Set<string>> = {};
    for (const attr of attributes) {
      const otherSelections = Object.fromEntries(
        Object.entries(value).filter(([k]) => k !== attr.name),
      );
      const compatible = variations.filter((v) =>
        Object.entries(otherSelections).every(([k, val]) =>
          !val || (v.attributes[k] ?? "").toLowerCase() === val.toLowerCase(),
        ),
      );
      out[attr.name] = new Set(
        compatible
          .filter((v) => v.inStock)
          .map((v) => (v.attributes[attr.name] ?? ""))
          .filter(Boolean)
          .map((s) => s.toLowerCase()),
      );
    }
    return out;
  }, [attributes, variations, value]);

  return (
    <div className="flex flex-col gap-5">
      {attributes.map((attr) => {
        const selected = value[attr.name];
        const reachable = availability[attr.name] ?? new Set<string>();
        return (
          <div key={attr.name}>
            <p className="mb-2 text-[13px] font-semibold text-foreground">
              {attr.name}: <span className="font-normal text-foreground/70">{selected ?? "Select"}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {attr.options.map((option) => {
                const active = selected?.toLowerCase() === option.toLowerCase();
                const available = reachable.has(option.toLowerCase());
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={!available && !active}
                    onClick={() => onChange({ ...value, [attr.name]: option })}
                    className={[
                      "min-w-[44px] rounded-md border px-3 py-2 text-[13px] font-medium transition-all",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : available
                          ? "border-header-border bg-white text-foreground hover:border-foreground/40"
                          : "cursor-not-allowed border-header-border/50 bg-muted/30 text-foreground/30 line-through",
                    ].join(" ")}
                    title={available ? option : `${option} — unavailable`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default VariationPicker;