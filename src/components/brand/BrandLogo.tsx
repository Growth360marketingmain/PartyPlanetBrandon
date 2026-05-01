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

  // Crisp, depth-y shadow without the chunky sticker offset.
  // Layered: a tight 1px contact shadow + a soft brand-tinted halo.
  const letterShadow =
    variant === "dark"
      ? "1px 1px 0 hsl(0 0% 0% / 0.35), 0 2px 6px hsl(0 0% 0% / 0.45)"
      : "1px 1px 0 hsl(220 25% 15% / 0.18), 0 2px 4px hsl(220 25% 15% / 0.18)";

  const Mark = (
    <span className={`flex flex-col items-center font-extrabold tracking-[-0.02em] ${className}`}>
      <span className={`flex items-center ${s.gap} ${s.row}`}>
        {PARTY.map((l, i) => (
          <span
            key={`p-${i}`}
            style={{ color: `hsl(var(${l.v}))`, textShadow: letterShadow }}
          >
            {l.c}
          </span>
        ))}
      </span>
      <span className={`mt-0.5 flex items-center ${s.gap} ${s.row}`}>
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
    "inline-flex shrink-0 select-none transition-transform duration-300 ease-out hover:-translate-y-[1px]";

  if (!asLink) return <span className={wrapperCls}>{Mark}</span>;

  return (
    <Link to="/" aria-label="Party Planet home" className={wrapperCls}>
      {Mark}
    </Link>
  );
};

export default BrandLogo;
