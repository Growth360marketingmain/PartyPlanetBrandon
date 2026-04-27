export type LatexColor = {
  id: string;
  name: string;
  fill: string;
  highlight: string;
  gradient: string;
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

export type LatexSelection = { color: LatexColor; qty: number };

const PLACEHOLDER: LatexColor = {
  id: "placeholder",
  name: "—",
  fill: "#e5e7eb",
  highlight: "#f8fafc",
  gradient:
    "radial-gradient(circle at 30% 30%, #ffffff 0%, #eef0f3 35%, #d6dade 70%, #b8bec4 100%)",
  ring: true,
};

/** Expand selections to exactly 5 balloon slots, in order, no shuffling. */
export const expandSelections = (selections: LatexSelection[]): LatexColor[] => {
  const out: LatexColor[] = [];
  for (const s of selections) {
    for (let i = 0; i < s.qty; i++) out.push(s.color);
    if (out.length >= 5) break;
  }
  while (out.length < 5) out.push(PLACEHOLDER);
  return out.slice(0, 5);
};

// 5 fixed slot positions (percent), tight cluster like the reference photo:
// one back balloon peeking behind the topper, two mid, two front-lower.
// [left%, top%, rotateDeg, z]
const SLOTS: Array<{ left: number; top: number; rot: number; z: number }> = [
  { left: 44, top: 38, rot: -4, z: 1 }, // back-left (behind topper)
  { left: 60, top: 42, rot: 4, z: 2 }, // mid-right (gold, larger visible)
  { left: 38, top: 50, rot: -2, z: 3 }, // mid-left
  { left: 62, top: 54, rot: 3, z: 3 }, // front-right
  { left: 50, top: 56, rot: 0, z: 4 }, // front-center
];

const BALLOON_W = 22; // % of container width
const BALLOON_H = 27; // % of container height (taller than wide → pear shape)
const KNOT_TARGET = { x: 50, y: 90 }; // strings converge just above the weight

type Props = {
  topper: TopperOption;
  weight: WeightOption;
  latexSelections: LatexSelection[];
};

const LiveBouquetPreview = ({ topper, weight, latexSelections }: Props) => {
  const balloons = expandSelections(latexSelections);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-muted/50 via-background to-muted/20 ring-1 ring-black/[0.06] shadow-[0_10px_40px_-12px_rgba(0,0,0,0.18)]">
      {/* Soft ambient highlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 55% 40% at 50% 25%, rgba(255,255,255,0.55), transparent 70%)",
        }}
      />

      {/* LAYER 1: Strings (under everything else) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <g stroke="rgba(20,20,20,0.6)" strokeWidth="0.3" fill="none" strokeLinecap="round">
          {SLOTS.map((s, i) => {
            const startX = s.left;
            const startY = s.top + BALLOON_H / 2 + 1; // bottom of balloon (knot)
            // Gentle curve, mostly straight like real strings hanging down
            const ctrlX = (startX + KNOT_TARGET.x) / 2 + (i % 2 === 0 ? -1 : 1);
            const ctrlY = (startY + KNOT_TARGET.y) / 2 + 2;
            return (
              <path
                key={`string-${i}`}
                d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${KNOT_TARGET.x} ${KNOT_TARGET.y}`}
              />
            );
          })}
        </g>
      </svg>

      {/* LAYER 2: Weight */}
      <div className="pointer-events-none absolute bottom-[3%] left-1/2 z-[2] h-[12%] w-[14%] -translate-x-1/2">
        <img
          key={weight.id}
          src={weight.image}
          alt={weight.name}
          className="h-full w-full animate-fade-in object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.25)]"
          loading="lazy"
        />
      </div>

      {/* LAYER 3: 5 latex balloons in fixed slot order — pear/teardrop shape */}
      {SLOTS.map((s, i) => {
        const c = balloons[i];
        return (
          <div
            key={`slot-${i}`}
            className="absolute"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${BALLOON_W}%`,
              height: `${BALLOON_H}%`,
              transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
              zIndex: 3 + s.z,
            }}
          >
            {/* knot */}
            <span
              className="absolute left-1/2 -translate-x-1/2"
              style={{
                bottom: "-4%",
                width: 0,
                height: 0,
                borderLeft: "5px solid transparent",
                borderRight: "5px solid transparent",
                borderTop: `10px solid ${c.fill}`,
                opacity: 0.95,
                filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
              }}
            />
            {/* balloon body */}
            <div
              className="relative h-full w-full"
              style={{
                // Pear/teardrop: wide round shoulders, gently tapering to a narrower base
                borderRadius: "50% 50% 46% 46% / 58% 58% 38% 38%",
                background: c.gradient,
                boxShadow:
                  "inset -14px -18px 26px rgba(0,0,0,0.32), inset 8px 10px 18px rgba(255,255,255,0.45), inset 0 -4px 10px rgba(0,0,0,0.18), 0 6px 10px -4px rgba(0,0,0,0.18)",
                transition: "background 350ms ease",
              }}
            >
              {/* main gloss highlight (upper-left, elongated) */}
              <span
                className="pointer-events-none absolute"
                style={{
                  top: "8%",
                  left: "18%",
                  width: "30%",
                  height: "38%",
                  borderRadius: "50% 50% 60% 40% / 60% 50% 50% 40%",
                  background:
                    "radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.5) 35%, rgba(255,255,255,0.15) 60%, transparent 80%)",
                  filter: "blur(2.5px)",
                  transform: "rotate(-18deg)",
                }}
              />
              {/* tiny specular dot */}
              <span
                className="pointer-events-none absolute"
                style={{
                  top: "16%",
                  left: "28%",
                  width: "9%",
                  height: "11%",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.95)",
                  filter: "blur(0.6px)",
                }}
              />
              {/* bottom rim shadow for inflated depth */}
              <span
                className="pointer-events-none absolute"
                style={{
                  bottom: "4%",
                  left: "20%",
                  width: "60%",
                  height: "14%",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(ellipse, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.08) 50%, transparent 80%)",
                  filter: "blur(3px)",
                }}
              />
            </div>
          </div>
        );
      })}

      {/* LAYER 4: Topper — large, dominant, on top */}
      <div className="pointer-events-none absolute left-1/2 top-[1%] z-[20] h-[34%] w-[46%] -translate-x-1/2">
        <img
          key={topper.id}
          src={topper.image}
          alt={topper.name}
          className="h-full w-full animate-fade-in object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.22)]"
          loading="lazy"
        />
      </div>

      {/* Caption */}
      <div className="absolute bottom-3 left-3 z-30 rounded-full bg-background/85 px-3 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur">
        Live preview
      </div>
    </div>
  );
};

export default LiveBouquetPreview;
export { PLACEHOLDER as LATEX_PLACEHOLDER };
