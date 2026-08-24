import { useEffect, useState } from "react";

/**
 * SpiderDrop — a realistic, creepy spider that lowers itself on a silk thread
 * straight down the middle of the screen on first load. It travels from above
 * the viewport all the way past the bottom edge (stop-and-go crawl rhythm, legs
 * stepping, body rocking), then it's gone.
 *
 * Purely decorative: fixed, pointer-events none, once per browser session,
 * skipped entirely for reduced-motion users.
 */

const COOLDOWN_KEY = "pp_spider_last_run";
const COOLDOWN_MS = 60_000; // don't replay within a minute of client-side navigation
const TRAVEL_MS = 9000;

export default function SpiderDrop() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const last = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
      if (last && Date.now() - last < COOLDOWN_MS) return;
      sessionStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {
      /* private mode — just play it */
    }

    const start = window.setTimeout(() => setPlaying(true), 400);
    const end = window.setTimeout(() => setPlaying(false), 400 + TRAVEL_MS + 200);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, []);

  if (!playing) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      style={{ contain: "strict" }}
    >
      <style>{`
/* Continuous top-to-bottom descent with a stop-and-go crawl rhythm */
@keyframes pp-spider-descend {
  0%   { transform: translate3d(0, -22vh, 0); }
  8%   { transform: translate3d(0, -8vh, 0); }
  12%  { transform: translate3d(0, -6vh, 0); }
  22%  { transform: translate3d(0, 10vh, 0); }
  26%  { transform: translate3d(0, 12vh, 0); }
  38%  { transform: translate3d(0, 30vh, 0); }
  42%  { transform: translate3d(0, 32vh, 0); }
  55%  { transform: translate3d(0, 52vh, 0); }
  59%  { transform: translate3d(0, 54vh, 0); }
  72%  { transform: translate3d(0, 74vh, 0); }
  76%  { transform: translate3d(0, 76vh, 0); }
  100% { transform: translate3d(0, 125vh, 0); }
}
/* Thread anchor sway — very subtle, like a real line under load */
@keyframes pp-spider-sway {
  0%, 100% { transform: rotate(-0.8deg); }
  50%      { transform: rotate(0.8deg); }
}
/* Body rocking as legs pull */
@keyframes pp-spider-rock {
  0%, 100% { transform: rotate(-3.5deg) translateY(0); }
  25%      { transform: rotate(0deg) translateY(2px); }
  50%      { transform: rotate(3.5deg) translateY(0); }
  75%      { transform: rotate(0deg) translateY(2px); }
}
/* Alternating gait: odd legs reach while even legs pull */
@keyframes pp-gait-a {
  0%, 100% { transform: rotate(-9deg) translateY(-1px); }
  50%      { transform: rotate(9deg) translateY(2px); }
}
@keyframes pp-gait-b {
  0%, 100% { transform: rotate(9deg) translateY(2px); }
  50%      { transform: rotate(-9deg) translateY(-1px); }
}
@keyframes pp-eye-glow {
  0%, 100% { opacity: 0.55; }
  50%      { opacity: 1; }
}
@keyframes pp-spider-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
      `}</style>

      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 origin-top"
        style={{
          animation:
            "pp-spider-sway 5.2s ease-in-out infinite, pp-spider-in 500ms ease-out both",
        }}
      >
        <div
          style={{
            animation: `pp-spider-descend ${TRAVEL_MS}ms cubic-bezier(0.42, 0, 0.58, 1) forwards`,
            willChange: "transform",
          }}
        >
          {/* Silk thread trailing up off-screen */}
          <div
            className="mx-auto"
            style={{
              width: 1.5,
              height: "160vh",
              marginTop: "-160vh",
              background:
                "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(226,232,240,0.5) 10%, rgba(248,250,252,0.9) 100%)",
              boxShadow: "0 0 4px rgba(255,255,255,0.4)",
            }}
          />

          {/* Spider */}
          <div
            className="mx-auto -mt-[3px]"
            style={{
              width: 150,
              transformOrigin: "50% 12%",
              animation: "pp-spider-rock 1.15s ease-in-out infinite",
            }}
          >
            <svg
              viewBox="0 0 150 150"
              width="150"
              height="150"
              style={{ display: "block", overflow: "visible" }}
            >
              <defs>
                <radialGradient id="pp-abdomen" cx="36%" cy="26%" r="76%">
                  <stop offset="0%" stopColor="#585863" />
                  <stop offset="45%" stopColor="#22222a" />
                  <stop offset="100%" stopColor="#050508" />
                </radialGradient>
                <radialGradient id="pp-thorax" cx="38%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#4a4a56" />
                  <stop offset="100%" stopColor="#0c0c11" />
                </radialGradient>
                <linearGradient id="pp-legGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2a2a33" />
                  <stop offset="100%" stopColor="#0a0a0e" />
                </linearGradient>
                <filter id="pp-shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#000" floodOpacity="0.5" />
                </filter>
              </defs>

              <g filter="url(#pp-shadow)">
                {/* ---------- LEFT LEGS (jointed, hairy) ---------- */}
                <g
                  style={{
                    transformOrigin: "72px 58px",
                    animation: "pp-gait-a 1.15s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="url(#pp-legGrad)"
                  strokeLinecap="round"
                >
                  <path d="M66 52 C48 30, 34 26, 12 14 L4 22" strokeWidth="4" />
                  <path d="M66 60 C44 48, 28 50, 6 44 L2 54" strokeWidth="4.4" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M52 38 l-4 -6" /><path d="M40 32 l-3 -7" />
                    <path d="M44 51 l-5 -5" /><path d="M28 48 l-4 -6" />
                  </g>
                </g>
                <g
                  style={{
                    transformOrigin: "72px 58px",
                    animation: "pp-gait-b 1.15s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="url(#pp-legGrad)"
                  strokeLinecap="round"
                >
                  <path d="M67 68 C46 66, 28 76, 8 82 L4 94" strokeWidth="4.2" />
                  <path d="M69 76 C52 84, 40 100, 26 116 L20 128" strokeWidth="3.6" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M44 70 l-5 5" /><path d="M26 78 l-5 5" />
                    <path d="M52 86 l-6 3" /><path d="M36 104 l-6 3" />
                  </g>
                </g>

                {/* ---------- RIGHT LEGS ---------- */}
                <g
                  style={{
                    transformOrigin: "78px 58px",
                    animation: "pp-gait-b 1.15s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="url(#pp-legGrad)"
                  strokeLinecap="round"
                >
                  <path d="M84 52 C102 30, 116 26, 138 14 L146 22" strokeWidth="4" />
                  <path d="M84 60 C106 48, 122 50, 144 44 L148 54" strokeWidth="4.4" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M98 38 l4 -6" /><path d="M110 32 l3 -7" />
                    <path d="M106 51 l5 -5" /><path d="M122 48 l4 -6" />
                  </g>
                </g>
                <g
                  style={{
                    transformOrigin: "78px 58px",
                    animation: "pp-gait-a 1.15s ease-in-out infinite",
                  }}
                  fill="none"
                  stroke="url(#pp-legGrad)"
                  strokeLinecap="round"
                >
                  <path d="M83 68 C104 66, 122 76, 142 82 L146 94" strokeWidth="4.2" />
                  <path d="M81 76 C98 84, 110 100, 124 116 L130 128" strokeWidth="3.6" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M106 70 l5 5" /><path d="M124 78 l5 5" />
                    <path d="M98 86 l6 3" /><path d="M114 104 l6 3" />
                  </g>
                </g>

                {/* ---------- BODY ---------- */}
                {/* Abdomen */}
                <ellipse cx="75" cy="88" rx="23" ry="29" fill="url(#pp-abdomen)" />
                {/* Abdomen hairs */}
                <g stroke="#000" strokeWidth="1" opacity="0.5">
                  <path d="M56 76 l-5 -3" /><path d="M54 90 l-6 0" /><path d="M57 104 l-5 4" />
                  <path d="M94 76 l5 -3" /><path d="M96 90 l6 0" /><path d="M93 104 l5 4" />
                  <path d="M75 118 l0 6" />
                </g>
                {/* Red hourglass */}
                <path
                  d="M75 76 l6 9 -6 4.5 -6-4.5 z M75 89 l5.6 9.5 -5.6 5 -5.6-5 z"
                  fill="#a70f18"
                  opacity="0.92"
                />
                {/* Cephalothorax */}
                <ellipse cx="75" cy="57" rx="15" ry="13" fill="url(#pp-thorax)" />
                {/* Fangs / pedipalps */}
                <g stroke="#0a0a0e" strokeWidth="3" strokeLinecap="round">
                  <path d="M70 68 C67 74, 66 78, 68 82" />
                  <path d="M80 68 C83 74, 84 78, 82 82" />
                </g>
                {/* Eight glowing eyes */}
                <g fill="#e11d2f" style={{ animation: "pp-eye-glow 2.4s ease-in-out infinite" }}>
                  <circle cx="68" cy="51" r="2.4" />
                  <circle cx="75" cy="49.5" r="2" />
                  <circle cx="82" cy="51" r="2.4" />
                  <circle cx="64.5" cy="56" r="1.6" />
                  <circle cx="85.5" cy="56" r="1.6" />
                  <circle cx="71" cy="45.5" r="1.3" />
                  <circle cx="79" cy="45.5" r="1.3" />
                  <circle cx="75" cy="54" r="1.2" />
                </g>
                {/* Wet sheen */}
                <ellipse cx="66" cy="78" rx="5" ry="8" fill="#ffffff" opacity="0.08" />
                <ellipse cx="70" cy="52" rx="4" ry="3" fill="#ffffff" opacity="0.07" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
