import { useMemo } from "react";
import { Check, Palette } from "lucide-react";
import type { SlotItem } from "@/lib/bouquet-slots";
import {
  availablePresets, isPresetApplied, presetLatexPicks, type PresetSeason,
} from "@/lib/bouquet-color-presets";
import { familyLatexShade, resolveLatexShade, shadeCss, type LatexShade } from "@/lib/latex-shades";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useHalloweenSeason } from "@/lib/season/halloween";

type Props = {
  pool: SlotItem[];
  current: SlotItem[];
  total: number;
  maxColors: number;
  onApply: (picks: SlotItem[]) => void;
};

function swatchStyle(item: SlotItem): React.CSSProperties {
  const shade: LatexShade = resolveLatexShade(item) ?? familyLatexShade(item);
  const shine = shade.finish === "chrome" || shade.finish === "metallic";
  return {
    background: `radial-gradient(circle at 32% 28%, ${shadeCss(shade, shine ? 30 : 22, -10)} 0%, ${shadeCss(shade)} 45%, ${shadeCss(shade, -16, 4)} 100%)`,
  };
}

/** One-tap palettes for the latex step; picks real in-stock balloons only. */
export default function BouquetColorPresets({ pool, current, total, maxColors, onApply }: Props) {
  const xmas = useChristmasSeason().active;
  const halloween = useHalloweenSeason().active;
  const presets = useMemo(() => {
    const seasons: PresetSeason[] = [];
    if (xmas) seasons.push("christmas");
    if (halloween) seasons.push("halloween");
    return availablePresets(pool, maxColors, seasons);
  }, [pool, maxColors, xmas, halloween]);

  if (presets.length === 0 || total <= 0) return null;

  return (
    <section aria-label="Quick color palettes" className="mb-4">
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
          <Palette className="h-3.5 w-3.5 text-sage" /> Quick palettes
        </p>
        <p className="text-[11px] text-foreground/55">One tap fills all {total}</p>
      </div>
      <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {presets.map((p) => {
          const applied = isPresetApplied(current, p.items, total);
          const picks = presetLatexPicks(p.items, total);
          const counts = p.items.map((it) => picks.filter((x) => x.id === it.id).length);
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={applied}
              title={p.items.map((it, i) => `${counts[i]}× ${it.name}`).join(", ")}
              onClick={() => onApply(picks)}
              className={
                "group relative flex min-w-[148px] shrink-0 snap-start flex-col gap-2 rounded-xl border p-2.5 text-left transition-all sm:min-w-0 " +
                (applied
                  ? "border-sage bg-sage-soft/40 ring-1 ring-sage/30"
                  : "border-border-subtle bg-background hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-sm")
              }
            >
              <span className="flex items-center">
                {p.items.map((it, i) => (
                  <span
                    key={it.id}
                    aria-hidden
                    className="h-6 w-6 rounded-full shadow-[inset_0_-2px_4px_hsl(var(--foreground)/0.15)] ring-2 ring-background"
                    style={{ ...swatchStyle(it), marginLeft: i === 0 ? 0 : -6, zIndex: p.items.length - i }}
                  />
                ))}
                {applied && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-sage text-sage-foreground">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="text-[12.5px] font-semibold leading-tight tracking-[-0.005em] text-foreground">{p.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
