import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Sparkles } from "lucide-react";

const STORAGE_KEY = "pp-helium-note-dismissed-v1";

/**
 * Dismissible strip shown on latex-bag category and PDP pages to clarify that
 * bags ship flat and helium is NOT included. Links to Balloon Bouquets for
 * shoppers who actually want inflated balloons.
 */
export function HeliumNotIncludedBanner() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (dismissed) return null;

  return (
    <div
      role="note"
      className="relative w-full border-y border-sage/25 bg-[linear-gradient(90deg,hsl(var(--sage-soft)/0.9),hsl(var(--sage-soft)/0.55))]"
    >
      <div className="mx-auto flex w-full max-w-[1450px] items-center justify-between gap-3 px-4 py-2.5 md:px-6">
        <div className="flex items-center gap-2.5 text-[13px] leading-snug text-foreground/85 sm:text-[14px]">
          <Sparkles className="h-4 w-4 shrink-0 text-sage" strokeWidth={2.25} />
          <p>
            <strong className="font-semibold text-foreground">Bags ship flat — helium is not included.</strong>{" "}
            Need them inflated for pickup?{" "}
            <Link
              to="/shop/bouquets"
              className="font-semibold text-sage underline underline-offset-2 hover:text-foreground"
            >
              Shop Balloon Bouquets →
            </Link>
          </p>
        </div>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            try { window.sessionStorage.setItem(STORAGE_KEY, "1"); } catch {}
            setDismissed(true);
          }}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-foreground/60 transition hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
      </div>
    </div>
  );
}

export default HeliumNotIncludedBanner;