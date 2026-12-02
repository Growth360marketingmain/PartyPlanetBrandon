import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import {
  hasStoredChoice,
  isConsentRequiredRegion,
  recordConsentChoice,
} from "@/lib/ads-consent";

/**
 * Regional cookie banner. Shown only to visitors in regions that require
 * consent before advertising measurement, and only until they record a
 * choice. Rejection is as easy as acceptance; the choice is stored with the
 * site's cookie preferences and can be changed later on /cookies.
 */
const ConsentBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const decide = async () => {
      if (hasStoredChoice()) {
        setVisible(false);
        return;
      }
      const required = await isConsentRequiredRegion();
      if (!cancelled) setVisible(required);
    };
    void decide();

    const onStorage = (e: StorageEvent) => {
      if (e.key === "pp-cookie-prefs-v1") void decide();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        recordConsentChoice(false);
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  const decide = (granted: boolean) => {
    recordConsentChoice(granted);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-[14px] bg-card p-4 [@media(max-height:500px)]:flex [@media(max-height:500px)]:max-w-3xl [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:p-3 shadow-lg ring-1 ring-header-border sm:inset-x-4 sm:bottom-4"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 [@media(max-height:500px)]:hidden items-center justify-center rounded-full bg-sage-soft text-sage">
          <Cookie className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[14px] font-bold text-foreground">We use cookies</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/70">
            We use cookies to keep your cart working and to measure how our ads
            perform. You can accept all cookies or just the essential ones. See
            our{" "}
            <Link to="/privacy" className="underline underline-offset-2">
              Privacy Policy
            </Link>{" "}
            or{" "}
            <Link to="/cookies" className="underline underline-offset-2">
              Cookie Settings
            </Link>
            .
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2 [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:shrink-0 [@media(max-height:500px)]:flex-nowrap">
        <button
          type="button"
          onClick={() => decide(false)}
          className="h-10 rounded-full border border-foreground/20 bg-background px-5 text-[13px] font-semibold text-foreground hover:bg-foreground/5"
        >
          Reject optional
        </button>
        <button
          type="button"
          onClick={() => decide(true)}
          className="h-10 rounded-full bg-sage px-5 text-[13px] font-semibold text-sage-foreground hover:bg-sage/90"
        >
          Accept all
        </button>
      </div>
    </div>
  );
};

export default ConsentBanner;
