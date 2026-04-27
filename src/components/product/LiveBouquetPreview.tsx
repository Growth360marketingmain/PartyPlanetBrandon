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

const BALLOON_W = 24; // % of container width
const BALLOON_H = 28; // % of container height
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
        const gradId = `bg-${i}`;
        const glossId = `gloss-${i}`;
        const sheenId = `sheen-${i}`;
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
            {/* True latex balloon silhouette via SVG path */}
            <svg
              viewBox="0 0 100 120"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="xMidYMid meet"
              style={{ transition: "filter 300ms ease" }}
            >
              <defs>
                {/* Body fill: radial highlight upper-left, deeper shade lower-right */}
                <radialGradient id={gradId} cx="35%" cy="30%" r="80%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                  <stop offset="20%" stopColor={c.highlight} stopOpacity="0.9" />
                  <stop offset="55%" stopColor={c.fill} stopOpacity="1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
                </radialGradient>
                {/* Long vertical gloss streak */}
                <radialGradient id={glossId} cx="50%" cy="35%" r="55%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                {/* Right-side soft sheen */}
                <radialGradient id={sheenId} cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Drop shadow under the balloon */}
              <ellipse
                cx="50"
                cy="106"
                rx="22"
                ry="3"
                fill="rgba(0,0,0,0.18)"
                filter="blur(2px)"
              />

              {/* Balloon body — classic latex shape:
                  rounded wide shoulders, slight top crown, tapering to narrow base */}
              <path
                d="
                  M50 4
                  C 74 4, 94 24, 94 52
                  C 94 74, 82 92, 64 100
                  C 58 103, 54 105, 52 107
                  L 50 110
                  L 48 107
                  C 46 105, 42 103, 36 100
                  C 18 92, 6 74, 6 52
                  C 6 24, 26 4, 50 4
                  Z
                "
                fill={`url(#${gradId})`}
                stroke="rgba(0,0,0,0.08)"
                strokeWidth="0.4"
              />

              {/* Main vertical gloss streak (upper-left) */}
              <ellipse
                cx="32"
                cy="38"
                rx="6"
                ry="22"
                fill={`url(#${glossId})`}
                transform="rotate(-12 32 38)"
              />
              {/* Small curved specular highlight near top */}
              <ellipse
                cx="48"
                cy="20"
                rx="7"
                ry="3"
                fill="#ffffff"
                fillOpacity="0.55"
                transform="rotate(-25 48 20)"
              />
              {/* Right-side soft sheen */}
              <ellipse
                cx="78"
                cy="55"
                rx="6"
                ry="18"
                fill={`url(#${sheenId})`}
              />

              {/* Knot / nipple */}
              <path
                d="M46 109 Q50 118 54 109 Q52 113 50 113 Q48 113 46 109 Z"
                fill={c.fill}
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="0.5"
              />
              <path
                d="M46 109 Q50 118 54 109 Q52 113 50 113 Q48 113 46 109 Z"
                fill="rgba(0,0,0,0.35)"
              />
            </svg>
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
