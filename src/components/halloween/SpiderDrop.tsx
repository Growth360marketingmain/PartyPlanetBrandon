import { useEffect, useState } from "react";

/**
 * SpiderDrop — a realistic-feeling spider that rappels down its silk thread
 * from the top-center of the viewport on first load, sways, dangles, then
 * climbs back up and disappears. Purely decorative, pointer-events: none.
 *
 * Shows once per browser session and is skipped for reduced-motion users.
 */

const SESSION_KEY = "pp_spider_drop_shown";
const DROP_MS = 3400;
const HANG_MS = 3200;
const CLIMB_MS = 2600;

type Phase = "idle" | "drop" | "climb" | "done";

export default function SpiderDrop() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode — just play it */
    }

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase("drop"), 500));
    timers.push(window.setTimeout(() => setPhase("climb"), 500 + DROP_MS + HANG_MS));
    timers.push(
      window.setTimeout(() => setPhase("done"), 500 + DROP_MS + HANG_MS + CLIMB_MS),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      style={{ contain: "strict" }}
    >
      <style>{`
@keyframes pp-spider-rappel {
  0%   { transform: translateY(-46vh); }
  18%  { transform: translateY(-8vh); }
  26%  { transform: translateY(-13vh); }
  46%  { transform: translateY(6vh); }
  54%  { transform: translateY(2vh); }
  74%  { transform: translateY(16vh); }
  82%  { transform: translateY(13vh); }
  100% { transform: translateY(18vh); }
}
@keyframes pp-spider-climb {
  0%   { transform: translateY(18vh); }
  100% { transform: translateY(-50vh); }
}
@keyframes pp-spider-sway {
  0%, 100% { transform: rotate(-2.6deg); }
  50%      { transform: rotate(2.6deg); }
}
@keyframes pp-spider-bob {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(4px) scale(1.015); }
}
@keyframes pp-leg-left {
  0%, 100% { transform: rotate(-4deg); }
  50%      { transform: rotate(6deg); }
}
@keyframes pp-leg-right {
  0%, 100% { transform: rotate(4deg); }
  50%      { transform: rotate(-6deg); }
}
@keyframes pp-spider-fade {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
      `}</style>

      {/* Pivot at top-center: the whole silk + spider sways from the anchor */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 origin-top"
        style={{
          animation: "pp-spider-sway 4.6s ease-in-out infinite, pp-spider-fade 600ms ease-out both",
        }}
      >
        <div
          style={{
            animation:
              phase === "drop"
                ? `pp-spider-rappel ${DROP_MS}ms cubic-bezier(0.33, 0.9, 0.28, 1) forwards`
                : `pp-spider-climb ${CLIMB_MS}ms cubic-bezier(0.5, 0, 0.7, 0.4) forwards`,
            willChange: "transform",
          }}
        >
          {/* Silk thread */}
          <div
            className="mx-auto"
            style={{
              width: 1,
              height: "52vh",
              background:
                "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(226,232,240,0.55) 12%, rgba(241,245,249,0.85) 100%)",
              boxShadow: "0 0 3px rgba(255,255,255,0.35)",
            }}
          />

          {/* Spider */}
          <div
            className="mx-auto -mt-[2px]"
            style={{ animation: "pp-spider-bob 2.3s ease-in-out infinite", width: 92 }}
          >
            <svg viewBox="0 0 92 84" width="92" height="84" style={{ display: "block", overflow: "visible" }}>
              <defs>
                <radialGradient id="pp-body" cx="38%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#4b4b55" />
                  <stop offset="55%" stopColor="#1c1c22" />
                  <stop offset="100%" stopColor="#08080b" />
                </radialGradient>
                <radialGradient id="pp-head" cx="40%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#3b3b45" />
                  <stop offset="100%" stopColor="#101015" />
                </radialGradient>
                <filter id="pp-soft" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#000" floodOpacity="0.45" />
                </filter>
              </defs>

              <g filter="url(#pp-soft)">
                {/* Left legs */}
                <g
                  style={{
                    transformOrigin: "46px 34px",
                    animation: "pp-leg-left 1.35s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="#12121a"
                  strokeLinecap="round"
                >
                  <path d="M42 32 C28 22, 18 24, 8 14" strokeWidth="3.1" />
                  <path d="M42 36 C26 32, 16 36, 5 32" strokeWidth="3.4" />
                  <path d="M42 40 C27 42, 17 50, 8 52" strokeWidth="3.2" />
                  <path d="M43 44 C30 50, 24 60, 16 68" strokeWidth="2.8" />
                </g>

                {/* Right legs */}
                <g
                  style={{
                    transformOrigin: "46px 34px",
                    animation: "pp-leg-right 1.35s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="#12121a"
                  strokeLinecap="round"
                >
                  <path d="M50 32 C64 22, 74 24, 84 14" strokeWidth="3.1" />
                  <path d="M50 36 C66 32, 76 36, 87 32" strokeWidth="3.4" />
                  <path d="M50 40 C65 42, 75 50, 84 52" strokeWidth="3.2" />
                  <path d="M49 44 C62 50, 68 60, 76 68" strokeWidth="2.8" />
                </g>

                {/* Abdomen */}
                <ellipse cx="46" cy="49" rx="16" ry="20" fill="url(#pp-body)" />
                {/* Hourglass marking */}
                <path
                  d="M46 42 l4.2 6 -4.2 3 -4.2-3 z M46 51 l4 6.5 -4 3.4 -4-3.4 z"
                  fill="#b0121b"
                  opacity="0.9"
                />
                {/* Cephalothorax */}
                <ellipse cx="46" cy="31" rx="10.5" ry="9" fill="url(#pp-head)" />
                {/* Eyes */}
                <circle cx="42.4" cy="27.5" r="1.5" fill="#f8fafc" opacity="0.9" />
                <circle cx="46" cy="26.6" r="1.2" fill="#f8fafc" opacity="0.75" />
                <circle cx="49.6" cy="27.5" r="1.5" fill="#f8fafc" opacity="0.9" />
                {/* Sheen */}
                <ellipse cx="41" cy="43" rx="4" ry="6" fill="#ffffff" opacity="0.09" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
