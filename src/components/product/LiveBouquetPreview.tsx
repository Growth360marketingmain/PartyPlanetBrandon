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
// Tight cluster — knots all point toward a single tie-point inside the foil tassels.
// [left%, top%, rotateDeg, z] — top is the BALLOON CENTER as % of container.
// 5 latex balloons in a tight 2-row cluster, sitting below the foil topper.
// Upper row overlaps the foil's bottom edge; lower row is the front cluster.
const SLOTS: Array<{ left: number; top: number; rot: number; z: number }> = [
  { left: 38, top: 32, rot: -5, z: 2 }, // tucked behind foil bottom-left
  { left: 58, top: 36, rot:  6, z: 4 }, // upper-right, IN FRONT of foil
  { left: 38, top: 48, rot: -4, z: 3 }, // mid-left
  { left: 52, top: 52, rot:  0, z: 5 }, // front-center (lowest, front-most)
  { left: 62, top: 47, rot:  4, z: 3 }, // mid-right
];

const BALLOON_W = 23; // % of container width
const BALLOON_H = 27; // % of container height
// Strings all converge to the cinched top of the small tied weight at the bottom.
const KNOT_TARGET = { x: 50, y: 88 };

type Props = {
  topper: TopperOption;
  weight: WeightOption;
  latexSelections: LatexSelection[];
};

const LiveBouquetPreview = ({ topper, weight, latexSelections }: Props) => {
  const balloons = expandSelections(latexSelections);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] ring-1 ring-black/[0.08] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]"
      style={{
        background:
          "radial-gradient(ellipse 70% 55% at 50% 22%, hsl(40 25% 97%) 0%, hsl(35 18% 92%) 45%, hsl(30 12% 84%) 100%)",
      }}
    >
      {/* Studio key light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 30% at 52% 18%, rgba(255,255,255,0.85), transparent 65%)",
        }}
      />
      {/* Subtle vignette for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 60%, transparent 55%, rgba(0,0,0,0.18) 100%)",
        }}
      />
      {/* Floor reflection band */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[18%]"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.06) 60%, rgba(0,0,0,0.12) 100%)",
        }}
      />

      {/* LAYER 1: Curly ribbon strings — start at each balloon knot, converge into the weight tie */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 z-[3] h-full w-full"
        aria-hidden
      >
        {SLOTS.map((s, i) => {
          const sx = s.left;
          const sy = s.top + BALLOON_H / 2 - 0.4; // bottom of balloon (knot)
          const tx = KNOT_TARGET.x;
          const ty = KNOT_TARGET.y;
          const dx = tx - sx;
          // Cubic Bezier — long, mostly vertical ribbon that converges into the bow
          const c1x = sx + dx * 0.35 + (i % 2 === 0 ? -0.6 : 0.6);
          const c1y = sy + (ty - sy) * 0.55;
          const c2x = tx;
          const c2y = ty - (ty - sy) * 0.18;
          const ribbon = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
          // Tiny curl loop just below each knot for ribbon-curl detail
          const curlDir = i % 2 === 0 ? -1 : 1;
          const curl = `M ${sx} ${sy + 0.5}
                        c ${0.9 * curlDir} 1.1, ${1.6 * curlDir} 1.5, ${0.4 * curlDir} 2.4
                        c ${-1 * curlDir} 0.9, ${0.8 * curlDir} 1.4, ${0.2 * curlDir} 2.2`;
          // A second, smaller curl partway down the ribbon on alternating strings
          const midX = sx + dx * 0.45;
          const midY = sy + (ty - sy) * 0.5;
          const midCurl = `M ${midX} ${midY}
                           c ${0.7 * curlDir} 0.9, ${1.2 * curlDir} 1.2, ${0.3 * curlDir} 1.9
                           c ${-0.8 * curlDir} 0.7, ${0.6 * curlDir} 1.1, ${0.15 * curlDir} 1.7`;
          return (
            <g key={`string-${i}`} fill="none" strokeLinecap="round">
              {/* shadow pass */}
              <path d={ribbon} stroke="rgba(0,0,0,0.42)" strokeWidth="0.28" />
              {/* highlight pass for shine */}
              <path d={ribbon} stroke="rgba(255,255,255,0.5)" strokeWidth="0.1" transform="translate(0.16 0)" />
              {/* small curl near the knot */}
              <path d={curl} stroke="rgba(0,0,0,0.42)" strokeWidth="0.26" />
              {/* mid-ribbon curl (alternating sides) */}
              {i % 2 === 0 && (
                <path d={midCurl} stroke="rgba(0,0,0,0.38)" strokeWidth="0.22" />
              )}
            </g>
          );
        })}
      </svg>

      {/* LAYER 2: Weight — small tied bow at the bottom, strings cinch into its top */}
      <div className="pointer-events-none absolute bottom-[1%] left-1/2 z-[5] h-[15%] w-[14%] -translate-x-1/2">
        <img
          key={weight.id}
          src={weight.image}
          alt={weight.name}
          className="h-full w-full animate-fade-in object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,0.3)]"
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
            {/* True latex balloon silhouette via SVG path (reference-matched) */}
            <svg
              viewBox="0 0 200 320"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                {/* Body fill: rich multi-stop for studio-lit latex look */}
                <radialGradient id={gradId} cx="62%" cy="28%" r="85%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                  <stop offset="12%" stopColor={c.highlight} stopOpacity="1" />
                  <stop offset="42%" stopColor={c.fill} stopOpacity="1" />
                  <stop offset="78%" stopColor={c.fill} stopOpacity="1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
                </radialGradient>
                {/* Crisp upper specular reflection */}
                <radialGradient id={glossId} cx="50%" cy="30%" r="55%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="35%" stopColor="#ffffff" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                {/* Soft secondary sheen on left shoulder */}
                <radialGradient id={sheenId} cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                {/* Rim light on the dark side */}
                <linearGradient id={`rim-${i}`} x1="0%" y1="40%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              {/* Soft contact shadow under each balloon */}
              <ellipse
                cx="100"
                cy="314"
                rx="48"
                ry="5"
                fill="rgba(0,0,0,0.22)"
              />

              {/* Balloon body — teardrop latex shape per reference */}
              <path
                d="M 100 10
                   C 150 10, 190 55, 190 125
                   C 190 205, 145 260, 110 275
                   C 105 285, 95 285, 90 275
                   C 55 260, 10 205, 10 125
                   C 10 55, 50 10, 100 10 Z"
                fill={`url(#${gradId})`}
                stroke="rgba(0,0,0,0.1)"
                strokeWidth="0.6"
              />

              {/* Crisp upper specular */}
              <ellipse
                cx="138"
                cy="70"
                rx="14"
                ry="38"
                fill={`url(#${glossId})`}
                transform="rotate(18 138 70)"
              />
              {/* Tight pin-light highlight */}
              <ellipse
                cx="148"
                cy="50"
                rx="5"
                ry="2.5"
                fill="#ffffff"
                fillOpacity="0.95"
                transform="rotate(28 148 50)"
              />
              {/* Faint lower secondary highlight */}
              <ellipse
                cx="120"
                cy="200"
                rx="18"
                ry="6"
                fill="#ffffff"
                fillOpacity="0.12"
              />
              {/* Soft secondary highlight on left shoulder */}
              <ellipse
                cx="58"
                cy="80"
                rx="10"
                ry="22"
                fill={`url(#${sheenId})`}
                transform="rotate(-20 58 80)"
                opacity="0.45"
              />
              {/* Subtle darker edge shading on lower-left */}
              <path
                d="M 10 125
                   C 10 205, 55 260, 90 275
                   C 75 268, 40 230, 22 175
                   C 14 155, 10 140, 10 125 Z"
                fill="rgba(0,0,0,0.22)"
              />
              {/* Rim light on the lower-left edge for premium feel */}
              <path
                d="M 12 150
                   C 14 210, 56 258, 90 273
                   C 78 268, 50 240, 30 200
                   C 20 180, 14 165, 12 150 Z"
                fill={`url(#rim-${i})`}
                opacity="0.55"
              />

              {/* Knot — sits below the body */}
              <path
                d="M 85 275
                   C 90 265, 110 265, 115 275
                   L 120 295
                   C 105 305, 95 305, 80 295 Z"
                fill={c.fill}
                stroke="rgba(0,0,0,0.4)"
                strokeWidth="0.6"
              />
              {/* Knot shading */}
              <path
                d="M 85 275
                   C 90 265, 110 265, 115 275
                   L 120 295
                   C 105 305, 95 305, 80 295 Z"
                fill="rgba(0,0,0,0.35)"
              />
            </svg>
          </div>
        );
      })}

      {/* LAYER 4: Topper — centered above the latex cluster, BEHIND the upper latex row */}
      <div className="pointer-events-none absolute left-[42%] top-[1%] z-[1] h-[34%] w-[44%] -translate-x-1/2">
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
