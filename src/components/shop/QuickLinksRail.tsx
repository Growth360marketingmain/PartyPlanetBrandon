import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categoryHref, type Category } from "@/config/catalog";
import { useHydratedCatalog, findChainIn } from "@/lib/woo/useWooCategories";
import { useDragScroll } from "@/hooks/useDragScroll";
import { cn } from "@/lib/utils";

/**
 * Horizontal chip rail of quick links for the current category context.
 * - Drag-to-scroll on desktop, native momentum on touch.
 * - Edge fades + floating arrows reveal only when there's overflow.
 * - Active chip auto-centers on mount / route change.
 */
export const QuickLinksRail = ({ activePath }: { activePath: string[] }) => {
  const { pathname } = useLocation();
  const { catalog } = useHydratedCatalog();
  const { scrollerRef, dragHandlers } = useDragScroll();
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const { chips, allHref, allLabel, baseChain } = useMemo(() => {
    if (!activePath.length) {
      return { chips: [] as Category[], allHref: "", allLabel: "", baseChain: [] as string[] };
    }
    const chain = findChainIn(catalog, activePath);
    if (!chain.length) {
      return { chips: [] as Category[], allHref: "", allLabel: "", baseChain: [] as string[] };
    }
    const leaf = chain[chain.length - 1];
    const parent = chain[chain.length - 2];
    let parentChain: string[];
    let children: Category[];
    if (leaf.children?.length) {
      parentChain = activePath;
      children = leaf.children;
    } else if (parent?.children?.length) {
      parentChain = activePath.slice(0, -1);
      children = parent.children;
    } else {
      return { chips: [] as Category[], allHref: "", allLabel: "", baseChain: [] as string[] };
    }
    return {
      chips: children,
      allHref: categoryHref(...parentChain),
      allLabel: `All ${(leaf.children?.length ? leaf : parent!).name}`,
      baseChain: parentChain,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, activePath.join("/")]);

  const updateBounds = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, [scrollerRef]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateBounds();
    el.addEventListener("scroll", updateBounds, { passive: true });
    const ro = new ResizeObserver(updateBounds);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateBounds);
      ro.disconnect();
    };
  }, [scrollerRef, updateBounds, chips.length]);

  // Center the active chip on route change.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>("[data-active='true']");
    if (!active) return;
    const target = active.offsetLeft - (el.clientWidth - active.clientWidth) / 2;
    el.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [pathname, scrollerRef, chips.length]);

  if (chips.length < 2) return null;

  const scrollBy = (dx: number) => {
    scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  return (
    <div className="relative -mx-3 sm:mx-0 group/rail">
      {/* Edge fades */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 top-0 bottom-0 w-12 md:w-20 z-10 bg-gradient-to-r from-card via-card/85 to-transparent transition-opacity duration-300",
          canLeft ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-0 top-0 bottom-0 w-12 md:w-20 z-10 bg-gradient-to-l from-card via-card/85 to-transparent transition-opacity duration-300",
          canRight ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Arrows (desktop) */}
      <button
        type="button"
        aria-label="Scroll categories left"
        onClick={() => scrollBy(-320)}
        className={cn(
          "hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-header-border/70 bg-card/95 backdrop-blur text-foreground/70 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.18)] transition-all duration-200 hover:text-foreground hover:border-sage hover:bg-card hover:scale-105 active:scale-95",
          canLeft ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        aria-label="Scroll categories right"
        onClick={() => scrollBy(320)}
        className={cn(
          "hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-header-border/70 bg-card/95 backdrop-blur text-foreground/70 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.18)] transition-all duration-200 hover:text-foreground hover:border-sage hover:bg-card hover:scale-105 active:scale-95",
          canRight ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
      </button>

      <div
        ref={scrollerRef}
        {...dragHandlers}
        className="flex flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain px-4 sm:px-3 md:px-12 py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden snap-x snap-proximity cursor-grab active:cursor-grabbing select-none"
      >
        <ChipLink href={allHref} active={pathname === allHref} label={allLabel} />
        {chips.map((c) => {
          const href = categoryHref(...baseChain, c.slug);
          return (
            <ChipLink
              key={c.slug}
              href={href}
              active={pathname === href}
              label={c.name}
            />
          );
        })}
      </div>
    </div>
  );
};

const ChipLink = ({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) => (
  <Link
    to={href}
    data-active={active || undefined}
    draggable={false}
    className={cn(
      "flex-none w-auto snap-start inline-flex items-center justify-center rounded-full border px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-semibold tracking-[0.005em] leading-none whitespace-nowrap transition-colors duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-sage/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card",
      active
        ? "border-sage bg-sage text-sage-foreground shadow-[0_4px_14px_-4px_hsl(var(--sage)/0.55)]"
        : "border-header-border/60 bg-card text-foreground/75 hover:border-sage/70 hover:text-foreground hover:bg-sage-soft/40",
    )}
  >
    {label}
  </Link>
);

export default QuickLinksRail;