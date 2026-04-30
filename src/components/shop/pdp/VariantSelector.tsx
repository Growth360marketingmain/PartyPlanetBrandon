import type { VariantGroup } from "@/lib/woo";

export type SelectedVariants = Record<string, string>; // groupName -> optionId

export const VariantSelector = ({
  groups,
  value,
  onChange,
}: {
  groups: VariantGroup[];
  value: SelectedVariants;
  onChange: (next: SelectedVariants) => void;
}) => (
  <div className="flex flex-col gap-5">
    {groups.map((g) => {
      const isColor = g.name.toLowerCase() === "color";
      const selected = value[g.name];
      return (
        <div key={g.name}>
          <p className="mb-2 text-[13px] font-semibold text-foreground">
            {g.name}: <span className="font-normal text-foreground/70">{g.options.find((o) => o.id === selected)?.label ?? "Select"}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const active = o.id === selected;
              if (isColor && o.swatch) {
                return (
                  <button
                    key={o.id}
                    type="button"
                    title={o.label}
                    aria-label={o.label}
                    onClick={() => onChange({ ...value, [g.name]: o.id })}
                    className={`relative h-9 w-9 rounded-full ring-offset-2 transition-all ${
                      active ? "ring-2 ring-foreground" : "ring-1 ring-black/15 hover:ring-foreground/40"
                    }`}
                    style={{ backgroundColor: o.swatch }}
                  />
                );
              }
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onChange({ ...value, [g.name]: o.id })}
                  className={`min-w-[44px] rounded-md border px-3 py-2 text-[13px] font-medium transition-all ${
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-header-border bg-white text-foreground hover:border-foreground/40"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    })}
  </div>
);

export default VariantSelector;