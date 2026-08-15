import { cn } from "@/lib/utils";

interface StockBadgeProps {
  /** Exact stock count. null/undefined => stock not tracked, render nothing. */
  quantity?: number | null;
  manageStock?: boolean;
  className?: string;
  /** Compact variant for product cards. */
  size?: "sm" | "md";
  /**
   * Woo's stock status. When it says the item is in stock, a 0/blank counter
   * must not render "Sold out" — Woo allows unmanaged stock and backorders.
   */
  inStock?: boolean;
}

/**
 * Displays an exact, real-time stock count.
 * - null/undefined or !manageStock => renders nothing (Woo isn't tracking it).
 * - 0 => red "Sold out".
 * - 1–5 => urgent orange "Only N left!".
 * - 6+ => muted "N in stock".
 */
export const StockBadge = ({
  quantity,
  manageStock = true,
  className,
  size = "sm",
  inStock,
}: StockBadgeProps) => {
  if (!manageStock || quantity == null) return null;
  // In stock per Woo but no usable count → nothing meaningful to show.
  if (inStock && quantity <= 0) return null;

  const base = cn(
    "inline-flex w-fit items-center gap-1 rounded-full font-bold uppercase tracking-[0.12em] tabular-nums",
    size === "sm" ? "px-2.5 py-0.5 text-[10.5px]" : "px-3 py-1 text-[11px]",
    className,
  );

  if (quantity <= 0) {
    return (
      <span
        className={cn(base, "bg-badge-red/10 text-badge-red ring-1 ring-badge-red/20")}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-badge-red" /> Sold out
      </span>
    );
  }

  if (quantity <= 5) {
    return (
      <span
        className={cn(
          base,
          "bg-orange-100 text-orange-800 ring-1 ring-orange-300/60 dark:bg-orange-500/15 dark:text-orange-200",
        )}
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-500" />
        Only {quantity} left!
      </span>
    );
  }

  return (
    <span className={cn(base, "bg-sage-soft/70 text-foreground/70")}>
      <span className="h-1.5 w-1.5 rounded-full bg-sage" />
      {quantity} in stock
    </span>
  );
};

export default StockBadge;