import { Sparkles, TreePine } from "lucide-react";
import { Link } from "react-router-dom";
import type { HolidayClosure } from "@/lib/season/holiday-closure";

export default function HolidayClosureBanner({ closure }: { closure: HolidayClosure | null }) {
  if (!closure) return null;
  const Icon = closure.theme === "christmas" ? TreePine : Sparkles;
  return (
    <section
      aria-label="Holiday hours"
      className={`pp-holiday-closure ${closure.theme === "new-year" ? "pp-holiday-closure--new-year" : "pp-holiday-closure--christmas"}`}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-3 px-4 py-4 text-center sm:flex-row sm:gap-4 sm:px-6 sm:text-left">
        <Icon aria-hidden="true" className="pp-holiday-closure__icon hidden h-8 w-8 shrink-0 sm:block" strokeWidth={1.5} />
        <div className="flex-1">
          <p className="pp-holiday-closure__greeting text-base font-semibold sm:text-lg">{closure.greeting}</p>
          <p className="mt-1 text-sm leading-relaxed">
            Our store is closed for the holiday, but our online shop is always open.
            <span className="block sm:inline"> Orders resume processing {closure.reopening}. No pickup or delivery until we reopen.</span>
          </p>
        </div>
        <Link to="/shop" className="pp-holiday-closure__link shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold">
          Shop online
        </Link>
      </div>
    </section>
  );
}