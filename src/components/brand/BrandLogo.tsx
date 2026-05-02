import type { CSSProperties } from "react";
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

/**
 * Playful PARTY PLANET wordmark — refined.
 * - Original colorful stacked-letter identity
 * - Inter ExtraBold, tighter tracking, slightly condensed feel
 * - Subtle layered shadow (depth, not "sticker")
 * - Optional small kerned tagline on desktop
 */

const PARTY = [
  { c: "P", v: "--logo-red" },
  { c: "A", v: "--logo-orange" },
  { c: "R", v: "--logo-yellow" },
  { c: "T", v: "--logo-green" },
  { c: "Y", v: "--logo-blue" },
];
const PLANET = [
  { c: "P", v: "--logo-purple" },
  { c: "L", v: "--logo-red" },
  { c: "A", v: "--logo-orange" },
  { c: "N", v: "--logo-green" },
  { c: "E", v: "--logo-blue" },
  { c: "T", v: "--logo-purple" },
];

const SIZES: Record<Size, { row: string; gap: string; tag: string }> = {
  sm: { row: "text-[18px] leading-none", gap: "gap-[1px]", tag: "text-[8px]" },
  default: { row: "text-[22px] sm:text-[26px] md:text-[28px] leading-none", gap: "gap-[1px] sm:gap-[2px]", tag: "text-[9px]" },
  lg: { row: "text-[28px] sm:text-[32px] leading-none", gap: "gap-[2px]", tag: "text-[10px]" },
};

// Cartoon earth mascot — small inline SVG
const EarthMascot = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    aria-hidden
  >
    {/* party hat */}
    <polygon points="44,4 56,22 36,18" fill="hsl(var(--logo-purple))" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="44" cy="4" r="2.5" fill="hsl(var(--logo-yellow))" stroke="#111" strokeWidth="1.5" />
    {/* earth body */}
    <circle cx="32" cy="36" r="22" fill="hsl(var(--logo-blue))" stroke="#111" strokeWidth="2.5" />
    {/* continents */}
    <path d="M14 32c4-2 8 0 10 4s-2 8-6 8-8-4-4-12z" fill="hsl(var(--logo-green))" stroke="#111" strokeWidth="1.5" />
    <path d="M40 24c5 1 10 5 8 12-2 6-10 4-12-2s0-11 4-10z" fill="hsl(var(--logo-green))" stroke="#111" strokeWidth="1.5" />
    {/* eyes */}
    <circle cx="26" cy="32" r="4" fill="#fff" stroke="#111" strokeWidth="1.5" />
    <circle cx="38" cy="32" r="4" fill="#fff" stroke="#111" strokeWidth="1.5" />
    <circle cx="27" cy="33" r="1.6" fill="#111" />
    <circle cx="39" cy="33" r="1.6" fill="#111" />
    {/* smile */}
    <path d="M24 42 Q32 50 40 42 Q36 47 32 47 Q28 47 24 42z" fill="#c0392b" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M26 43 Q32 46 38 43" stroke="#fff" strokeWidth="1.2" fill="none" />
  </svg>
);

const SmileyStar = ({ className = "", style }: { className?: string; style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
    <polygon
      points="12,2 14.7,8.6 22,9.3 16.5,14 18.2,21 12,17.3 5.8,21 7.5,14 2,9.3 9.3,8.6"
      fill="hsl(var(--logo-yellow))"
      stroke="#111"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="9.5" cy="11.5" r="0.9" fill="#111" />
    <circle cx="14.5" cy="11.5" r="0.9" fill="#111" />
    <path d="M9.5 14 Q12 16 14.5 14" stroke="#111" strokeWidth="1" fill="none" strokeLinecap="round" />
  </svg>
);

const BrandLogo = ({
  size = "default",
  withTagline = false,
  variant = "light",
  className = "",
  asLink = true,
}: BrandLogoProps) => {
  const s = SIZES[size];
  const taglineColor = variant === "dark" ? "text-background/55" : "text-foreground/50";
  const dotColor = variant === "dark" ? "bg-background/35" : "bg-foreground/30";

  // Cartoon "bubble letter" effect: black outline (multi-direction text-shadow)
  // + chunky drop shadow for 3D pop. Matches the reference logo.
  const letterShadow = [
    // black outline
    "-1.2px 0 0 #111",
    "1.2px 0 0 #111",
    "0 -1.2px 0 #111",
    "0 1.2px 0 #111",
    "-1.2px -1.2px 0 #111",
    "1.2px -1.2px 0 #111",
    "-1.2px 1.2px 0 #111",
    "1.2px 1.2px 0 #111",
    // drop shadow
    "2px 3px 0 rgba(0,0,0,0.35)",
    "0 4px 8px rgba(0,0,0,0.18)",
  ].join(", ");

  const showMascot = size !== "sm";

  const Mark = (
    <span className={`relative flex flex-col items-center font-black tracking-[-0.04em] logo-bounce ${className}`}>
      {/* Floating stars (decorative) */}
      {showMascot && (
        <>
          <SmileyStar
            className="logo-star absolute -top-2 left-1 w-3 h-3 md:w-3.5 md:h-3.5 z-20"
            style={{ animationDelay: "0s" }}
          />
          <SmileyStar
            className="logo-star absolute top-3 -right-1 w-2.5 h-2.5 md:w-3 md:h-3 z-20"
            style={{ animationDelay: "0.6s" }}
          />
          <SmileyStar
            className="logo-star absolute -bottom-1 left-3 w-2.5 h-2.5 md:w-3 md:h-3 z-20"
            style={{ animationDelay: "1.2s" }}
          />
        </>
      )}

      {/* Earth mascot — sits between the two rows, slightly right of center */}
      {showMascot && (
        <span
          className="logo-mascot pointer-events-none absolute z-10"
          style={{
            top: "50%",
            left: "62%",
            transform: "translate(-50%, -50%)",
            width: size === "lg" ? 34 : 28,
            height: size === "lg" ? 34 : 28,
          }}
        >
          <EarthMascot className="w-full h-full drop-shadow-[1px_2px_0_rgba(0,0,0,0.25)]" />
        </span>
      )}

      <span className={`relative flex items-center ${s.gap} ${s.row}`}>
        {PARTY.map((l, i) => (
          <span
            key={`p-${i}`}
            style={{ color: `hsl(var(${l.v}))`, textShadow: letterShadow }}
          >
            {l.c}
          </span>
        ))}
      </span>
      <span className={`relative mt-1 flex items-center ${s.gap} ${s.row}`}>
        {PLANET.map((l, i) => (
          <span
            key={`pl-${i}`}
            style={{ color: `hsl(var(${l.v}))`, textShadow: letterShadow }}
          >
            {l.c}
          </span>
        ))}
      </span>
      {withTagline && (
        <span className={`mt-1.5 hidden md:flex items-center gap-2 ${taglineColor}`}>
          <span className={`h-px w-4 ${dotColor}`} aria-hidden />
          <span
            className={`${s.tag} font-bold uppercase`}
            style={{ letterSpacing: "0.28em" }}
          >
            Celebrations · Tampa
          </span>
          <span className={`h-px w-4 ${dotColor}`} aria-hidden />
        </span>
      )}
    </span>
  );

  const wrapperCls =
    "group inline-flex shrink-0 select-none transition-transform duration-300 ease-out hover:-translate-y-[2px] hover:rotate-[-1deg]";

  if (!asLink) return <span className={wrapperCls}>{Mark}</span>;

  return (
    <Link to="/" aria-label="Party Planet home" className={wrapperCls}>
      {Mark}
    </Link>
  );
};

export default BrandLogo;
