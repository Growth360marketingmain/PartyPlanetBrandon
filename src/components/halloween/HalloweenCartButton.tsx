import { useEffect, useRef, useState } from "react";
import pumpkinImg from "@/assets/hw-atc-pumpkin.png";
import ghostLeftImg from "@/assets/hw-atc-ghost-left.png";
import ghostRightImg from "@/assets/hw-atc-ghost-right.png";

type State = "idle" | "loading" | "success" | "error";

interface Props {
  /** Real cart action. Returns true when the item was added. */
  onAdd: () => boolean | Promise<boolean>;
  disabled?: boolean;
  /** Label shown while disabled (e.g. "Select options", "Out of stock"). */
  disabledLabel?: string;
  /** Changing this (variant / qty / product) clears success/error states. */
  resetKey?: string | number;
  compact?: boolean;
  id?: string;
}

const BagIcon = () => (
  <svg className="hwb-bag" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8h14l-1 12a1.5 1.5 0 0 1-1.5 1.4h-9A1.5 1.5 0 0 1 6 20L5 8Z" />
    <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
    <path d="M9.5 12.5a2.5 2.5 0 0 0 5 0" />
  </svg>
);

export function HalloweenCartButton({ onAdd, disabled = false, disabledLabel, resetKey, compact, id = "hw-cart" }: Props) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setState("idle");
    setError(null);
  }, [resetKey]);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const handleClick = async () => {
    if (disabled || pending.current) return;
    pending.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    setError(null);
    setState("loading");
    // Let "Adding…" paint before the (synchronous) cart write runs.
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
    : state === "loading"
      ? "Adding…"
      : state === "success"
        ? "Added"
        : state === "error"
          ? "Retry"
          : "Add to cart";

  return (
    <div className={`hwb-wrap${compact ? " is-compact" : ""}`}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || state === "loading"}
        aria-busy={state === "loading"}
        aria-describedby={error ? `${id}-msg` : undefined}
        data-state={state}
        className="hwb"
      >
        <img src={ghostLeftImg} alt="" aria-hidden="true" className="hwb-ghost hwb-ghost-left" width={72} height={47} />
        <img src={ghostRightImg} alt="" aria-hidden="true" className="hwb-ghost hwb-ghost-right" width={72} height={51} />
        <span className="hwb-slime" aria-hidden="true"><i /><i /><i /></span>
        <img src={pumpkinImg} alt="" aria-hidden="true" className="hwb-pumpkin" width={144} height={129} />
        <span className="hwb-label">{label}</span>
        <span className="hwb-divider" aria-hidden="true" />
        <BagIcon />
      </button>
      <p id={`${id}-msg`} aria-live="polite" className={`hwb-msg${error ? " is-error" : ""}`}>
        {error ?? (state === "success" ? "Added to your cart." : "")}
      </p>
    </div>
  );
}

export default HalloweenCartButton;
