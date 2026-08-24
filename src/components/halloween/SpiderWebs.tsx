/**
 * Decorative Halloween spider webs + subtle floating effects for the homepage.
 * Purely visual: pointer-events disabled, respects reduced-motion.
 */

const Web = ({ className, flip = false }: { className?: string; flip?: boolean }) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    aria-hidden="true"
    style={{ transform: flip ? "scaleX(-1)" : undefined }}
  >
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.9"
    >
      {/* radials */}
      {[0, 15, 30, 45, 60, 75, 90].map((deg) => (
        <line
          key={deg}
          x1="0"
          y1="0"
          x2={200 * Math.cos((deg * Math.PI) / 180)}
          y2={200 * Math.sin((deg * Math.PI) / 180)}
        />
      ))}
      {/* strands */}
      {[38, 74, 112, 152, 192].map((r) => (
        <path
          key={r}
          d={[0, 15, 30, 45, 60, 75, 90]
            .map((deg, i) => {
              const x = r * Math.cos((deg * Math.PI) / 180);
              const y = r * Math.sin((deg * Math.PI) / 180);
              const prev = [0, 15, 30, 45, 60, 75, 90][i - 1];
              if (prev === undefined) return `M ${x} ${y}`;
              const mid = (prev + deg) / 2;
              const cx = r * 0.86 * Math.cos((mid * Math.PI) / 180);
              const cy = r * 0.86 * Math.sin((mid * Math.PI) / 180);
              return `Q ${cx} ${cy} ${x} ${y}`;
            })
            .join(" ")}
        />
      ))}
    </g>
  </svg>
);

const DanglingSpider = () => (
  <div className="absolute right-[12%] top-0 hidden md:block motion-safe:animate-[sway_5s_ease-in-out_infinite] origin-top">
    <div className="mx-auto h-24 w-px bg-foreground/25" />
    <svg viewBox="0 0 40 40" className="h-6 w-6 -mt-1 text-foreground/70" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M20 20 L8 10 M20 20 L4 18 M20 20 L6 28 M20 20 L10 34" />
        <path d="M20 20 L32 10 M20 20 L36 18 M20 20 L34 28 M20 20 L30 34" />
      </g>
      <ellipse cx="20" cy="22" rx="6" ry="7.5" fill="currentColor" />
      <circle cx="20" cy="13" r="3.4" fill="currentColor" />
    </svg>
  </div>
);

const SpiderWebs = () => (
  <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-40 overflow-hidden text-foreground/25">
    <Web className="absolute -left-6 -top-8 h-40 w-40 opacity-70" />
    <Web className="absolute -right-6 -top-8 h-40 w-40 opacity-70" flip />
    <DanglingSpider />
  </div>
);

export default SpiderWebs;
