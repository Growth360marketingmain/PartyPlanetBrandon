import { useHalloweenSeason } from "@/lib/season/halloween";

/**
 * FlyingWitch — a periodic witch fly-by across the top of the header.
 *
 * Purely decorative: pointer-events disabled, respects reduced-motion,
 * and only active during the Halloween season window.
 */

export default function FlyingWitch() {
  const { active } = useHalloweenSeason();
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] hidden h-32 overflow-visible md:block"
      style={{ contain: "layout style" }}
    >
      <div className="hw-witch-flight">
        <svg
          viewBox="0 0 220 110"
          className="h-16 w-auto text-foreground/90 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          fill="currentColor"
          aria-hidden="true"
        >
          {/* Pointed witch hat */}
          <path
            d="M58 62 L78 22 L98 62 Z"
            className="text-foreground"
          />
          <ellipse
            cx="78"
            cy="62"
            rx="24"
            ry="7"
            className="text-foreground"
          />

          {/* Head */}
          <circle cx="78" cy="58" r="10" className="text-foreground" />

          {/* Hair / scarf flowing back */}
          <path
            d="M68 58 C55 56, 42 62, 32 70 C42 66, 54 66, 66 62 Z"
            className="text-foreground/80"
          />

          {/* Body / cloak */}
          <path
            d="M68 66 C62 78, 58 92, 56 104 L94 104 C92 92, 88 78, 82 66 Z"
            className="text-foreground"
          />

          {/* Broom handle */}
          <path
            d="M86 84 L178 78 L180 82 L88 88 Z"
            className="text-amber-900"
          />

          {/* Broom bristles */}
          <g className="text-amber-700">
            <path d="M178 78 L206 72 L208 76 L180 82 Z" />
            <path d="M180 80 L204 82 L202 86 L178 84 Z" />
            <path d="M179 81 L205 90 L203 94 L177 86 Z" />
          </g>

          {/* Cape billowing behind */}
          <path
            d="M82 68 C60 68, 36 78, 14 74 C28 86, 54 88, 80 84 Z"
            className="text-foreground/70"
            style={{ animation: "hw-witch-cape 1.2s ease-in-out infinite" }}
          />

          {/* Subtle purple buckle / accent */}
          <rect
            x="70"
            y="82"
            width="16"
            height="6"
            rx="1"
            className="text-purple-500"
          />
        </svg>
      </div>
    </div>
  );
}
