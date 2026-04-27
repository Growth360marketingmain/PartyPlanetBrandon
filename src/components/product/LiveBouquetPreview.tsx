import { cn } from "@/lib/utils";

export type LatexColor = {
  id: string;
  name: string;
  fill: string;
  highlight: string;
  ring?: boolean;
};

export type TopperOption = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export type WeightOption = {
  id: string;
  name: string;
  price: number;
  image: string;
};

const PLACEHOLDER: LatexColor = {
  id: "placeholder",
  name: "—",
  fill: "#e5e7eb",
  highlight: "#f8fafc",
  ring: true,
};

/** Spread up to 3 selected colors across exactly 5 latex balloons. */
export const distributeColors = (selected: LatexColor[]): LatexColor[] => {
  if (selected.length === 0) return Array(5).fill(PLACEHOLDER);
  if (selected.length === 1) return Array(5).fill(selected[0]);
  const [c1, c2, c3] = selected;
  if (selected.length === 2) return [c1, c2, c1, c2, c1];
  return [c1, c2, c3, c1, c2];
};

// Fixed positions inside the 100×100 viewBox.
// [cx, cy, rx, ry] for each of the 5 latex balloons.
const POSITIONS: Array<[number, number, number, number]> = [
  [32, 34, 11, 13], // back-left
  [68, 34, 11, 13], // back-right
  [22, 52, 12, 14], // front-left
  [50, 48, 13, 15], // front-center
  [78, 52, 12, 14], // front-right
];

// Knot point at the bottom of the weight, where all strings converge.
const KNOT: [number, number] = [50, 84];

type Props = {
  topper: TopperOption;
  weight: WeightOption;
  selectedColors: LatexColor[];
};

const LiveBouquetPreview = ({ topper, weight, selectedColors }: Props) => {
  const balloons = distributeColors(selectedColors);

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-muted/60 via-background to-muted/30 ring-1 ring-black/[0.06] shadow-[0_10px_40px_-12px_rgba(0,0,0,0.18)]">
      {/* Subtle radial highlight for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 30%, rgba(255,255,255,0.55), transparent 70%)",
        }}
      />

      {/* Layered SVG: strings + balloons */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        <defs>
          {balloons.map((c, i) => (
            <radialGradient
              key={`grad-${i}-${c.id}`}
              id={`balloon-grad-${i}`}
              cx="35%"
              cy="30%"
              r="70%"
            >
              <stop offset="0%" stopColor={c.highlight} stopOpacity="0.95" />
              <stop offset="60%" stopColor={c.fill} />
              <stop offset="100%" stopColor={c.fill} stopOpacity="0.92" />
            </radialGradient>
          ))}
        </defs>

        {/* LAYER: strings — curved bezier from each balloon's bottom to the knot */}
        <g stroke="hsl(var(--muted-foreground) / 0.45)" strokeWidth="0.35" fill="none" strokeLinecap="round">
          {POSITIONS.map(([cx, cy, , ry], i) => {
            const startX = cx;
            const startY = cy + ry; // bottom of the balloon
            const ctrlX = (cx + KNOT[0]) / 2 + (i % 2 === 0 ? -3 : 3);
            const ctrlY = (startY + KNOT[1]) / 2 + 6;
            return (
              <path
                key={`string-${i}`}
                d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${KNOT[0]} ${KNOT[1]}`}
              />
            );
          })}
        </g>

        {/* LAYER: 5 latex balloons */}
        {POSITIONS.map(([cx, cy, rx, ry], i) => {
          const c = balloons[i];
          return (
            <g key={`balloon-${i}`}>
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill={`url(#balloon-grad-${i})`}
                stroke={c.ring ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.08)"}
                strokeWidth="0.25"
                style={{ transition: "fill 350ms ease" }}
              />
              {/* knot */}
              <path
                d={`M ${cx - 0.7} ${cy + ry} L ${cx + 0.7} ${cy + ry} L ${cx} ${cy + ry + 1.1} Z`}
                fill={c.fill}
                opacity="0.85"
              />
              {/* glossy highlight */}
              <ellipse
                cx={cx - rx * 0.35}
                cy={cy - ry * 0.35}
                rx={rx * 0.3}
                ry={ry * 0.18}
                fill="white"
                opacity="0.35"
              />
            </g>
          );
        })}
      </svg>

      {/* LAYER: topper image (fades in on swap via key) */}
      <div className="pointer-events-none absolute left-1/2 top-[2%] z-10 h-[26%] w-[34%] -translate-x-1/2">
        <img
          key={topper.id}
          src={topper.image}
          alt={topper.name}
          className="h-full w-full animate-fade-in object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.18)]"
          loading="lazy"
        />
      </div>

      {/* LAYER: weight image (fades in on swap via key) */}
      <div className="pointer-events-none absolute bottom-[3%] left-1/2 z-10 h-[16%] w-[18%] -translate-x-1/2">
        <img
          key={weight.id}
          src={weight.image}
          alt={weight.name}
          className="h-full w-full animate-fade-in object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.18)]"
          loading="lazy"
        />
      </div>

      {/* Caption */}
      <div className="absolute bottom-3 left-3 z-20 rounded-full bg-background/85 px-3 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur">
        Live preview
      </div>
    </div>
  );
};

export default LiveBouquetPreview;
export { PLACEHOLDER as LATEX_PLACEHOLDER };
export const _unused = (cn ? null : null);