import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { ProductImage } from "@/components/shop/ProductImage";
import { cn } from "@/lib/utils";

interface Props {
  /** The main purchase controls; the bar shows once they leave the screen. */
  targetRef: RefObject<HTMLElement>;
  image?: string | null;
  name: string;
  price: string;
  meta?: ReactNode;
  /** Also show while the controls are still below the screen (bouquet builders). */
  showWhileBelow?: boolean;
  children: ReactNode;
}

/**
 * Slim Add to Cart bar that appears only after the main purchase controls
 * scroll out of view. Sits above the phone tab bar, at the bottom on larger
 * screens.
 */
export function PdpStickyBar({ targetRef, image, name, price, meta, showWhileBelow = false, children }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return setVisible(false);
        const above = entry.boundingClientRect.top < 0;
        setVisible(above || showWhileBelow);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [targetRef, showWhileBelow]);

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "fixed inset-x-0 z-40 border-t border-border-subtle bg-background/95 backdrop-blur-md transition-[transform,opacity] duration-300 ease-out md:!bottom-6 md:left-auto md:right-6 md:w-[440px] md:rounded-2xl md:border md:shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.28)] motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
      style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      // Keep hidden controls out of the tab order.
      {...(!visible ? { inert: "" as unknown as boolean } : {})}
    >
      <div className="mx-auto flex w-full max-w-[1240px] items-center gap-3 px-4 py-2.5 md:gap-4 md:p-3">
        <div className="hidden h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted/50 md:block">
          <ProductImage src={image ?? null} alt="" size="thumb" imgClassName="h-full w-full object-contain p-1" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="hidden truncate text-[14px] font-medium text-foreground md:block">{name}</p>
          <p className="text-[15px] font-semibold tabular-nums text-foreground md:text-[15px]">
            {price}
          </p>
          {meta}
        </div>
        <div className="w-[58%] max-w-[320px] shrink-0 md:w-[130px]">{children}</div>
      </div>
    </div>
  );
}

export default PdpStickyBar;
