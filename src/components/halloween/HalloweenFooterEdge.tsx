/**
 * Halloween footer edge — the transition band between the page and the footer.
 * Gradient night-fade, glowing moon, drifting vector bats and a candle-lit hairline.
 * Purely visual: pointer-events disabled, aria-hidden, respects reduced-motion.
 */

const BAT_PATH =
  "M20 6 L18.5 2.5 L20.5 4.5 C20.8 3.9 21.2 3.9 21.5 4.5 L23.5 2.5 L22 6 C19 1 14 -0.5 9 0.8 C11.5 3 12.3 5.5 11.7 8.5 C8 6.8 4 7.3 0.5 10.5 C4 10 7 11.5 8.5 14.5 C10.5 12 13.5 11.5 16 13.5 L20 17.5 L24 13.5 C26.5 11.5 29.5 12 31.5 14.5 C33 11.5 36 10 39.5 10.5 C36 7.3 32 6.8 28.3 8.5 C27.7 5.5 28.5 3 31 0.8 C26 -0.5 21 1 20 6 Z";

const Bat = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg viewBox="0 0 40 18" className={className} style={style} aria-hidden="true">
    <path d={BAT_PATH} fill="currentColor" />
  </svg>
);

const HalloweenFooterEdge = () => (
  <div aria-hidden="true" className="hw-footer-edge pointer-events-none relative w-full overflow-hidden">
    {/* night fade from the page above into the footer */}
    <div className="hw-footer-fade absolute inset-0" />

    {/* glowing harvest moon */}
    <div className="hw-footer-moon hw-glow-slow absolute right-[10%] top-[22%] hidden h-14 w-14 rounded-full sm:block md:h-16 md:w-16" />

    {/* drifting bats */}
    <Bat className="hw-float absolute left-[7%] top-[30%] w-9 text-hw-bat/60" />
    <Bat
      className="hw-float absolute left-[26%] top-[55%] w-6 text-hw-bat/40"
      style={{ animationDelay: "-6s" }}
    />
    <Bat
      className="hw-float absolute right-[28%] top-[18%] w-7 text-hw-bat/50"
      style={{ animationDelay: "-12s" }}
    />
    <Bat
      className="hw-float absolute right-[42%] top-[58%] hidden w-5 text-hw-bat/35 sm:block"
      style={{ animationDelay: "-3s" }}
    />

    {/* candle-lit hairline at the seam */}
    <div className="hw-footer-glowline absolute inset-x-0 bottom-0 h-px" />
  </div>
);

export default HalloweenFooterEdge;
