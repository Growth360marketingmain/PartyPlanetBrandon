import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Gift } from "lucide-react";
import { getChristmasSeason } from "@/lib/season/christmas";
import { splitCountdown } from "@/lib/season/halloween";

const Unit = ({ value, label }: { value: number; label: string }) => (
  <span className="flex flex-col items-center leading-none">
    <span className="font-display text-[18px] sm:text-[22px] font-bold tabular-nums text-xm-red">
      {String(value).padStart(2, "0")}
    </span>
    <span className="mt-0.5 text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.2em] text-xm-green">
      {label}
    </span>
  </span>
);

/** Candy-cane countdown strip to Christmas with local pickup/delivery reminders. */
const ChristmasCountdownBar = () => {
  const [season, setSeason] = useState(() => getChristmasSeason());
  useEffect(() => {
    const id = window.setInterval(() => setSeason(getChristmasSeason()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const { days, hours, minutes, seconds } = splitCountdown(season.msUntil);

  return (
    <div className="relative z-10 bg-xm-cream">
      <div className="xm-stripe h-1.5 w-full" aria-hidden />
      <div className="mx-auto flex w-full max-w-[1450px] flex-wrap items-center justify-center gap-x-5 gap-y-2 px-3 py-2.5 sm:px-6">
        <Gift className="h-5 w-5 text-xm-red" aria-hidden />
        <p className="font-display text-[13px] sm:text-[15px] font-semibold text-xm-green">
          {season.isChristmasDay ? "Merry Christmas from Party Planet!" : "Countdown to Christmas"}
        </p>
        {!season.isChristmasDay && (
          <div className="flex items-center gap-3" aria-label={`${days} days until Christmas`}>
            <Unit value={days} label="Days" />
            <Unit value={hours} label="Hrs" />
            <Unit value={minutes} label="Min" />
            <Unit value={seconds} label="Sec" />
          </div>
        )}
        <p className="hidden md:block text-[12px] text-foreground/75">
          Bouquet delivery &amp; pickup in Brandon · Pickup usually ready in 24 hours
        </p>
        <Link
          to="/shop/seasonal-holiday"
          className="inline-flex items-center gap-1 rounded-full bg-xm-red px-3.5 py-1.5 text-[12px] font-bold text-xm-snow transition-colors hover:bg-xm-red-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-green"
        >
          Shop Christmas <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="xm-stripe h-1.5 w-full" aria-hidden />
    </div>
  );
};

export default ChristmasCountdownBar;
