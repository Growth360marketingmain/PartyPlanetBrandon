import { useEffect, useMemo, useState } from "react";
import { Gift, X, Check, Copy, ChevronUp } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Bottom-right, collapsible new-customer welcome offer.
 * 10% off orders of $50+ in exchange for an email address.
 * Non-blocking: never covers the page, can be collapsed to a small tab
 * and re-opened at any time.
 */

const STORAGE_KEY = "pp_welcome_offer_v1";
export const CUSTOMER_FLAG_KEY = "pp_has_ordered_v1";
const MIN_SPEND = 50;

type State = "hidden" | "collapsed" | "open";

const emailSchema = z
  .string()
  .trim()
  .email({ message: "Enter a valid email address" })
  .max(255, { message: "Email must be less than 255 characters" });

type Stored = { status: "claimed" | "collapsed"; email?: string; code?: string };

const readStored = (): Stored | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
};

const writeStored = (value: Stored) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

const isKnownCustomer = () => {
  try {
    return window.localStorage.getItem(CUSTOMER_FLAG_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * Scheduled go-live: the offer stays completely hidden until this date.
 * Add `?welcomeoffer=1` to any URL to preview it before launch.
 */
const LAUNCH_AT = new Date("2026-09-14T04:00:00Z"); // Sept 14, 2026, 12:00 AM ET

const isLive = () => {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("welcomeoffer") === "1") return true;
  } catch {
    /* ignore */
  }
  return Date.now() >= LAUNCH_AT.getTime();
};

export const WelcomeOfferPopup = () => {
  const stored = useMemo(() => (typeof window === "undefined" ? null : readStored()), []);
  const [state, setState] = useState<State>("hidden");
  const [claimed, setClaimed] = useState(stored?.status === "claimed");
  const [promoCode, setPromoCode] = useState<string>(stored?.code ?? "");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Delay the first appearance so it never competes with page load.
  // Never show it to shoppers we already know are customers.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isLive()) return;
    if (window.location.pathname.startsWith("/checkout")) return;
    if (isKnownCustomer() && stored?.status !== "claimed") return;


    let cancelled = false;
    let timer = 0;

    const start = () => {
      const alreadySeen = stored != null;
      timer = window.setTimeout(
        () => {
          if (!cancelled) setState(alreadySeen ? "collapsed" : "open");
        },
        alreadySeen ? 400 : 6000,
      );
    };

    // Signed-in shoppers with an order history are returning customers.
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const userEmail = data.user?.email;
        if (userEmail) {
          const { data: prior } = await supabase
            .from("orders")
            .select("id")
            .ilike("email", userEmail)
            .limit(1);
          if (prior && prior.length > 0) {
            try {
              window.localStorage.setItem(CUSTOMER_FLAG_KEY, "1");
            } catch {
              /* ignore */
            }
            if (stored?.status !== "claimed") return;
          }
        }
      } catch {
        /* offer stays available; the server re-checks on claim */
      }
      if (!cancelled) start();
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [stored]);

  const collapse = () => {
    setState("collapsed");
    writeStored({ status: claimed ? "claimed" : "collapsed", code: promoCode || undefined });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    setSubmitting(true);
    const normalized = parsed.data.toLowerCase();
    const { data, error: fnError } = await supabase.functions.invoke("welcome-offer-claim", {
      body: { email: normalized },
    });
    setSubmitting(false);

    if (fnError || !data) {
      setError("Something went wrong. Please try again.");
      return;
    }
    if (!data.ok) {
      setError(data.error ?? "This offer isn't available for that email.");
      if (data.reason === "existing_customer" || data.reason === "already_used") {
        try {
          window.localStorage.setItem(CUSTOMER_FLAG_KEY, "1");
        } catch {
          /* ignore */
        }
      }
      return;
    }
    setPromoCode(data.code);
    setClaimed(true);
    writeStored({ status: "claimed", email: normalized, code: data.code });
  };


  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promoCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  if (state === "hidden") return null;

  if (state === "collapsed") {
    return (
      <button
        type="button"
        onClick={() => setState("open")}
        aria-label={claimed ? "View your 10% off code" : "Open 10% off welcome offer"}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+72px)] right-3 z-40 inline-flex items-center gap-2 rounded-full bg-sage px-4 py-2.5 text-[13px] font-semibold text-sage-foreground shadow-lg ring-1 ring-black/10 transition-transform hover:scale-[1.03] md:bottom-5 md:right-5"
      >
        <Gift className="h-4 w-4" strokeWidth={2.4} />
        {claimed ? "Your 10% code" : "10% off"}
        <ChevronUp className="h-3.5 w-3.5 opacity-80" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="New customer welcome offer"
      className={cn(
        "fixed bottom-[calc(env(safe-area-inset-bottom)+72px)] right-3 z-40 w-[min(340px,calc(100vw-1.5rem))] md:bottom-5 md:right-5",
        "animate-in fade-in slide-in-from-bottom-4 duration-300",
      )}
    >
      <div className="overflow-hidden rounded-2xl bg-card shadow-2xl ring-1 ring-header-border">
        <div className="relative bg-[linear-gradient(120deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] px-4 py-3.5 text-white">
          <button
            type="button"
            onClick={collapse}
            aria-label="Collapse offer"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 shrink-0" strokeWidth={2.3} />
            <p className="text-[15px] font-bold leading-tight">
              10% off your first order
            </p>
          </div>
          <p className="mt-1 text-[12px] leading-snug text-white/85">
            New customers, on orders of ${MIN_SPEND}+
          </p>
        </div>

        <div className="p-4">
          {claimed ? (
            <div>
              <p className="text-[13px] text-foreground/75">
                You're in! Use this code at checkout:
              </p>
              <button
                type="button"
                onClick={copyCode}
                className="mt-2 flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-sage bg-sage-soft px-3 py-2.5 text-left"
              >
                <span className="text-[16px] font-extrabold tracking-[0.08em] text-foreground">
                  {promoCode}
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-foreground/70">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>
              <button
                type="button"
                onClick={collapse}
                className="mt-3 w-full text-[12.5px] font-medium text-foreground/60 hover:text-foreground"
              >
                Keep shopping
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label htmlFor="welcome-offer-email" className="sr-only">
                Email address
              </label>
              <input
                id="welcome-offer-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                maxLength={255}
                className="h-11 w-full rounded-lg border border-header-border bg-background px-3 text-[16px] text-foreground outline-none placeholder:text-foreground/40 focus:border-sage focus:ring-2 focus:ring-sage/30"
              />
              {error && <p className="mt-1.5 text-[12px] font-medium text-badge-red">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="mt-2.5 flex h-11 w-full items-center justify-center rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90 disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Get my 10% off"}
              </button>
              <p className="mt-2 text-[11px] leading-snug text-foreground/50">
                One-time use for new customers. Valid on orders of ${MIN_SPEND} or more. No spam —
                unsubscribe anytime.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomeOfferPopup;
