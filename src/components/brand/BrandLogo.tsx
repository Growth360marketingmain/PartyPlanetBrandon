import { Link } from "react-router-dom";

type Size = "sm" | "default" | "lg";
type Variant = "light" | "dark";

interface BrandLogoProps {
  size?: Size;
  withTagline?: boolean;
  variant?: Variant;
  className?: string;
  asLink?: boolean;
}

const SIZE_MAP: Record<Size, { width: number; height: number; tag: string }> = {
  sm: { width: 150, height: 44, tag: "text-[9px]" },
  default: { width: 220, height: 64, tag: "text-[10px]" },
  lg: { width: 260, height: 76, tag: "text-[11px]" },
};

const PARTY = [
  { c: "P", v: "logo-red" },
  { c: "A", v: "logo-orange" },
  { c: "R", v: "logo-yellow" },
  { c: "T", v: "logo-green" },
  { c: "Y", v: "logo-blue" },
];
const PLANET = [
  { c: "P", v: "logo-purple" },
  { c: "L", v: "logo-red" },
  { c: "A", v: "logo-orange" },
  { c: "N", v: "logo-green" },
  { c: "E", v: "logo-blue" },
  { c: "T", v: "logo-purple" },
];

/**
 * Premium SVG wordmark for Party Planet.
 * - Editorial Fraunces serif
 * - Soft sage glow (no chunky offset shadow)
 * - Thin orbit ring as a quiet planetary brand glyph
 */
const BrandLogo = ({
  size = "default",
  withTagline = false,
  variant = "light",
  className = "",
  asLink = true,
}: BrandLogoProps) => {
  const dims = SIZE_MAP[size];
  const taglineColor = variant === "dark" ? "text-background/60" : "text-foreground/55";
  const dotColor = variant === "dark" ? "bg-background/40" : "bg-foreground/35";

  // Letter geometry — tuned to fit a 600x180 viewBox so the wordmark scales crisply.
  // Two rows: PARTY (5 letters) and PLANET (6 letters), centered.
  const ROW_Y_TOP = 78;
  const ROW_Y_BOT = 152;
  const FONT_SIZE = 78;
  const partyStep = 600 / (PARTY.length + 1);
  const planetStep = 600 / (PLANET.length + 1);

  const Mark = (
    <svg
      viewBox="0 0 600 180"
      width={dims.width}
      height={dims.height}
      role="img"
      aria-label="Party Planet"
      className="block overflow-visible"
    >
      <defs>
        <filter id="pp-glow" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.6" />
        </filter>
        <linearGradient id="pp-orbit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(var(--sage))" stopOpacity="0" />
          <stop offset="35%" stopColor="hsl(var(--sage))" stopOpacity="0.7" />
          <stop offset="65%" stopColor="hsl(var(--sage))" stopOpacity="0.7" />
          <stop offset="100%" stopColor="hsl(var(--sage))" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Orbit ring — tilted, behind letters */}
      <g className="brand-orbit origin-center">
        <ellipse
          cx="300"
          cy="115"
          rx="280"
          ry="58"
          fill="none"
          stroke="url(#pp-orbit)"
          strokeWidth="1.25"
          transform="rotate(-10 300 115)"
        />
        {/* Tiny planet dot riding the orbit */}
        <circle cx="560" cy="78" r="3.5" fill="hsl(var(--sage))" opacity="0.85" />
      </g>

      {/* Wordmark */}
      <g
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontStyle: "normal",
          fontVariationSettings: "'opsz' 96, 'SOFT' 30",
          letterSpacing: "0.01em",
        }}
        filter="url(#pp-glow)"
      >
        {PARTY.map((l, i) => (
          <text
            key={`p-${i}`}
            x={partyStep * (i + 1)}
            y={ROW_Y_TOP}
            textAnchor="middle"
            fontSize={FONT_SIZE}
            fill={`hsl(var(--${l.v}))`}
          >
            {l.c}
          </text>
        ))}
        {PLANET.map((l, i) => (
          <text
            key={`pl-${i}`}
            x={planetStep * (i + 1)}
            y={ROW_Y_BOT}
            textAnchor="middle"
            fontSize={FONT_SIZE}
            fill={`hsl(var(--${l.v}))`}
          >
            {l.c}
          </text>
        ))}
      </g>
    </svg>
  );

  const content = (
    <span className={`group inline-flex flex-col items-center leading-none select-none transition-transform duration-300 hover:-translate-y-[1px] ${className}`}>
      {Mark}
      {withTagline && (
        <span className={`mt-1.5 hidden sm:flex items-center gap-2 ${taglineColor}`}>
          <span className={`h-px w-5 ${dotColor}`} aria-hidden />
          <span className={`eyebrow ${dims.tag}`} style={{ color: "currentColor", letterSpacing: "0.28em" }}>
            Celebrations · Est. Tampa
          </span>
          <span className={`h-px w-5 ${dotColor}`} aria-hidden />
        </span>
      )}
    </span>
  );

  if (!asLink) return content;

  return (
    <Link to="/" aria-label="Party Planet home" className="shrink-0">
      {content}
    </Link>
  );
};

export default BrandLogo;