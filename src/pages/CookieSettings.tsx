import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { Link } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { recordConsentChoice, updateConsent } from "@/lib/ads-consent";

const STORAGE_KEY = "pp-cookie-prefs-v1";
const LAST_UPDATED = "October 8, 2026";

type Prefs = {
  essential: true; // always on
  analytics: boolean;
  marketing: boolean;
};

const DEFAULT_PREFS: Prefs = { essential: true, analytics: true, marketing: false };

const readPrefs = (): Prefs => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PREFS, ...parsed, essential: true };
  } catch {
    return DEFAULT_PREFS;
  }
};

const CookieSettings = () => {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    setPrefs(readPrefs());
  }, []);

  const update = (key: keyof Prefs, value: boolean) => {
    if (key === "essential") return;
    setPrefs((p) => ({ ...p, [key]: value }));
  };

  const save = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      updateConsent(prefs.marketing ? "granted" : "denied");
      toast({ title: "Preferences saved", description: "Your cookie choices have been updated." });
    } catch {
      toast({ title: "Couldn't save", description: "Please try again.", variant: "destructive" });
    }
  };

  const acceptAll = () => {
    const next: Prefs = { essential: true, analytics: true, marketing: true };
    setPrefs(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    recordConsentChoice(true);
    toast({ title: "All cookies accepted" });
  };

  const rejectOptional = () => {
    const next: Prefs = { essential: true, analytics: false, marketing: false };
    setPrefs(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    recordConsentChoice(false);
    toast({ title: "Optional cookies rejected" });
  };

  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[860px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookie Settings" }]} />
          <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
            Cookie Settings
          </h1>
          <p className="mt-2 text-[13px] text-foreground/60">Last updated: {LAST_UPDATED}</p>
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/75">
            Choose which cookies Party Planet can use while you browse. Your choices are stored on
            this device. Read the <Link to="/privacy" className="underline">Privacy Policy</Link>{" "}
            for more detail.
          </p>

          <div className="mt-8 space-y-4">
            <CookieRow
              title="Essential"
              description="Required for the site to work — cart, checkout, and security. Always on."
              checked
              disabled
            />
            <CookieRow
              title="Analytics"
              description="Helps us understand how the site is used so we can improve product listings, navigation, and performance."
              checked={prefs.analytics}
              onChange={(v) => update("analytics", v)}
            />
            <CookieRow
              title="Marketing"
              description="Lets Google Ads measure whether our promotions and campaigns lead to orders, so we can show more relevant offers. Google's privacy notice: business.safety.google/privacy."
              checked={prefs.marketing}
              onChange={(v) => update("marketing", v)}
            />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={save}
              className="h-11 rounded-full bg-sage px-6 text-[13.5px] font-semibold text-sage-foreground hover:bg-sage/90"
            >
              Save preferences
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="h-11 rounded-full border border-foreground/20 bg-background px-6 text-[13.5px] font-semibold text-foreground hover:bg-foreground/5"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={rejectOptional}
              className="h-11 rounded-full border border-foreground/20 bg-background px-6 text-[13.5px] font-semibold text-foreground hover:bg-foreground/5"
            >
              Reject optional
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const CookieRow = ({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) => (
  <div className="flex items-start justify-between gap-4 rounded-[12px] bg-card p-5 ring-1 ring-header-border">
    <div className="min-w-0">
      <h3 className="text-[15px] font-bold text-foreground">{title}</h3>
      <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/70">{description}</p>
    </div>
    <label className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className={`absolute inset-0 rounded-full transition-colors ${
          checked ? "bg-sage" : "bg-foreground/25"
        } ${disabled ? "opacity-60" : ""}`}
      />
      <span
        className={`relative ml-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </label>
  </div>
);

export default CookieSettings;