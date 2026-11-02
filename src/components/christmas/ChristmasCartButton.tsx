import { useEffect, useRef, useState } from "react";
import "./ChristmasCartButton.css";

type State = "idle" | "loading" | "success" | "error";

interface Props {
  onAdd: () => boolean | Promise<boolean>;
  disabled?: boolean;
  disabledLabel?: string;
  resetKey?: string | number;
  compact?: boolean;
  id?: string;
}

/** Ribbon-wrapped gift bag icon. */
export const GiftBagIcon = ({ className = "xmb-bag" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 9h14l-1 11a1.5 1.5 0 0 1-1.5 1.4h-9A1.5 1.5 0 0 1 6 20L5 9Z" />
    <path d="M12 9v12.4" />
    <path d="M12 9c-1.6-3.2-5-3.4-5-1.4 0 1.2 2.4 1.4 5 1.4Zm0 0c1.6-3.2 5-3.4 5-1.4 0 1.2-2.4 1.4-5 1.4Z" />
  </svg>
);

/** Small Santa hat that sits on the label's first letter. */
export const SantaHat = ({ className = "xmb-hat" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 26" aria-hidden="true">
    <path d="M4 20 C7 8 15 2 24 5 C27 6 29 10 28 14 L24 12 C20 10 16 13 14 20 Z" fill="hsl(356 90% 40%)" stroke="hsl(0 0% 100%)" strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="2" y="18" width="16" height="6" rx="3" fill="hsl(0 0% 100%)" />
    <circle cx="28" cy="15" r="3.4" fill="hsl(0 0% 100%)" />
  </svg>
);

/** Frosted snow drift along the top edge. */
export const SnowDrift = ({ className = "xmb-snow" }: { className?: string }) => (
  <span className={className} aria-hidden="true"><i /><i /><i /><i /></span>
);

export function ChristmasCartButton({ onAdd, disabled = false, disabledLabel, resetKey, compact, id = "xm-cart" }: Props) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => { setState("idle"); setError(null); }, [resetKey]);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const handleClick = async () => {
    if (disabled || pending.current) return;
    pending.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    setError(null);
    setState("loading");
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    try {
      const ok = await onAdd();
      if (ok) {
        setState("success");
        timer.current = window.setTimeout(() => setState("idle"), 2400);
      } else {
        setState("error");
        setError("Please complete the required choices above, then try again.");
      }
    } catch {
      setState("error");
      setError("We couldn't add this item. Please try again.");
    } finally {
      pending.current = false;
    }
  };

  const label = disabled
    ? disabledLabel || "Unavailable"
    : state === "loading" ? "Adding…"
    : state === "success" ? "Packed! 🎁"
    : state === "error" ? "Retry"
    : "Add to cart";

  return (
    <div className={`xmb-wrap${compact ? " is-compact" : ""}`}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || state === "loading"}
        aria-busy={state === "loading"}
        aria-describedby={error ? `${id}-msg` : undefined}
        data-state={state}
        className="xmb"
      >
        <SnowDrift />
        <span className="xmb-label">
          {!disabled && state === "idle" && <SantaHat />}
          {label}
        </span>
        <span className="xmb-divider" aria-hidden="true" />
        <GiftBagIcon />
        {state === "success" && (
          <span className="xmb-sparkles" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
          </span>
        )}
      </button>
      <p id={`${id}-msg`} aria-live="polite" className={`xmb-msg${error ? " is-error" : ""}`}>
        {error ?? (state === "success" ? "Added to your cart." : "")}
      </p>
    </div>
  );
}

/** Compact content for product-card buttons (use with className "xm-atc"). */
export function ChristmasAddToCartContent({ label = "Add to cart", compact = false }: { label?: string; compact?: boolean }) {
  return (
    <>
      <SnowDrift className="xm-atc-snow" />
      <span className="xm-atc-label">
        <SantaHat className="xm-atc-hat" />
        {label}
      </span>
      {!compact && <GiftBagIcon className="xm-atc-bag" />}
    </>
  );
}

export default ChristmasCartButton;
