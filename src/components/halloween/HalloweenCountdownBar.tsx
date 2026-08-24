import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { getHalloweenSeason, splitCountdown } from "@/lib/season/halloween";
import pumpkinAsset from "@/assets/pumpkin.png.asset.json";

const Unit = ({ value, label }: { value: number; label: string }) => (
  <span className="flex flex-col items-center leading-none">
    <span className="hw-flicker font-display text-[18px] sm:text-[22px] font-bold tabular-nums text-hw-orange">
      {String(value).padStart(2, "0")}
    </span>
    <span className="mt-0.5 text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.2em] text-hw-ghost/70">
      {label}
    </span>
  </span>
);

/** Live countdown strip to Halloween with a Shop Halloween CTA. */
const HalloweenCountdownBar = () => {
  const [season, setSeason] = useState(() => getHalloweenSeason());

  useEffect(() => {
    const id = window.setInterval(() => setSeason(getHalloweenSeason()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { days, hours, minutes, seconds } = splitCountdown(season.msUntil);

  return (
    <div className="relative z-10 border-y border-hw-orange/25 bg-hw-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1450px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-6 sm:py-3">
        <img
          src={pumpkinAsset.url}
          alt=""
          aria-hidden
          className="hw-glow h-6 w-6 sm:h-7 sm:w-7 object-contain drop-shadow-[0_0_12px_hsl(var(--hw-orange)/0.8)]"
          loading="lazy"
        />
        <p className="font-display text-[13px] sm:text-[15px] font-semibold tracking-tight text-hw-ghost">
          {season.isHalloweenDay ? (
            <span className="hw-flicker text-hw-orange">Happy Halloween!</span>
          ) : (
            <>Countdown to Halloween</>
          )}
        </p>

        {!season.isHalloweenDay && (
          <div className="flex items-end gap-3 sm:gap-4">
            <Unit value={days} label="Days" />
            <Unit value={hours} label="Hrs" />
            <Unit value={minutes} label="Min" />
            <Unit value={seconds} label="Sec" />
          </div>
        )}

        <a
          href="/shop/halloween"
          className="inline-flex items-center gap-1.5 rounded-full bg-hw-orange px-3.5 py-1.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-hw-bg shadow-[0_0_24px_-4px_hsl(var(--hw-orange)/0.7)] transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hw-orange focus-visible:ring-offset-2 focus-visible:ring-offset-hw-bg"
        >
          Shop Halloween
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
};

export default HalloweenCountdownBar;
