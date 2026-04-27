import { Link } from "react-router-dom";
import type { VariantOption } from "@/lib/productCatalog";

type Props = {
  variants: VariantOption[];
  selected: Record<string, string>;
  onChange: (group: string, value: string) => void;
};

const VariantPicker = ({ variants, selected, onChange }: Props) => {
  if (!variants?.length) return null;
  return (
    <div className="space-y-6">
      {variants.map((v) => {
        const isColor = v.group.toLowerCase() === "color" && v.swatches;
        const current = selected[v.group];
        return (
          <div key={v.group}>
            <div className="flex items-baseline justify-between mb-2.5">
              <p className="text-[13px] text-foreground">
                <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-foreground/55">
                  {v.group}
                </span>
                <span className="ml-2 font-semibold">{current ?? "Select"}</span>
              </p>
              {v.group.toLowerCase() === "size" && (
                <Link to="/size-guide" className="text-[12px] text-sage font-medium hover:underline">
                  Size guide
                </Link>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {v.values.map((val) => {
                const active = current === val;
                if (isColor) {
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onChange(v.group, val)}
                      title={val}
                      aria-label={val}
                      aria-pressed={active}
                      className={`relative h-10 w-10 rounded-full transition-all ${
                        active
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-105"
                          : "ring-1 ring-header-border hover:ring-foreground/40"
                      }`}
                    >
                      <span
                        className="absolute inset-1 rounded-full"
                        style={{ background: v.swatches![val] }}
                      />
                    </button>
                  );
                }
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onChange(v.group, val)}
                    aria-pressed={active}
                    className={`min-w-[48px] px-4 h-10 rounded-full border text-[13px] font-semibold transition-all ${
                      active
                        ? "border-foreground bg-foreground text-background scale-[1.03]"
                        : "border-header-border bg-card text-foreground hover:border-foreground/50"
                    }`}
                  >
                    {val}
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

export default VariantPicker;