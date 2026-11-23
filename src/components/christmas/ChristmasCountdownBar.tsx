import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Gift } from "lucide-react";
import { getChristmasSeason } from "@/lib/season/christmas";
import { splitCountdown } from "@/lib/season/halloween";

const Unit = ({ value, label }: { value: number; label: string }) => (
  <span className="tabular-nums">
    <span className="font-semibold text-foreground">{String(value).padStart(2, "0")}</span>
    <span className="ml-0.5 text-muted-foreground">{label}</span>
  </span>
);

/** Quiet countdown strip to Christmas with local pickup/delivery reminders. */
const ChristmasCountdownBar = () => {
  const [season, setSeason] = useState(() => getChristmasSeason());
  useEffect(() => {
    const id = window.setInterval(() => setSeason(getChristmasSeason()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const { days, hours, minutes, seconds } = splitCountdown(season.msUntil);

  return (
    <div className="relative z-10 border-b border-border-subtle bg-secondary">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-[13.5px] sm:px-6">
        <span className="inline-flex items-center gap-2 font-medium text-foreground">
          <Gift className="h-4 w-4 text-xm-red" aria-hidden />
          {season.isChristmasDay ? "Merry Christmas from Party Planet!" : "Christmas is in"}
        </span>
        {!season.isChristmasDay && (
          <span className="flex items-center gap-2" aria-label={`${days} days until Christmas`}>
            <Unit value={days} label="d" />
            <Unit value={hours} label="h" />
            <Unit value={minutes} label="m" />
            <Unit value={seconds} label="s" />
          </span>
        )}
        <span className="hidden text-muted-foreground md:inline" aria-hidden>·</span>
        <span className="hidden text-muted-foreground md:inline">Pickup usually ready in 24 hours</span>
        <Link
          to="/shop/seasonal-holiday"
          className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          Shop Christmas <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
};

export default ChristmasCountdownBar;
