import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import { getChristmasSeason } from "@/lib/season/christmas";
import { splitCountdown } from "@/lib/season/halloween";

const Unit = ({ value, label }: { value: number; label: string }) => (
  <span className="xm-countdown-tile tabular-nums">
    <span className="font-semibold text-xm-snow">{String(value).padStart(2, "0")}</span>
    <span className="text-[11px] font-medium uppercase text-xm-gold">{label}</span>
  </span>
);

/** Evergreen & gold countdown strip to Christmas with a local pickup reminder. */
const ChristmasCountdownBar = () => {
  const [season, setSeason] = useState(() => getChristmasSeason());
  useEffect(() => {
    const id = window.setInterval(() => setSeason(getChristmasSeason()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const { days, hours, minutes, seconds } = splitCountdown(season.msUntil);

  return (
    <div className="xm-countdown relative z-10">
      <div className="relative mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-2.5 text-[13.5px] sm:px-6">
        <span className="inline-flex items-center gap-2 font-medium tracking-wide text-xm-cream">
          <Gift className="h-4 w-4 text-xm-gold" aria-hidden />
          {season.isChristmasDay ? "Merry Christmas from Party Planet!" : "Christmas is in"}
        </span>
        {!season.isChristmasDay && (
          <span className="flex items-center gap-1.5" aria-label={`${days} days until Christmas`}>
            <Unit value={days} label="d" />
            <Unit value={hours} label="h" />
            <Unit value={minutes} label="m" />
            <Unit value={seconds} label="s" />
          </span>
        )}
        <span className="hidden items-center gap-1.5 text-xm-cream/80 md:inline-flex">
          <Sparkles className="xm-twinkle h-3.5 w-3.5 text-xm-gold" aria-hidden />
          Pickup usually ready in 24 hours
        </span>
        <Link to="/shop/seasonal-holiday" className="xm-countdown-link">
          Shop Christmas <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
};

export default ChristmasCountdownBar;
