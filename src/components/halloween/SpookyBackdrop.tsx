/**
 * Halloween atmosphere layers for the homepage: pumpkin glow, drifting ghosts
 * and bats, falling leaves and a slow fog band.
 *
 * All layers are fixed/absolute, behind content, non-interactive, and freeze
 * when the visitor prefers reduced motion (handled in index.css).
 */

const bats = [
  { left: "8%", delay: "0s", duration: "26s", scale: 0.7 },
  { left: "34%", delay: "6s", duration: "32s", scale: 1 },
  { left: "62%", delay: "12s", duration: "29s", scale: 0.85 },
  { left: "84%", delay: "3s", duration: "35s", scale: 0.6 },
];

const leaves = [
  { left: "12%", delay: "0s", duration: "14s" },
  { left: "27%", delay: "4s", duration: "18s" },
  { left: "45%", delay: "8s", duration: "16s" },
  { left: "61%", delay: "2s", duration: "20s" },
  { left: "78%", delay: "10s", duration: "15s" },
  { left: "92%", delay: "6s", duration: "19s" },
];

const ghosts = [
  { left: "6%", top: "18%", delay: "0s", duration: "22s", size: 64 },
  { left: "70%", top: "42%", delay: "7s", duration: "27s", size: 88 },
  { left: "40%", top: "72%", delay: "13s", duration: "24s", size: 52 },
];

const BatSvg = ({ size = 28 }: { size?: number }) => (
  <svg viewBox="0 0 64 32" width={size} height={size / 2} fill="currentColor" aria-hidden>
    <path d="M32 6c2 0 3.4 1.6 4 3.6C38.6 6.6 43 3 48 3c-2 3-1.4 6 .6 7.6C51 9 55 8.6 58 10c-3.4 1-5.6 3.4-6.4 6.6-2.6-1.6-6-1.6-8.6.2-2 1.4-3.4 3.6-4 6-1.6-2-4.2-3.4-7-3.4s-5.4 1.4-7 3.4c-.6-2.4-2-4.6-4-6-2.6-1.8-6-1.8-8.6-.2C11.6 13.4 9.4 11 6 10c3-1.4 7-1 9.4.6C17.4 9 18 6 16 3c5 0 9.4 3.6 12 6.6.6-2 2-3.6 4-3.6z" />
  </svg>
);

const GhostSvg = ({ size = 64 }: { size?: number }) => (
  <svg viewBox="0 0 64 80" width={size} height={size * 1.25} aria-hidden>
    <path
      d="M32 4c14 0 22 10 22 24v42c0 4-4 6-7 3l-5-5-5 5c-2 2-5 2-7 0l-5-5-5 5c-3 3-7 1-7-3V28C13 14 18 4 32 4z"
      fill="currentColor"
    />
    <circle cx="24" cy="30" r="3.4" fill="hsl(var(--hw-bg))" />
    <circle cx="40" cy="30" r="3.4" fill="hsl(var(--hw-bg))" />
    <ellipse cx="32" cy="42" rx="4" ry="5" fill="hsl(var(--hw-bg))" opacity="0.75" />
  </svg>
);

const LeafSvg = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
    <path d="M20 3c-8 0-15 4-16 12-.3 2.4.4 4.6 1.8 6l1.5-1.5C6.4 14 11 9.6 18 8c-5.6 2.6-9 6.6-10.4 12C15 21 21 15 21 6c0-1.2-.4-2.2-1-3z" />
  </svg>
);

const SpookyBackdrop = () => {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-hw-bg">
      {/* Pumpkin glow behind the hero */}
      <div className="hw-glow absolute -top-24 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(var(--hw-orange)/0.30),transparent_75%)] blur-2xl" />
      <div className="hw-glow-slow absolute top-[38%] -left-40 h-[420px] w-[640px] rounded-full bg-[radial-gradient(closest-side,hsl(var(--hw-purple)/0.28),transparent_72%)] blur-3xl" />
      <div className="hw-glow-slow absolute top-[70%] -right-40 h-[440px] w-[660px] rounded-full bg-[radial-gradient(closest-side,hsl(var(--hw-toxic)/0.20),transparent_72%)] blur-3xl" />

      {/* Drifting ghosts */}
      {ghosts.map((g, i) => (
        <span
          key={`ghost-${i}`}
          className="hw-float absolute text-hw-ghost opacity-[0.10]"
          style={{
            left: g.left,
            top: g.top,
            animationDelay: g.delay,
            animationDuration: g.duration,
          }}
        >
          <GhostSvg size={g.size} />
        </span>
      ))}

      {/* Bats flying across */}
      {bats.map((b, i) => (
        <span
          key={`bat-${i}`}
          className="hw-bat absolute top-[12%] text-hw-bat opacity-70"
          style={{
            left: b.left,
            animationDelay: b.delay,
            animationDuration: b.duration,
            transform: `scale(${b.scale})`,
          }}
        >
          <span className="hw-flap block">
            <BatSvg size={30} />
          </span>
        </span>
      ))}

      {/* Falling leaves */}
      {leaves.map((l, i) => (
        <span
          key={`leaf-${i}`}
          className="hw-fall absolute -top-10 text-hw-leaf opacity-60"
          style={{ left: l.left, animationDelay: l.delay, animationDuration: l.duration }}
        >
          <LeafSvg />
        </span>
      ))}

      {/* Fog bands */}
      <div className="hw-fog absolute bottom-[6%] left-0 h-40 w-[220%] bg-[linear-gradient(90deg,transparent,hsl(var(--hw-fog)/0.16),transparent)] blur-xl" />
      <div className="hw-fog-rev absolute bottom-[28%] left-0 h-32 w-[220%] bg-[linear-gradient(90deg,transparent,hsl(var(--hw-fog)/0.12),transparent)] blur-2xl" />
    </div>
  );
};

export default SpookyBackdrop;
