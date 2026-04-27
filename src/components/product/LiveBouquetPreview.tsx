import bouquetTemplate from "@/assets/bouquet-template.png";
import { useState } from "react";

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
  /** Optional tint color (hex) painted onto the foil region. Omit for no tint. */
  tint?: string;
};

export type WeightOption = {
  id: string;
  name: string;
  price: number;
  image: string;
  /** Optional tint color (hex) painted onto the bow weight region. Omit for no tint. */
  tint?: string;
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

/**
 * Expand selections into exactly 5 latex slots, **in deterministic order**.
 *
 * Walks selections in user-chosen order and emits `qty` copies of each color.
 * The first emitted color fills slot 0, the second slot 1, etc., so each
 * color reliably tints the intended balloon slot regardless of how the user
 * reorders or changes selections. Empty slots fall back to a neutral
 * placeholder (paints no tint, leaving the white template balloon visible).
 */
export const expandSelections = (selections: LatexSelection[]): LatexColor[] => {
  const out: LatexColor[] = [];
  for (const s of selections) {
    for (let i = 0; i < s.qty; i++) {
      if (out.length >= 5) break;
      out.push(s.color);
    }
    if (out.length >= 5) break;
  }
  while (out.length < 5) out.push(PLACEHOLDER);
  return out.slice(0, 5);
};

// Latex balloon centers as % of the bouquet template image.
// Slot index in this array == index in `expandSelections(...)` output, so
// `LATEX_TINT_SPOTS[i]` is always painted with `balloons[i]`.
const LATEX_TINT_SPOTS: Array<{ cx: number; cy: number; rx: number; ry: number }> = [
  { cx: 37, cy: 36, rx: 9,  ry: 11 }, // back-left (peeks behind foil)
  { cx: 57, cy: 38, rx: 9,  ry: 11 }, // upper-right
  { cx: 32, cy: 53, rx: 9,  ry: 11 }, // lower-left
  { cx: 46, cy: 56, rx: 9,  ry: 11 }, // front-center
  { cx: 60, cy: 53, rx: 9,  ry: 11 }, // lower-right
];

/** Foil topper region in the template (round foil at the top). */
const TOPPER_TINT_SPOT = { cx: 47, cy: 18, rx: 18, ry: 18 };
/** Bow weight region in the template (small cinched bow at the bottom). */
const WEIGHT_TINT_SPOT = { cx: 50, cy: 92, rx: 5, ry: 4 };

type Props = {
  topper: TopperOption;
  weight: WeightOption;
  latexSelections: LatexSelection[];
};

const LiveBouquetPreview = ({ topper, weight, latexSelections }: Props) => {
  const balloons = expandSelections(latexSelections);
  const [showReference, setShowReference] = useState(false);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] ring-1 ring-black/[0.08] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]"
      style={{
        background:
          "radial-gradient(ellipse 70% 55% at 50% 22%, hsl(40 25% 97%) 0%, hsl(35 18% 92%) 45%, hsl(30 12% 84%) 100%)",
      }}
    >
      {/* BASE: the bouquet template (foil topper, latex, strings, weight all baked in). */}
      <img
        src={bouquetTemplate}
        alt="Balloon bouquet"
        className="absolute inset-0 z-[1] h-full w-full object-contain"
        loading="eager"
        draggable={false}
      />

      {/* COLOR TINTS: soft feathered ellipses placed over each latex balloon.
          mix-blend-mode: multiply paints the chosen color onto the white balloons
          while keeping the photo's shading, gloss, and outline intact. */}
      {!showReference && (
      <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
        style={{ mixBlendMode: "multiply" }}
        aria-hidden
      >
        <defs>
          {LATEX_TINT_SPOTS.map((_, i) => {
            const c = balloons[i];
            return (
              <radialGradient
                key={`tint-grad-${i}-${c.id}`}
                id={`tint-${i}`}
                cx="50%"
                cy="50%"
                r="50%"
              >
                <stop offset="0%" stopColor={c.fill} stopOpacity={c.id === "placeholder" ? 0 : 0.92} />
                <stop offset="55%" stopColor={c.fill} stopOpacity={c.id === "placeholder" ? 0 : 0.78} />
                <stop offset="85%" stopColor={c.fill} stopOpacity={c.id === "placeholder" ? 0 : 0.25} />
                <stop offset="100%" stopColor={c.fill} stopOpacity="0" />
              </radialGradient>
            );
          })}
          {/* Topper tint mask — only the foil region. */}
          <radialGradient id="tint-topper" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor={topper?.tint ?? "#ffffff"} stopOpacity={topper?.tint ? 0.85 : 0} />
            <stop offset="60%" stopColor={topper?.tint ?? "#ffffff"} stopOpacity={topper?.tint ? 0.7 : 0} />
            <stop offset="90%" stopColor={topper?.tint ?? "#ffffff"} stopOpacity={topper?.tint ? 0.2 : 0} />
            <stop offset="100%" stopColor={topper?.tint ?? "#ffffff"} stopOpacity="0" />
          </radialGradient>
          {/* Weight tint mask — only the bow region. */}
          <radialGradient id="tint-weight" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor={weight?.tint ?? "#ffffff"} stopOpacity={weight?.tint ? 0.9 : 0} />
            <stop offset="65%" stopColor={weight?.tint ?? "#ffffff"} stopOpacity={weight?.tint ? 0.7 : 0} />
            <stop offset="100%" stopColor={weight?.tint ?? "#ffffff"} stopOpacity="0" />
          </radialGradient>
        </defs>
        {LATEX_TINT_SPOTS.map((spot, i) => (
          <ellipse
            key={`tint-${i}-${balloons[i].id}`}
            cx={spot.cx}
            cy={spot.cy}
            rx={spot.rx}
            ry={spot.ry}
            fill={`url(#tint-${i})`}
          />
        ))}
        {topper?.tint && (
          <ellipse
            key={`topper-tint-${topper.id}`}
            cx={TOPPER_TINT_SPOT.cx}
            cy={TOPPER_TINT_SPOT.cy}
            rx={TOPPER_TINT_SPOT.rx}
            ry={TOPPER_TINT_SPOT.ry}
            fill="url(#tint-topper)"
          />
        )}
        {weight?.tint && (
          <ellipse
            key={`weight-tint-${weight.id}`}
            cx={WEIGHT_TINT_SPOT.cx}
            cy={WEIGHT_TINT_SPOT.cy}
            rx={WEIGHT_TINT_SPOT.rx}
            ry={WEIGHT_TINT_SPOT.ry}
            fill="url(#tint-weight)"
          />
        )}
      </svg>

      {/* TOPPER tint: paints chosen topper color over the foil circle. */}
      {topper?.image && (
        <img
          key={topper.id}
          src={topper.image}
          alt={topper.name}
          className="pointer-events-none absolute left-1/2 top-[3%] z-[3] h-[30%] w-[36%] -translate-x-1/2 animate-fade-in object-contain opacity-90"
          loading="lazy"
          draggable={false}
        />
      )}

      {/* WEIGHT tint: paints chosen weight color over the bottom bow. */}
      {weight?.image && (
        <img
          key={weight.id}
          src={weight.image}
          alt={weight.name}
          className="pointer-events-none absolute bottom-[3%] left-1/2 z-[3] h-[12%] w-[12%] -translate-x-1/2 animate-fade-in object-contain opacity-90"
          loading="lazy"
          draggable={false}
        />
      )}
      </>
      )}

      {/* BEFORE / AFTER toggle */}
      <div
        role="tablist"
        aria-label="Compare your bouquet with the reference"
        className="absolute right-3 top-3 z-30 flex items-center gap-0.5 rounded-full bg-background/85 p-0.5 text-[11px] font-medium shadow-sm ring-1 ring-black/[0.06] backdrop-blur"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!showReference}
          onClick={() => setShowReference(false)}
          className={`rounded-full px-3 py-1 transition-colors ${
            !showReference
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Your bouquet
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={showReference}
          onClick={() => setShowReference(true)}
          className={`rounded-full px-3 py-1 transition-colors ${
            showReference
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Reference
        </button>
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
