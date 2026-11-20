import { useId } from "react";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import type { SteppedSelection } from "./SteppedBouquetBuilder";
import { proxifyImageUrl } from "@/lib/image-proxy";
import { CANVAS_H, CANVAS_W, KNOT, balloonColor, computeCanvasLayout, type CanvasSlot } from "@/lib/bouquet-canvas-layout";

/**
 * Live bouquet canvas: a wireframe of the bouquet's exact recipe that fills in
 * as the shopper picks toppers, stars, latex colours and weights.
 */
export default function BouquetStudioCanvas({ rule, selection }: { rule: BouquetRule; selection: SteppedSelection }) {
  const uid = useId().replace(/:/g, "");
  const r = rule as BouquetRule & { star_count?: number | null };
  const slots = computeCanvasLayout({
    topper: Number(r.topper_count ?? 0),
    star: Number(r.star_count ?? 0),
    latex: Number(r.latex_count ?? 0),
    weight: Number(r.weight_count ?? 0),
  });
  const pick = (s: CanvasSlot): SlotItem | null => {
    const list = s.kind === "topper" ? selection.topper : s.kind === "star" ? selection.stars : s.kind === "latex" ? selection.latex : selection.weight;
    return list[s.index] ?? null;
  };
  const balloons = slots.filter((s) => s.kind !== "weight");
  const weights = slots.filter((s) => s.kind === "weight");
  // Paint latex first, then stars, then toppers on top.
  const order: Record<string, number> = { latex: 0, star: 1, topper: 2 };
  const painted = [...balloons].sort((a, b) => order[a.kind] - order[b.kind]);

  return (
    <svg viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} className="h-full w-full" role="img" aria-label="Live preview of your bouquet">
      <defs>
        <radialGradient id={`gloss-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="hsl(0 0% 100%)" stopOpacity="0.75" />
          <stop offset="35%" stopColor="hsl(0 0% 100%)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="hsl(0 0% 0%)" stopOpacity="0.22" />
        </radialGradient>
        {painted.map((s) => (
          <clipPath key={`c-${s.kind}-${s.index}`} id={`clip-${uid}-${s.kind}-${s.index}`}>
            <circle cx={s.cx} cy={s.cy} r={s.r} />
          </clipPath>
        ))}
      </defs>

      {/* Ribbons */}
      {balloons.map((s) => {
        const filled = !!pick(s);
        return (
          <path
            key={`rb-${s.kind}-${s.index}`}
            d={`M ${s.cx} ${s.cy + s.r} Q ${(s.cx + KNOT.x) / 2 + (s.cx < KNOT.x ? 14 : -14)} ${(s.cy + KNOT.y) / 2 + 20} ${KNOT.x} ${KNOT.y}`}
            fill="none"
            stroke="hsl(var(--foreground))"
            strokeOpacity={filled ? 0.45 : 0.18}
            strokeWidth={1}
            strokeDasharray={filled ? undefined : "3 4"}
          />
        );
      })}

      {painted.map((s) => {
        const item = pick(s);
        const key = `${s.kind}-${s.index}`;
        if (!item) {
          return (
            <g key={key}>
              <circle cx={s.cx} cy={s.cy} r={s.r} fill="hsl(var(--background))" fillOpacity={0.6} stroke="hsl(var(--foreground))" strokeOpacity={0.25} strokeWidth={1.5} strokeDasharray="5 5" />
              <text x={s.cx} y={s.cy + 4} textAnchor="middle" fontSize={Math.max(9, s.r / 4)} fill="hsl(var(--foreground))" fillOpacity={0.4} fontWeight={600}>
                {s.kind === "topper" ? "Topper" : s.kind === "star" ? "Star" : "Latex"}
              </text>
            </g>
          );
        }
        const color = s.kind === "latex" ? balloonColor(item.color_family, item.name) : null;
        if (color) {
          const [h, sat, l] = color;
          return (
            <g key={key} className="animate-in fade-in zoom-in-90 duration-300 motion-reduce:animate-none" style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}>
              <title>{item.name}</title>
              <ellipse cx={s.cx} cy={s.cy} rx={s.r * 0.92} ry={s.r} fill={`hsl(${h} ${sat}% ${l}%)`} />
              <ellipse cx={s.cx} cy={s.cy} rx={s.r * 0.92} ry={s.r} fill={`url(#gloss-${uid})`} />
              <path d={`M ${s.cx - 4} ${s.cy + s.r + 5} L ${s.cx} ${s.cy + s.r - 1} L ${s.cx + 4} ${s.cy + s.r + 5} Z`} fill={`hsl(${h} ${sat}% ${Math.max(10, l - 12)}%)`} />
            </g>
          );
        }
        return (
          <g key={key} className="animate-in fade-in zoom-in-90 duration-300 motion-reduce:animate-none" style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}>
            <title>{item.name}</title>
            <circle cx={s.cx} cy={s.cy} r={s.r} fill="hsl(var(--background))" />
            {item.image && (
              <image href={proxifyImageUrl(item.image) ?? item.image} x={s.cx - s.r} y={s.cy - s.r} width={s.r * 2} height={s.r * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${uid}-${s.kind}-${s.index})`} />
            )}
            <circle cx={s.cx} cy={s.cy} r={s.r} fill="none" stroke="hsl(var(--foreground))" strokeOpacity={0.12} />
          </g>
        );
      })}

      {/* Weight / base */}
      {weights.map((s) => {
        const item = pick(s);
        return item?.image ? (
          <g key={`w-${s.index}`}>
            <clipPath id={`clip-${uid}-w-${s.index}`}><rect x={s.cx - s.r} y={s.cy - s.r} width={s.r * 2} height={s.r * 2} rx={6} /></clipPath>
            <image href={proxifyImageUrl(item.image) ?? item.image} x={s.cx - s.r} y={s.cy - s.r} width={s.r * 2} height={s.r * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${uid}-w-${s.index})`} />
          </g>
        ) : (
          <path key={`w-${s.index}`} d={`M ${s.cx - 14} ${s.cy + 18} L ${s.cx - 9} ${s.cy - 12} L ${s.cx + 9} ${s.cy - 12} L ${s.cx + 14} ${s.cy + 18} Z`} fill={item ? "hsl(var(--primary))" : "none"} stroke="hsl(var(--foreground))" strokeOpacity={0.3} strokeDasharray={item ? undefined : "3 3"} />
        );
      })}
    </svg>
  );
}
