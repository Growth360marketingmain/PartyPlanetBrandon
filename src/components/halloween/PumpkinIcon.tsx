import { forwardRef, useEffect, useRef, useState } from "react";
import { ShoppingBag } from "lucide-react";

export const PumpkinIcon = forwardRef<SVGSVGElement, { className?: string }>(
  function PumpkinIcon({ className }, ref) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={className}
    >
      <path className="hw-pumpkin-stem" d="M23 9.5 25 1l6 1.4-2.3 8.3Z" />
      <path className="hw-pumpkin-body" d="M24 8.5c10.7 0 18.5 7.1 18.5 17.2S34.7 43 24 43 5.5 35.8 5.5 25.7 13.3 8.5 24 8.5Z" />
      <path className="hw-pumpkin-rib" d="M18.5 10.2c-4 7.4-4.2 23.5.1 31M29.5 10.2c4 7.4 4.2 23.5-.1 31" />
      <g className="hw-pumpkin-face">
        <path d="m10.5 25 4.2-9.2 6.2 8.1Z" />
        <path d="m37.5 25-4.2-9.2-6.2 8.1Z" />
        <path d="m12.2 29.2 6.1 2.4 5.7-2.3 5.7 2.3 6.1-2.4-2.1 8.1-8.1 3-7.8-2.9Z" />
      </g>
    </svg>
  );
});

export function HalloweenAddToCartContent({
  label = "Add to cart",
  compact = false,
}: { label?: string; compact?: boolean }) {
  const [added, setAdded] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  const showSuccess = () => {
    setAdded(true);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <span
      className={`hw-atc-content${added ? " is-added" : ""}${compact ? " is-compact" : ""}`}
      onClick={showSuccess}
      aria-hidden="true"
    >
      <span className="hw-atc-rail" />
      <span className="hw-atc-ghost hw-atc-ghost-one"><i /><i /></span>
      <span className="hw-atc-ghost hw-atc-ghost-two"><i /><i /></span>
      <span className="hw-atc-pumpkin">
        <span className="hw-atc-eye hw-atc-eye-left" />
        <span className="hw-atc-eye hw-atc-eye-right" />
        <span className="hw-atc-mouth" />
      </span>
      <span className="hw-atc-label">{added ? "Treat added!" : label}</span>
      <span className="hw-atc-divider" />
      <ShoppingBag className="hw-atc-bag" strokeWidth={2.2} />
    </span>
  );
}

export default PumpkinIcon;
