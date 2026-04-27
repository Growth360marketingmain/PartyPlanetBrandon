import type { VariantOption } from "@/lib/productCatalog";

type Props = {
  variants: VariantOption[];
  selected: Record<string, string>;
  onChange: (group: string, value: string) => void;
};

const VariantPicker = ({ variants, selected, onChange }: Props) => {
  if (!variants?.length) return null;
  return (
    <div className="space-y-5">
      {variants.map((v) => {
        const isColor = v.group.toLowerCase() === "color" && v.swatches;
        const current = selected[v.group];
        return (
          <div key={v.group}>
            <div className="flex items-baseline justify-between mb-2">
              <p className="text-[13px] font-medium text-foreground">
                {v.group}: <span className="text-muted-foreground font-normal">{current ?? "Select"}</span>
              </p>
              {v.group.toLowerCase() === "size" && (
                <button className="text-[12px] text-sage hover:underline">Size guide</button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {v.values.map((val) => {
                const active = current === val;
                if (isColor) {
                  return (
                    <button
                      key={val}
                      onClick={() => onChange(v.group, val)}
                      title={val}
                      aria-label={val}
                      aria-pressed={active}
                      className={`relative h-9 w-9 rounded-full border-2 transition ${
                        active ? "border-foreground" : "border-border hover:border-foreground/60"
                      }`}
                      style={{ background: v.swatches![val] }}
                    />
                  );
                }
                return (
                  <button
                    key={val}
                    onClick={() => onChange(v.group, val)}
                    aria-pressed={active}
                    className={`min-w-[44px] px-3 h-10 rounded-md border text-[13px] font-medium transition ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground/60"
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
