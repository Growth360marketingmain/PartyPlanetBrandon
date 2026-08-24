import { useEffect, useState } from "react";

/**
 * HalloweenIntro — a cinematic, one-shot Halloween title sequence.
 *
 * Beat 1  darkness closes in (vignette)
 * Beat 2  a giant silk web is spun across the whole screen (stroke-draw)
 * Beat 3  a black-widow rappels down the center thread, legs stepping,
 *         lands mid-web and flares eight red eyes
 * Beat 4  the eyes flash, the spider snaps back up, the web recoils and
 *         dissolves into drifting embers — page revealed
 *
 * Decorative only: fixed, pointer-events-none, plays once per cooldown,
 * fully skipped for reduced-motion users.
 */

const COOLDOWN_KEY = "pp_hw_intro_last_run";
const COOLDOWN_MS = 3_000;
const TOTAL_MS = 6200;

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 5.3 + (i % 4) * 7) % 96 + 2,
  delay: 2600 + ((i * 137) % 1400),
  dur: 2600 + ((i * 211) % 1600),
  size: 2 + ((i * 7) % 3),
  drift: ((i % 5) - 2) * 28,
}));

export default function HalloweenIntro() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only guard against instant double-runs (HMR / React strict remount) —
    // otherwise it plays on every fresh page load.
    try {
      const last = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
      if (last && Date.now() - last < COOLDOWN_MS) return;
      sessionStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {
      /* private mode — just play */
    }
    const start = window.setTimeout(() => setPlaying(true), 250);
    const end = window.setTimeout(() => setPlaying(false), 250 + TOTAL_MS + 300);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, []);

  if (!playing) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
      style={{ contain: "strict" }}
    >
      <style>{`
@keyframes pp-hw-vignette {
  0%   { opacity: 0; }
  12%  { opacity: 1; }
  68%  { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes pp-hw-weave {
  from { stroke-dashoffset: var(--len); }
  to   { stroke-dashoffset: 0; }
}
@keyframes pp-hw-webout {
  0%   { opacity: 1; transform: scale(1); filter: blur(0px); }
  22%  { opacity: 1; transform: scale(1.015); }
  100% { opacity: 0; transform: scale(1.14); filter: blur(3px); }
}
@keyframes pp-hw-descend {
  0%   { transform: translate3d(0, -30vh, 0) scale(0.72); }
  38%  { transform: translate3d(0, 34vh, 0) scale(1); }
  44%  { transform: translate3d(0, 31vh, 0) scale(1.02); }
  50%  { transform: translate3d(0, 34vh, 0) scale(1); }
  62%  { transform: translate3d(0, 33vh, 0) scale(1); }
  76%  { transform: translate3d(0, 36vh, 0) scale(1.06); }
  100% { transform: translate3d(0, -34vh, 0) scale(0.6); }
}
@keyframes pp-hw-thread {
  0%   { transform: scaleY(0.2); }
  38%  { transform: scaleY(1); }
  76%  { transform: scaleY(1); }
  100% { transform: scaleY(0.15); opacity: 0; }
}
@keyframes pp-hw-rock {
  0%, 100% { transform: rotate(-3deg); }
  50%      { transform: rotate(3deg); }
}
@keyframes pp-gait-a {
  0%, 100% { transform: rotate(-10deg) translateY(-1px); }
  50%      { transform: rotate(10deg) translateY(2px); }
}
@keyframes pp-gait-b {
  0%, 100% { transform: rotate(10deg) translateY(2px); }
  50%      { transform: rotate(-10deg) translateY(-1px); }
}
@keyframes pp-hw-eyes {
  0%, 40%  { opacity: 0.35; filter: drop-shadow(0 0 2px #ff2b3d); }
  58%      { opacity: 1;    filter: drop-shadow(0 0 14px #ff2b3d); }
  64%      { opacity: 0.5;  filter: drop-shadow(0 0 4px #ff2b3d); }
  70%      { opacity: 1;    filter: drop-shadow(0 0 22px #ff2b3d); }
  100%     { opacity: 0.8;  filter: drop-shadow(0 0 8px #ff2b3d); }
}
@keyframes pp-hw-flash {
  0%, 66%  { opacity: 0; }
  70%      { opacity: 0.5; }
  100%     { opacity: 0; }
}
@keyframes pp-hw-title {
  0%, 24%  { opacity: 0; transform: translateY(10px) scale(0.98); filter: blur(6px); }
  34%      { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
  42%      { opacity: 1; }
  48%      { opacity: 0.72; }
  54%      { opacity: 1; }
  86%      { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
  100%     { opacity: 0; transform: translateY(-8px) scale(1.02); filter: blur(5px); }
}
@keyframes pp-hw-ember {
  0%   { opacity: 0; transform: translate3d(0, 0, 0) scale(0.6); }
  20%  { opacity: 0.9; }
  100% { opacity: 0; transform: translate3d(var(--dx), -46vh, 0) scale(1.15); }
}
      `}</style>

      {/* Beat 1 — darkness closes in */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 42%, rgba(4,2,10,0.28) 0%, rgba(3,1,8,0.7) 55%, rgba(2,0,6,0.94) 100%)",
          animation: `pp-hw-vignette ${TOTAL_MS}ms ease-in-out forwards`,
          backdropFilter: "saturate(0.7)",
        }}
      />

      {/* Beat 2 — the web is spun across the entire screen */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={{
          animation: `pp-hw-webout 2000ms cubic-bezier(0.3,0,0.2,1) ${TOTAL_MS - 2000}ms forwards`,
        }}
      >
        <defs>
          <radialGradient id="pp-hw-silk" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#dbe4f0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#b9c6d8" stopOpacity="0.12" />
          </radialGradient>
        </defs>
        <g
          fill="none"
          stroke="url(#pp-hw-silk)"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 3px rgba(255,255,255,0.35))" }}
        >
          {/* radial spokes from the center anchor */}
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
            const x = 500 + Math.cos(a) * 1150;
            const y = 420 + Math.sin(a) * 1150;
            return (
              <line
                key={`s${i}`}
                x1="500"
                y1="420"
                x2={x}
                y2={y}
                strokeWidth={i % 2 ? 1 : 1.6}
                style={{
                  ["--len" as string]: "1200",
                  strokeDasharray: 1200,
                  animation: `pp-hw-weave 900ms cubic-bezier(0.22,1,0.36,1) ${180 + i * 26}ms both`,
                }}
              />
            );
          })}
          {/* concentric silk rings, drawn slightly sagged between spokes */}
          {[70, 150, 250, 370, 510, 670, 850, 1060].map((r, ri) => {
            const pts = Array.from({ length: 25 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
              const sag = i % 2 ? 0.9 : 1;
              return `${(500 + Math.cos(a) * r * sag).toFixed(1)},${(420 + Math.sin(a) * r * sag).toFixed(1)}`;
            });
            const len = Math.round(2 * Math.PI * r * 1.05);
            return (
              <polyline
                key={`r${ri}`}
                points={pts.join(" ")}
                strokeWidth={ri < 4 ? 1.4 : 1}
                opacity={0.85 - ri * 0.06}
                style={{
                  ["--len" as string]: String(len),
                  strokeDasharray: len,
                  animation: `pp-hw-weave 1100ms cubic-bezier(0.22,1,0.36,1) ${520 + ri * 130}ms both`,
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Beat 3 — the descent */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2">
        {/* silk drop-line */}
        <div
          className="absolute left-1/2 top-0 -translate-x-1/2 origin-top"
          style={{
            width: 2,
            height: "72vh",
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(226,232,240,0.55) 20%, rgba(255,255,255,0.95) 100%)",
            boxShadow: "0 0 6px rgba(255,255,255,0.5)",
            animation: `pp-hw-thread ${TOTAL_MS}ms cubic-bezier(0.34,0,0.3,1) forwards`,
          }}
        />
        <div
          style={{
            animation: `pp-hw-descend ${TOTAL_MS}ms cubic-bezier(0.34,0,0.3,1) forwards`,
            willChange: "transform",
          }}
        >
          <div
            className="mx-auto"
            style={{
              width: 170,
              transformOrigin: "50% 10%",
              animation: "pp-hw-rock 1.05s ease-in-out infinite",
            }}
          >
            <svg viewBox="0 0 150 150" width="170" height="170" style={{ display: "block", overflow: "visible" }}>
              <defs>
                <radialGradient id="pp-hw-abdomen" cx="36%" cy="26%" r="76%">
                  <stop offset="0%" stopColor="#5c5c69" />
                  <stop offset="45%" stopColor="#1e1e26" />
                  <stop offset="100%" stopColor="#040407" />
                </radialGradient>
                <radialGradient id="pp-hw-thorax" cx="38%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#4d4d59" />
                  <stop offset="100%" stopColor="#0b0b10" />
                </radialGradient>
                <linearGradient id="pp-hw-leg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2c2c35" />
                  <stop offset="100%" stopColor="#08080c" />
                </linearGradient>
                <filter id="pp-hw-shadow" x="-60%" y="-60%" width="220%" height="220%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.6" />
                </filter>
              </defs>

              <g filter="url(#pp-hw-shadow)">
                {/* LEFT LEGS */}
                <g
                  style={{ transformOrigin: "72px 58px", animation: "pp-gait-a 1.05s ease-in-out infinite" }}
                  fill="none"
                  stroke="url(#pp-hw-leg)"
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
                  style={{ transformOrigin: "72px 58px", animation: "pp-gait-b 1.05s ease-in-out infinite" }}
                  fill="none"
                  stroke="url(#pp-hw-leg)"
                  strokeLinecap="round"
                >
                  <path d="M67 68 C46 66, 28 76, 8 82 L4 94" strokeWidth="4.2" />
                  <path d="M69 76 C52 84, 40 100, 26 116 L20 128" strokeWidth="3.6" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M44 70 l-5 5" /><path d="M26 78 l-5 5" />
                    <path d="M52 86 l-6 3" /><path d="M36 104 l-6 3" />
                  </g>
                </g>
                {/* RIGHT LEGS */}
                <g
                  style={{ transformOrigin: "78px 58px", animation: "pp-gait-b 1.05s ease-in-out infinite" }}
                  fill="none"
                  stroke="url(#pp-hw-leg)"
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
                  style={{ transformOrigin: "78px 58px", animation: "pp-gait-a 1.05s ease-in-out infinite" }}
                  fill="none"
                  stroke="url(#pp-hw-leg)"
                  strokeLinecap="round"
                >
                  <path d="M83 68 C104 66, 122 76, 142 82 L146 94" strokeWidth="4.2" />
                  <path d="M81 76 C98 84, 110 100, 124 116 L130 128" strokeWidth="3.6" />
                  <g stroke="#0b0b10" strokeWidth="1.2" opacity="0.85">
                    <path d="M106 70 l5 5" /><path d="M124 78 l5 5" />
                    <path d="M98 86 l6 3" /><path d="M114 104 l6 3" />
                  </g>
                </g>

                {/* BODY */}
                <ellipse cx="75" cy="88" rx="23" ry="29" fill="url(#pp-hw-abdomen)" />
                <g stroke="#000" strokeWidth="1" opacity="0.5">
                  <path d="M56 76 l-5 -3" /><path d="M54 90 l-6 0" /><path d="M57 104 l-5 4" />
                  <path d="M94 76 l5 -3" /><path d="M96 90 l6 0" /><path d="M93 104 l5 4" />
                  <path d="M75 118 l0 6" />
                </g>
                <path
                  d="M75 76 l6 9 -6 4.5 -6-4.5 z M75 89 l5.6 9.5 -5.6 5 -5.6-5 z"
                  fill="#a70f18"
                  opacity="0.92"
                />
                <ellipse cx="75" cy="57" rx="15" ry="13" fill="url(#pp-hw-thorax)" />
                <g stroke="#0a0a0e" strokeWidth="3" strokeLinecap="round">
                  <path d="M70 68 C67 74, 66 78, 68 82" />
                  <path d="M80 68 C83 74, 84 78, 82 82" />
                </g>
                {/* eight eyes that flare on the landing */}
                <g
                  fill="#ff2b3d"
                  style={{ animation: `pp-hw-eyes ${TOTAL_MS}ms ease-in-out forwards` }}
                >
                  <circle cx="68" cy="51" r="2.4" />
                  <circle cx="75" cy="49.5" r="2" />
                  <circle cx="82" cy="51" r="2.4" />
                  <circle cx="64.5" cy="56" r="1.6" />
                  <circle cx="85.5" cy="56" r="1.6" />
                  <circle cx="71" cy="45.5" r="1.3" />
                  <circle cx="79" cy="45.5" r="1.3" />
                  <circle cx="75" cy="54" r="1.2" />
                </g>
                <ellipse cx="66" cy="78" rx="5" ry="8" fill="#ffffff" opacity="0.08" />
                <ellipse cx="70" cy="52" rx="4" ry="3" fill="#ffffff" opacity="0.07" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Beat 3b — the title, flickering like a failing bulb */}
      <div className="absolute inset-x-0 top-[58%] flex justify-center px-6">
        <p
          className="max-w-[min(86vw,720px)] text-center text-xl font-semibold text-orange-200 sm:text-2xl md:text-3xl"
          style={{
            textShadow: "0 0 18px rgba(255,120,20,0.55), 0 0 44px rgba(255,60,0,0.35)",
            animation: `pp-hw-title ${TOTAL_MS}ms ease-in-out forwards`,
          }}
        >
          Spooky Season has arrived at Party Planet
        </p>
      </div>

      {/* Beat 4 — eye flash + drifting embers as the web dissolves */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(60% 40% at 50% 46%, rgba(255,40,60,0.55) 0%, rgba(255,40,60,0) 70%)",
          animation: `pp-hw-flash ${TOTAL_MS}ms ease-out forwards`,
        }}
      />
      {EMBERS.map((e, i) => (
        <span
          key={i}
          className="absolute bottom-[26%] rounded-full"
          style={{
            left: `${e.left}%`,
            width: e.size,
            height: e.size,
            background: "radial-gradient(circle, #ffd7a0 0%, #ff7b1a 55%, rgba(255,80,0,0) 100%)",
            boxShadow: "0 0 8px rgba(255,140,40,0.8)",
            ["--dx" as string]: `${e.drift}px`,
            animation: `pp-hw-ember ${e.dur}ms ease-out ${e.delay}ms forwards`,
          }}
        />
      ))}
    </div>
  );
}
