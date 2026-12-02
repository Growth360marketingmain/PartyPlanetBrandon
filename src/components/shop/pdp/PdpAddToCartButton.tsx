import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type State = "idle" | "loading" | "success" | "error";

interface Props {
  /** Adds the item; returns false when required choices are missing. */
  onAdd: () => boolean;
  disabled?: boolean;
  /** Label shown while the button is disabled (e.g. "Select options"). */
  disabledLabel?: string;
  label?: string;
  /** Changing this (new option, quantity…) resets the success state. */
  resetKey?: string;
  size?: "default" | "compact";
  className?: string;
}

/**
 * The one product-page purchase button: solid dark, white type, with clear
 * loading, added and error states. Used in the main panel and the sticky bar.
 */
export function PdpAddToCartButton({
  onAdd,
  disabled = false,
  disabledLabel,
  label = "Add to cart",
  resetKey,
  size = "default",
  className,
}: Props) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<number | null>(null);
  const pending = useRef(false);

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    pending.current = false;
    setState("idle");
  }, [resetKey]);

  const click = () => {
    if (disabled || pending.current) return;
    pending.current = true;
    setState("loading");
    if (timer.current !== null) window.clearTimeout(timer.current);
    // A short, deliberate pause so the press reads as "working" before the
    // cart confirms — the add itself is instant and runs locally.
    timer.current = window.setTimeout(() => {
      let ok = false;
      try {
        ok = onAdd();
      } catch {
        ok = false;
      }
      pending.current = false;
      setState(ok ? "success" : "error");
      timer.current = window.setTimeout(() => setState("idle"), ok ? 2200 : 3200);
    }, 260);
  };

  const text = disabled
    ? disabledLabel ?? label
    : state === "loading"
      ? "Adding…"
      : state === "success"
        ? "Added to cart"
        : state === "error"
          ? "Complete the choices above"
          : label;

  return (
    <button
      type="button"
      onClick={click}
      disabled={disabled}
      aria-busy={state === "loading"}
      aria-live="polite"
      className={cn(
        "relative inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 font-medium tracking-[0.01em] text-background",
        "transition-[background-color,transform,opacity] duration-200 ease-out hover:bg-foreground/90 active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:hover:bg-muted disabled:active:scale-100",
        size === "compact" ? "h-11 text-[14px]" : "h-[52px] text-[15px]",
        state === "error" && "bg-destructive hover:bg-destructive",
        className,
      )}
    >
      {state === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {state === "success" && <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />}
      <span className="truncate">{text}</span>
    </button>
  );
}

export default PdpAddToCartButton;
