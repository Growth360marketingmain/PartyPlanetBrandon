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


const SpiderWebs = () => (
  <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-40 overflow-hidden text-foreground/25">
    <Web className="absolute -left-6 -top-8 h-40 w-40 opacity-70" />
    <Web className="absolute -right-6 -top-8 h-40 w-40 opacity-70" flip />
  </div>
);

export default SpiderWebs;
