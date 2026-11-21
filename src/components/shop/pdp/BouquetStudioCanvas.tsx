import { useEffect, useId, useMemo, useState } from "react";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import type { SteppedSelection } from "./SteppedBouquetBuilder";
import { photonUrl, proxifyImageUrl } from "@/lib/image-proxy";
import { CANVAS_H, CANVAS_W, KNOT, computeCanvasLayout, type CanvasSlot } from "@/lib/bouquet-canvas-layout";
import { shadeCss, shortLatexName, type LatexShade } from "@/lib/latex-shades";
import { useLatexShades } from "@/hooks/useLatexShades";
import "./BouquetStudioCanvas.css";

const FG = "hsl(var(--foreground))";
const BG = "hsl(var(--background))";

/** Classic latex silhouette: rounded crown, widest just above centre, tapering to the tie. */
function balloonPath(cx: number, cy: number, r: number): string {
  const rx = r * 0.93;
  const tip = cy + r * 1.02;
  return [
    `M ${cx} ${cy - r}`,
    `C ${cx + rx * 1.36} ${cy - r} ${cx + rx * 1.3} ${cy + r * 0.55} ${cx + rx * 0.12} ${tip}`,
    `L ${cx - rx * 0.12} ${tip}`,
    `C ${cx - rx * 1.3} ${cy + r * 0.55} ${cx - rx * 1.36} ${cy - r} ${cx} ${cy - r}`,
    "Z",
  ].join(" ");
}

/** Where a balloon's ribbon is tied. */
function tieY(s: CanvasSlot): number {
  if (s.kind === "latex") return s.cy + s.r * 1.02 + s.r * 0.12;
  return s.cy + s.r;
}

function starPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.48;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

/** Gradient stops per finish: [offset, lightness shift, saturation shift]. */
const FINISH_STOPS: Record<LatexShade["finish"], [number, number, number][]> = {
  standard: [[0, 24, -8], [0.45, 0, 0], [0.86, -13, 4], [1, -19, 4]],
  pastel: [[0, 14, -6], [0.5, 0, 0], [1, -12, 2]],
  matte: [[0, 9, -4], [0.55, 0, 0], [1, -11, 0]],
  metallic: [[0, 32, -12], [0.26, 10, 0], [0.6, -8, 4], [0.88, -18, 6], [1, -6, 0]],
  chrome: [[0, 38, -14], [0.28, 6, 0], [0.52, -22, 6], [0.78, 6, 0], [1, -24, 6]],
  neon: [[0, 18, 0], [0.5, 0, 0], [1, -10, 0]],
  clear: [],
};
const SPECULAR: Record<LatexShade["finish"], number> = {
  standard: 0.7, pastel: 0.6, matte: 0.22, metallic: 0.85, chrome: 0.95, neon: 0.5, clear: 0.9,
};

/** Product photo inside the SVG: origin first, CDN copy if the origin refuses. */
function SvgPhoto({ src, x, y, size, clipId }: { src: string; x: number; y: number; size: number; clipId?: string }) {
  const primary = proxifyImageUrl(src) ?? src;
  const fallback = photonUrl(src, 800);
  const [href, setHref] = useState(primary);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setHref(primary);
    setLoaded(false);
  }, [primary]);
  return (
    <image
      href={href}
      x={x}
      y={y}
      width={size}
      height={size}
      preserveAspectRatio="xMidYMid meet"
      clipPath={clipId ? `url(#${clipId})` : undefined}
      className="bq-photo"
      style={{ opacity: loaded ? 1 : 0 }}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (fallback && href !== fallback) setHref(fallback);
      }}
    />
  );
}

function LatexBalloon({ s, shade, gid, uid }: { s: CanvasSlot; shade: LatexShade; gid: string; uid: string }) {
  const d = balloonPath(s.cx, s.cy, s.r);
  const tip = s.cy + s.r * 1.02;
  const k = s.r / 46;
  const spec = SPECULAR[shade.finish];
  const isClear = shade.finish === "clear";
  return (
    <g>
      {shade.finish === "neon" && (
        <path d={d} fill={shadeCss(shade, 0, 0, 0.5)} filter={`url(#glow-${uid})`} />
      )}
      <path d={d} fill={`url(#${gid})`} filter={isClear ? undefined : `url(#shadow-${uid})`} />
      {isClear && <path d={d} fill="none" style={{ stroke: FG }} strokeOpacity={0.22} strokeWidth={1.2} />}
      {/* Rim light on the shaded side */}
      <path
        d={`M ${s.cx + s.r * 0.62} ${s.cy - s.r * 0.2} Q ${s.cx + s.r * 0.72} ${s.cy + s.r * 0.42} ${s.cx + s.r * 0.22} ${s.cy + s.r * 0.86}`}
        fill="none" stroke="hsl(0 0% 100%)" strokeOpacity={isClear ? 0.5 : 0.16} strokeWidth={s.r * 0.06} strokeLinecap="round"
      />
      {/* Specular highlight */}
      <ellipse
        cx={s.cx - s.r * 0.36} cy={s.cy - s.r * 0.44} rx={s.r * 0.16} ry={s.r * 0.28}
        transform={`rotate(-28 ${s.cx - s.r * 0.36} ${s.cy - s.r * 0.44})`}
        fill="hsl(0 0% 100%)" opacity={spec} filter={`url(#soft-${uid})`}
      />
      <circle cx={s.cx - s.r * 0.13} cy={s.cy - s.r * 0.68} r={s.r * 0.05} fill="hsl(0 0% 100%)" opacity={spec * 0.8} />
      {/* Tied knot */}
      <path
        d={`M ${s.cx - 4.6 * k} ${tip + 5.5 * k} L ${s.cx - 1.6 * k} ${tip - 0.5} L ${s.cx + 1.6 * k} ${tip - 0.5} L ${s.cx + 4.6 * k} ${tip + 5.5 * k} Q ${s.cx} ${tip + 7.5 * k} ${s.cx - 4.6 * k} ${tip + 5.5 * k} Z`}
        fill={isClear ? "hsl(0 0% 100% / 0.6)" : shadeCss(shade, -12, 2)}
        style={isClear ? { stroke: FG, strokeOpacity: 0.2 } : undefined}
      />
    </g>
  );
}

function Ghost({ s, next }: { s: CanvasSlot; next: boolean }) {
  const label = s.kind === "topper" ? "Topper" : s.kind === "star" ? "Star" : "Latex";
  const d = s.kind === "latex" ? balloonPath(s.cx, s.cy, s.r) : s.kind === "star" ? starPath(s.cx, s.cy, s.r) : null;
  const common = {
    style: { fill: BG, stroke: FG },
    fillOpacity: 0.55,
    strokeOpacity: next ? undefined : 0.22,
    strokeWidth: 1.4,
    strokeDasharray: "5 5",
    className: next ? "bq-next" : undefined,
  };
  return (
    <g>
      {d ? <path d={d} {...common} /> : <circle cx={s.cx} cy={s.cy} r={s.r} {...common} />}
      <text
        x={s.cx} y={s.cy + 3.5} textAnchor="middle"
        fontSize={Math.max(8.5, Math.min(12, s.r / 4))} fontWeight={700} letterSpacing="0.14em"
        style={{ fill: FG, textTransform: "uppercase" }} fillOpacity={next ? 0.6 : 0.32}
      >
        {label}
      </text>
    </g>
  );
}

/**
 * Live bouquet canvas: a wireframe of the bouquet's exact recipe that fills in
 * with true-to-life colours as the shopper picks toppers, stars, latex and weights.
 * Display-only — never changes the cart or pricing.
 */
export default function BouquetStudioCanvas({ rule, selection, floor = false }: { rule: BouquetRule; selection: SteppedSelection; floor?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const r = rule as BouquetRule & { star_count?: number | null };
  const slots = useMemo(
    () =>
      computeCanvasLayout({
        topper: Number(r.topper_count ?? 0),
        star: Number(r.star_count ?? 0),
        latex: Number(r.latex_count ?? 0),
        weight: Number(r.weight_count ?? 0),
      }, floor ? "floor" : "cluster"),
    [r.topper_count, r.star_count, r.latex_count, r.weight_count, floor],
  );
  const shades = useLatexShades(selection.latex);

  const pick = (s: CanvasSlot): SlotItem | null => {
    const list = s.kind === "topper" ? selection.topper : s.kind === "star" ? selection.stars : s.kind === "latex" ? selection.latex : selection.weight;
    return list[s.index] ?? null;
  };
  const balloons = slots.filter((s) => s.kind !== "weight");
  const weights = slots.filter((s) => s.kind === "weight");
  // Foil toppers sit behind; latex in front, lower rows nearest the viewer.
  const order: Record<string, number> = { topper: 0, star: 1, latex: 2 };
  // Empty outlines sit behind picked balloons so a dashed line never crosses a real colour.
  const painted = [...balloons].sort(
    (a, b) => order[a.kind] - order[b.kind] || Number(!!pick(a)) - Number(!!pick(b)) || a.cy - b.cy,
  );
  const nextSlot = (["topper", "star", "latex", "weight"] as const)
    .map((kind) => slots.find((s) => s.kind === kind && !pick(s)))
    .find(Boolean);
  const isNext = (s: CanvasSlot) => nextSlot?.kind === s.kind && nextSlot.index === s.index;

  // Latex legend: one chip per picked colour, in pick order.
  const legend = useMemo(() => {
    const m = new Map<string, { item: SlotItem; count: number }>();
    for (const it of selection.latex) {
      const cur = m.get(it.id);
      if (cur) cur.count += 1;
      else m.set(it.id, { item: it, count: 1 });
    }
    return [...m.values()];
  }, [selection.latex]);
  const latexTotal = Number(r.latex_count ?? 0);
  // One gradient per colour; the id changes with the colour so browsers never reuse a stale fill.
  const gradId = (item: SlotItem, shade: LatexShade) =>
    `g-${uid}-${item.id.replace(/[^a-zA-Z0-9]/g, "")}-${shade.h}-${shade.s}-${shade.l}-${shade.finish}`;

  return (
    <div className="flex h-full w-full flex-col items-center">
      <svg viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} className="min-h-0 w-full flex-1" role="img" aria-label="Live preview of your bouquet">
        <defs>
          <radialGradient id={`stage-${uid}`} cx="50%" cy="42%" r="58%">
            <stop offset="0%" style={{ stopColor: BG, stopOpacity: 0.95 }} />
            <stop offset="100%" style={{ stopColor: BG, stopOpacity: 0 }} />
          </radialGradient>
          <filter id={`shadow-${uid}`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" style={{ floodColor: FG }} floodOpacity="0.16" />
          </filter>
          <filter id={`soft-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
          <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`floor-${uid}`} x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          {legend.map(({ item }) => {
            const shade = shades.get(item.id);
            if (!shade) return null;
            const id = gradId(item, shade);
            if (shade.finish === "clear") {
              return (
                <radialGradient key={id} id={id} cx="36%" cy="30%" r="80%">
                  <stop offset="0%" stopColor="hsl(0 0% 100%)" stopOpacity={0.55} />
                  <stop offset="60%" stopColor="hsl(0 0% 100%)" stopOpacity={0.12} />
                  <stop offset="100%" style={{ stopColor: FG }} stopOpacity={0.08} />
                </radialGradient>
              );
            }
            return (
              <radialGradient key={id} id={id} cx="36%" cy="30%" r="78%" fx="34%" fy="26%">
                {FINISH_STOPS[shade.finish].map(([o, dl, ds]) => (
                  <stop key={o} offset={`${o * 100}%`} stopColor={shadeCss(shade, dl, ds)} />
                ))}
              </radialGradient>
            );
          })}
          {weights.map((s) => (
            <clipPath key={`wc-${s.index}`} id={`wc-${uid}-${s.index}`}>
              <rect x={s.cx - 28} y={s.cy - 26} width={56} height={56} rx={10} />
            </clipPath>
          ))}
        </defs>

        <ellipse cx={200} cy={250} rx={230} ry={260} fill={`url(#stage-${uid})`} />
        <ellipse cx={KNOT.x} cy={514} rx={68} ry={5} style={{ fill: FG }} fillOpacity={0.1} filter={`url(#floor-${uid})`} />

        <g className="bq-sway bq-blend" style={{ transformOrigin: `${KNOT.x}px ${KNOT.y}px` }}>
          {/* Ribbons */}
          {balloons.map((s) => {
            const filled = !!pick(s);
            const ty = tieY(s);
            const bend = floor ? 0 : s.cx < KNOT.x ? 12 : s.cx > KNOT.x ? -12 : 6;
            return (
              <path
                key={`rb-${s.kind}-${s.index}`}
                d={`M ${s.cx} ${ty} Q ${(s.cx + KNOT.x) / 2 + bend} ${(ty + KNOT.y) / 2 + 18} ${KNOT.x} ${KNOT.y}`}
                fill="none"
                style={{ stroke: FG }}
                strokeOpacity={filled ? 0.38 : 0.14}
                strokeWidth={filled ? 1.1 : 1}
                strokeLinecap="round"
                strokeDasharray={filled ? undefined : "3 4"}
              />
            );
          })}

          {painted.map((s) => {
            const item = pick(s);
            const key = `${s.kind}-${s.index}`;
            if (!item) return <Ghost key={key} s={s} next={isNext(s)} />;
            if (s.kind === "latex") {
              const shade = shades.get(item.id);
              if (!shade) return <Ghost key={key} s={s} next={false} />;
              return (
                <g key={`${key}-${item.id}`} className="bq-inflate">
                  <title>{shortLatexName(item.name)}</title>
                  <LatexBalloon s={s} shade={shade} gid={gradId(item, shade)} uid={uid} />
                </g>
              );
            }
            const size = s.r * 2.2;
            return (
              <g key={`${key}-${item.id}`} className="bq-inflate">
                <title>{item.name}</title>
                {item.image ? (
                  <SvgPhoto src={item.image} x={s.cx - size / 2} y={s.cy - size / 2} size={size} />
                ) : (
                  <circle cx={s.cx} cy={s.cy} r={s.r} style={{ fill: FG }} fillOpacity={0.08} />
                )}
              </g>
            );
          })}
        </g>

        {/* Ribbon tie */}
        <ellipse cx={KNOT.x} cy={KNOT.y} rx={3.4} ry={2.4} style={{ fill: FG }} fillOpacity={0.45} />

        {/* Weight */}
        {weights.map((s) => {
          const item = pick(s);
          if (item?.image) {
            return (
              <g key={`w-${s.index}-${item.id}`} className="bq-inflate bq-blend">
                <title>{item.name}</title>
                <SvgPhoto src={item.image} x={s.cx - 28} y={s.cy - 26} size={56} clipId={`wc-${uid}-${s.index}`} />
              </g>
            );
          }
          return (
            <g key={`w-${s.index}`}>
              <path
                d={`M ${s.cx - 15} ${s.cy + 18} Q ${s.cx - 18} ${s.cy - 4} ${s.cx - 7} ${s.cy - 12} L ${s.cx + 7} ${s.cy - 12} Q ${s.cx + 18} ${s.cy - 4} ${s.cx + 15} ${s.cy + 18} Z`}
                style={{ fill: item ? "hsl(var(--primary))" : BG, stroke: FG }}
                fillOpacity={item ? 1 : 0.55}
                strokeOpacity={isNext(s) ? undefined : 0.24}
                strokeDasharray={item ? undefined : "3 3"}
                className={isNext(s) ? "bq-next" : undefined}
              />
            </g>
          );
        })}
      </svg>

      {legend.length === 0 ? (
        <p className="mt-1 flex min-h-7 items-center text-center text-[12px] font-semibold text-foreground/55 sm:text-[13px]">
          {selection.topper.length + selection.stars.length + selection.weight.length === 0
            ? "Pick your balloons and watch your bouquet come together"
            : latexTotal > 0
              ? "Now pick your latex colors"
              : ""}
        </p>
      ) : (
        <ul className="mt-1 flex min-h-7 max-w-full flex-wrap items-center justify-center gap-1.5" aria-label="Latex colours in your bouquet">
          {legend.map(({ item, count }) => {
            const shade = shades.get(item.id);
            return (
              <li key={item.id} className="inline-flex items-center gap-1.5 rounded-full bg-background/90 py-1 pl-1 pr-2.5 text-[11.5px] font-semibold text-foreground/80 shadow-[0_1px_2px_hsl(var(--foreground)/0.06)] ring-1 ring-border-subtle">
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full ring-1 ring-foreground/10"
                  style={shade ? { background: `radial-gradient(circle at 35% 30%, ${shadeCss(shade, 22, -6)}, ${shadeCss(shade)} 55%, ${shadeCss(shade, -16, 4)})` } : undefined}
                />
                <span className="max-w-[9rem] truncate">{shortLatexName(item.name)}</span>
                <span className="tabular-nums text-foreground/50">×{count}</span>
              </li>
            );
          })}
          {selection.latex.length < latexTotal && (
            <li className="px-1 text-[11px] font-semibold text-foreground/50">
              {latexTotal - selection.latex.length} to go
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
