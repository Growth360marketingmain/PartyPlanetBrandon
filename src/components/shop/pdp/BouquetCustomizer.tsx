import { Sparkles } from "lucide-react";
import type { CustomizerField, CustomizerValues } from "@/lib/bouquet-customizer";

type Props = {
  fields: CustomizerField[];
  values: CustomizerValues;
  onChange: (next: CustomizerValues) => void;
};

const inputCls =
  "w-full rounded-lg border border-border-subtle bg-background px-3 py-2.5 text-[14px] text-foreground placeholder:text-foreground/40 focus:border-foreground/60 focus:outline-none";

export default function BouquetCustomizer({ fields, values, onChange }: Props) {
  const setValue = (key: string, v: any) => onChange({ ...values, [key]: v });

  return (
    <div className="rounded-2xl border border-border-subtle bg-cream/40 p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-sage" strokeWidth={2} />
        <h2 className="font-display text-[18px] font-medium tracking-[-0.01em]">
          Build your bouquet
        </h2>
      </div>
      <p className="mb-5 text-[12.5px] text-foreground/60">
        Pick what you'd like — every selection is sent to our team so we can build it just right.
      </p>
      <div className="space-y-5">
        {fields.map((f) => {
          const v = values[f.field_key];
          return (
            <div key={f.id} className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-foreground/75">
                {f.label}
                {f.required && <span className="text-destructive">*</span>}
              </label>
              {f.help_text && (
                <p className="text-[11.5px] text-foreground/55">{f.help_text}</p>
              )}

              {f.field_type === "select" && (
                <select
                  value={(v as string) ?? ""}
                  onChange={(e) => setValue(f.field_key, e.target.value || null)}
                  className={inputCls}
                >
                  <option value="">— Select —</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                      {o.priceDelta ? ` (+$${o.priceDelta.toFixed(2)})` : ""}
                    </option>
                  ))}
                </select>
              )}

              {f.field_type === "multiselect" && (
                <div className="flex flex-wrap gap-2">
                  {f.options.map((o) => {
                    const arr = Array.isArray(v) ? (v as string[]) : [];
                    const selected = arr.includes(o.value);
                    const limit = (f.config?.max as number) ?? Infinity;
                    const atLimit = !selected && arr.length >= limit;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        disabled={atLimit}
                        onClick={() =>
                          setValue(
                            f.field_key,
                            selected ? arr.filter((x) => x !== o.value) : [...arr, o.value],
                          )
                        }
                        className={
                          "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors " +
                          (selected
                            ? "border-foreground bg-foreground text-background"
                            : atLimit
                              ? "cursor-not-allowed border-border-subtle text-foreground/35"
                              : "border-border-subtle text-foreground/80 hover:border-foreground/50")
                        }
                      >
                        {o.swatch && (
                          <span
                            className="inline-block h-3.5 w-3.5 rounded-full border border-foreground/20"
                            style={{ backgroundColor: o.swatch }}
                          />
                        )}
                        {o.label}
                        {o.priceDelta ? (
                          <span className="opacity-70">+${o.priceDelta.toFixed(2)}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}

              {f.field_type === "text" && (
                <input
                  type="text"
                  value={(v as string) ?? ""}
                  placeholder={f.config?.placeholder as string}
                  maxLength={(f.config?.max as number) ?? undefined}
                  onChange={(e) => setValue(f.field_key, e.target.value)}
                  className={inputCls}
                />
              )}

              {f.field_type === "textarea" && (
                <textarea
                  value={(v as string) ?? ""}
                  placeholder={f.config?.placeholder as string}
                  rows={3}
                  onChange={(e) => setValue(f.field_key, e.target.value)}
                  className={inputCls}
                />
              )}

              {f.field_type === "number" && (
                <input
                  type="number"
                  inputMode="numeric"
                  value={(v as number | string) ?? ""}
                  placeholder={f.config?.placeholder as string}
                  min={f.config?.min as number}
                  max={f.config?.max as number}
                  onChange={(e) => setValue(f.field_key, e.target.value === "" ? null : Number(e.target.value))}
                  className={inputCls}
                />
              )}

              {f.field_type === "date" && (
                <input
                  type="date"
                  value={(v as string) ?? ""}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setValue(f.field_key, e.target.value || null)}
                  className={inputCls}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}