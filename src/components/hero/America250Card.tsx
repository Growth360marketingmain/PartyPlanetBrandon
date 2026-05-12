import { useId } from "react";

/**
 * America 250 · Memorial Day hero panel.
 * Pure CSS/SVG — no video, no raster art. Crisp on every device,
 * with a refined editorial composition.
 */
export default function America250Card() {
  const gradId = useId();

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Deep night sky base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#1a2a5c_0%,#0b1430_55%,#05091c_100%)]" />

      {/* Subtle horizon glow on right */}
      <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_85%_85%,rgba(255,170,90,0.18)_0%,transparent_55%)]" />

      {/* Faint flag stripes wash on the left */}
      <div
        className="absolute inset-y-0 left-0 w-2/5 opacity-[0.08]"
        style={{
          background:
            "repeating-linear-gradient(180deg, #ffffff 0 14px, transparent 14px 28px, #b22234 28px 42px, transparent 42px 56px)",
          maskImage: "linear-gradient(90deg, black 0%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(90deg, black 0%, transparent 100%)",
        }}
        aria-hidden
      />

      {/* Twinkling starfield */}
      <Stars />

      {/* Firework bursts */}
      <Firework cx="14%" cy="22%" color="#e63946" size={120} delay="0s" />
      <Firework cx="82%" cy="18%" color="#4cc9f0" size={150} delay="2.4s" />
      <Firework cx="68%" cy="38%" color="#ffd166" size={90} delay="4.8s" />
      <Firework cx="22%" cy="58%" color="#f1faee" size={80} delay="6.6s" />

      {/* Drifting embers */}
      <Embers />

      {/* Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,9,28,0.7)_100%)]" />

      {/* ============ Editorial typography ============ */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="font-sans text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.5em] text-amber-200/80">
          ★ &nbsp;1776 — 2026&nbsp; ★
        </p>

        <p className="mt-3 font-serif text-[clamp(18px,2.6vw,28px)] font-semibold uppercase tracking-[0.42em] text-white">
          America
        </p>

        <p
          className="relative mt-1 font-serif font-black leading-[0.85] tracking-tight"
          style={{ fontSize: "clamp(72px, 13vw, 168px)" }}
        >
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(180deg,#fff7d6 0%,#f7d774 35%,#c08a2a 70%,#7a4f10 100%)",
              filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.55))",
            }}
          >
            250
          </span>
          <span
            aria-hidden
            className="absolute inset-0 bg-clip-text text-transparent opacity-60 mix-blend-screen"
            style={{
              backgroundImage:
                "linear-gradient(180deg,transparent 0%,rgba(255,255,255,0.7) 48%,transparent 52%)",
              animation: "wordmark-shine 4.5s ease-in-out infinite",
              backgroundSize: "200% 200%",
            }}
          >
            250
          </span>
        </p>

        {/* Divider */}
        <div className="mt-5 flex items-center gap-3">
          <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-amber-300/70" />
          <svg width="10" height="10" viewBox="0 0 10 10" className="text-amber-300">
            <polygon
              points="5,0 6.2,3.8 10,3.8 6.9,6.2 8.1,10 5,7.6 1.9,10 3.1,6.2 0,3.8 3.8,3.8"
              fill="currentColor"
            />
          </svg>
          <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-amber-300/70" />
        </div>

        <p className="mt-4 font-serif text-[clamp(20px,3vw,34px)] font-bold uppercase tracking-[0.32em] text-white">
          Memorial&nbsp;Day
        </p>
        <p className="mt-2 font-sans text-[10px] sm:text-[11px] md:text-[12px] uppercase tracking-[0.32em] text-white/70">
          Honoring their sacrifice
        </p>
      </div>

      <style>{`
        @keyframes a250-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.4); }
        }
        @keyframes a250-burst {
          0% { transform: scale(0); opacity: 0; }
          12% { opacity: 1; }
          70% { transform: scale(1); opacity: 0.9; }
          100% { transform: scale(1.05); opacity: 0; }
        }
        @keyframes a250-ember {
          0% { transform: translateY(20%) translateX(0); opacity: 0; }
          15% { opacity: 0.9; }
          100% { transform: translateY(-120%) translateX(var(--drift, 0px)); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/* ----------------------------- Starfield ----------------------------- */

function Stars() {
  // Pseudo-random fixed positions so SSR is stable.
  const stars = STAR_POSITIONS;
  return (
    <div className="absolute inset-0" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            opacity: 0.6,
            animation: `a250-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
            boxShadow: "0 0 6px rgba(255,255,255,0.6)",
          }}
        />
      ))}
    </div>
  );
}

const STAR_POSITIONS = [
  { x: 6, y: 12, size: 2, dur: 3.2, delay: 0 },
  { x: 18, y: 8, size: 1.5, dur: 4, delay: 1.2 },
  { x: 33, y: 16, size: 1, dur: 3.6, delay: 0.4 },
  { x: 47, y: 6, size: 2.2, dur: 4.4, delay: 2 },
  { x: 58, y: 12, size: 1.2, dur: 3.8, delay: 1 },
  { x: 72, y: 8, size: 1.8, dur: 3.4, delay: 2.4 },
  { x: 88, y: 14, size: 1.4, dur: 4.2, delay: 0.6 },
  { x: 9, y: 32, size: 1.2, dur: 3.6, delay: 1.4 },
  { x: 28, y: 30, size: 1, dur: 4, delay: 0.2 },
  { x: 44, y: 26, size: 1.6, dur: 3.2, delay: 2.2 },
  { x: 64, y: 30, size: 1, dur: 4.4, delay: 0.8 },
  { x: 80, y: 28, size: 1.8, dur: 3.6, delay: 1.6 },
  { x: 92, y: 34, size: 1.2, dur: 4, delay: 2.8 },
  { x: 5, y: 50, size: 1, dur: 3.8, delay: 0.5 },
  { x: 38, y: 48, size: 1.4, dur: 3.4, delay: 1.8 },
  { x: 75, y: 52, size: 1, dur: 4.2, delay: 2.6 },
  { x: 95, y: 50, size: 1.6, dur: 3.6, delay: 0 },
  { x: 12, y: 72, size: 1, dur: 4, delay: 1.4 },
  { x: 50, y: 78, size: 1.2, dur: 3.6, delay: 2.2 },
  { x: 86, y: 74, size: 1.4, dur: 4.4, delay: 0.7 },
] as const;

/* ----------------------------- Fireworks ----------------------------- */

function Firework({
  cx,
  cy,
  color,
  size,
  delay,
}: {
  cx: string;
  cy: string;
  color: string;
  size: number;
  delay: string;
}) {
  const rays = 18;
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: cx,
        top: cy,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
      }}
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          animation: `a250-burst 7s ease-out ${delay} infinite`,
          transformOrigin: "center",
        }}
      >
        <svg viewBox="-50 -50 100 100" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={`fw-${color}`}>
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="60%" stopColor={color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r="6" fill={`url(#fw-${color})`} />
          {Array.from({ length: rays }).map((_, i) => {
            const angle = (i / rays) * Math.PI * 2;
            const x2 = Math.cos(angle) * 46;
            const y2 = Math.sin(angle) * 46;
            const x1 = Math.cos(angle) * 8;
            const y1 = Math.sin(angle) * 8;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeWidth="0.8"
                strokeLinecap="round"
                opacity="0.85"
              />
            );
          })}
          {Array.from({ length: rays }).map((_, i) => {
            const angle = (i / rays) * Math.PI * 2 + 0.1;
            const cxp = Math.cos(angle) * 46;
            const cyp = Math.sin(angle) * 46;
            return <circle key={`d${i}`} cx={cxp} cy={cyp} r="1.2" fill={color} opacity="0.9" />;
          })}
        </svg>
      </div>
    </div>
  );
}

/* ----------------------------- Embers ----------------------------- */

function Embers() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {EMBERS.map((e, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${e.x}%`,
            bottom: 0,
            width: e.size,
            height: e.size,
            background: e.color,
            boxShadow: `0 0 8px ${e.color}`,
            // CSS var consumed by keyframes
            ["--drift" as never]: `${e.drift}px`,
            animation: `a250-ember ${e.dur}s linear ${e.delay}s infinite`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}

const EMBERS = [
  { x: 8, size: 2, color: "#ffd27a", dur: 9, delay: 0, drift: 18 },
  { x: 22, size: 1.5, color: "#fff1c2", dur: 11, delay: 1.6, drift: -22 },
  { x: 36, size: 2.2, color: "#ffb56b", dur: 8.5, delay: 3.2, drift: 12 },
  { x: 52, size: 1.8, color: "#ffe09a", dur: 10, delay: 0.8, drift: -16 },
  { x: 68, size: 2, color: "#ffd27a", dur: 9.5, delay: 2.4, drift: 20 },
  { x: 82, size: 1.4, color: "#fff1c2", dur: 11.5, delay: 4, drift: -14 },
  { x: 92, size: 2, color: "#ffb56b", dur: 9, delay: 1.2, drift: 18 },
] as const;
