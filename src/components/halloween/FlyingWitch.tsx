import { useHalloweenSeason } from "@/lib/season/halloween";

/**
 * FlyingWitch — a cinematic silhouette witch fly-by across the top of the page.
 *
 * Layered motion: a linear-ish flight path, an independent bob/tilt, plus
 * fluttering cloak, hair, bristles and a glowing sparkle trail.
 * Purely decorative: pointer-events disabled, respects reduced-motion,
 * and only active during the Halloween season window.
 */

export default function FlyingWitch() {
  const { active } = useHalloweenSeason();
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] hidden h-40 overflow-visible md:block"
      style={{ contain: "layout style" }}
    >
      <div className="hw-witch-flight">
        <div className="hw-witch-bob">
          <svg
            viewBox="0 0 300 150"
            className="h-24 w-auto"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hw-witch-silhouette" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(258 40% 18%)" />
                <stop offset="60%" stopColor="hsl(260 45% 9%)" />
                <stop offset="100%" stopColor="hsl(260 60% 5%)" />
              </linearGradient>
              <linearGradient id="hw-witch-cloth" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(262 45% 22%)" />
                <stop offset="100%" stopColor="hsl(265 55% 8%)" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="hw-witch-broom" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(28 45% 26%)" />
                <stop offset="100%" stopColor="hsl(30 55% 42%)" />
              </linearGradient>
              <radialGradient id="hw-witch-moonglow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="hsl(45 100% 78%)" stopOpacity="0.55" />
                <stop offset="55%" stopColor="hsl(38 100% 60%)" stopOpacity="0.16" />
                <stop offset="100%" stopColor="hsl(38 100% 60%)" stopOpacity="0" />
              </radialGradient>
              <filter id="hw-witch-soft" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" />
              </filter>
            </defs>

            {/* Warm backlight halo */}
            <circle
              className="hw-witch-moon"
              cx="150"
              cy="72"
              r="72"
              fill="url(#hw-witch-moonglow)"
            />

            {/* Sparkle / ember trail streaming behind the bristles */}
            <g className="hw-witch-trail" fill="hsl(38 100% 66%)">
              <circle cx="258" cy="60" r="2.6" style={{ animationDelay: "0s" }} />
              <circle cx="264" cy="72" r="1.9" style={{ animationDelay: "0.25s" }} />
              <circle cx="252" cy="80" r="1.5" style={{ animationDelay: "0.5s" }} />
              <circle cx="268" cy="54" r="1.3" style={{ animationDelay: "0.75s" }} />
              <circle cx="248" cy="66" r="1.1" style={{ animationDelay: "1s" }} />
            </g>

            {/* Billowing cloak behind the rider */}
            <g className="hw-witch-cape">
              <path
                d="M104 62 C74 58, 44 74, 12 66 C34 88, 70 94, 106 88 C112 80, 110 70, 104 62 Z"
                fill="url(#hw-witch-cloth)"
              />
              <path
                d="M100 70 C78 70, 56 80, 34 76 C56 86, 80 88, 102 84 Z"
                fill="hsl(262 50% 26%)"
                opacity="0.5"
                filter="url(#hw-witch-soft)"
              />
            </g>

            {/* Broom handle */}
            <path
              d="M96 108 L236 82 L238 89 L98 115 Z"
              fill="url(#hw-witch-broom)"
            />

            {/* Bristles */}
            <g className="hw-witch-bristle">
              <path d="M234 82 L282 62 L286 72 L238 90 Z" fill="hsl(32 48% 34%)" />
              <path d="M236 86 L284 80 L284 90 L238 93 Z" fill="hsl(30 42% 28%)" />
              <path d="M236 89 L280 98 L276 108 L235 94 Z" fill="hsl(32 44% 31%)" />
              <path d="M232 84 L240 82 L242 94 L233 95 Z" fill="hsl(28 30% 18%)" />
            </g>

            {/* Cloaked body arched forward over the broom */}
            <path
              d="M108 60 C96 74, 92 94, 96 112 L132 106 C132 92, 126 74, 118 60 Z"
              fill="url(#hw-witch-silhouette)"
            />
            {/* Trailing skirt hem */}
            <path
              d="M96 112 C110 118, 126 116, 134 106 C124 122, 104 126, 90 120 Z"
              fill="hsl(262 55% 10%)"
            />

            {/* Arm reaching to the broom */}
            <path
              d="M118 72 C132 74, 146 82, 156 92 L150 99 C140 90, 128 84, 116 82 Z"
              fill="hsl(260 45% 12%)"
            />

            {/* Flowing hair */}
            <g className="hw-witch-hair">
              <path
                d="M104 52 C84 48, 62 56, 44 68 C64 62, 84 60, 104 62 Z"
                fill="hsl(265 40% 16%)"
              />
              <path
                d="M102 58 C86 58, 68 64, 54 72 C72 68, 88 66, 102 66 Z"
                fill="hsl(265 35% 22%)"
                opacity="0.75"
              />
            </g>

            {/* Head */}
            <circle cx="116" cy="52" r="11" fill="hsl(258 42% 14%)" />
            {/* Faint eye glow */}
            <circle cx="121" cy="50" r="1.6" fill="hsl(40 100% 70%)" opacity="0.9" />

            {/* Pointed hat, brim swept by the wind */}
            <path
              d="M96 40 C104 22, 118 6, 132 2 C128 14, 122 28, 122 40 Z"
              fill="url(#hw-witch-silhouette)"
            />
            <path
              d="M84 42 C96 34, 128 33, 142 40 C128 50, 96 51, 84 42 Z"
              fill="hsl(260 48% 11%)"
            />
            <path
              d="M132 2 C140 4, 144 10, 142 16 C138 10, 134 6, 128 5 Z"
              fill="hsl(262 45% 18%)"
            />
            {/* Hat band accent */}
            <path
              d="M99 40 C110 36, 126 36, 136 40 C126 43, 110 43, 99 40 Z"
              fill="hsl(45 90% 55%)"
              opacity="0.55"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
