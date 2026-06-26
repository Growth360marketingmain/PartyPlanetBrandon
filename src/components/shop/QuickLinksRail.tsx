import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { categoryHref, type Category } from "@/config/catalog";
import { useHydratedCatalog, findChainIn } from "@/lib/woo/useWooCategories";
import { useDragScroll } from "@/hooks/useDragScroll";
import { cn } from "@/lib/utils";

/**
 * Premium horizontal chip rail for sub-category navigation.
 *
 *  ┌◂─┐  ⌗ All Party Supplies  │  Beads  Buttons  Candles  …  ┌─▸┐
 *  └──┘                                                         └──┘
 *
 *  - Drag-to-scroll on desktop, native momentum on touch.
 *  - Hairline arrows that only appear when there's overflow (no edge blur).
 *  - "All <Parent>" is rendered as a distinct anchor chip with a grid glyph
 *    so it never gets lost in the line-up of look-alike pills.
 *  - Active chip auto-centers on mount / route change.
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
    <div className="relative">
      {/* Desktop arrows — pinned outside the rail; only render when scrollable */}
      <button
        type="button"
        aria-label="Scroll categories left"
        onClick={() => scrollBy(-360)}
        tabIndex={canLeft ? 0 : -1}
        className={cn(
          "hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-header-border bg-card text-foreground/70 shadow-[0_6px_18px_-6px_rgba(15,30,25,0.22)] transition-all duration-200 hover:border-sage hover:text-sage hover:scale-105 active:scale-95",
          canLeft ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        aria-label="Scroll categories right"
        onClick={() => scrollBy(360)}
        tabIndex={canRight ? 0 : -1}
        className={cn(
          "hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full border border-header-border bg-card text-foreground/70 shadow-[0_6px_18px_-6px_rgba(15,30,25,0.22)] transition-all duration-200 hover:border-sage hover:text-sage hover:scale-105 active:scale-95",
          canRight ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
      </button>

      <div
        ref={scrollerRef}
        {...dragHandlers}
        className="flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden snap-x snap-proximity cursor-grab active:cursor-grabbing select-none"
      >
        {/* Anchor chip — "All X" stays distinct from sibling categories */}
        <AllChip
          href={allHref}
          active={pathname === allHref}
          label={allLabel}
        />
        <span aria-hidden className="mx-1 h-5 w-px flex-none bg-header-border/70" />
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

const AllChip = ({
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
      "group flex-none snap-start inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] sm:text-[13px] font-semibold tracking-[0.005em] leading-none whitespace-nowrap transition-colors duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-sage/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card",
      active
        ? "border-sage bg-sage text-sage-foreground shadow-[0_4px_14px_-4px_hsl(var(--sage)/0.55)]"
        : "border-sage/35 bg-sage-soft/40 text-foreground hover:border-sage hover:bg-sage-soft/70",
    )}
  >
    <LayoutGrid
      className={cn(
        "h-3.5 w-3.5 transition-colors",
        active ? "text-sage-foreground" : "text-sage",
      )}
      strokeWidth={2.25}
    />
    {label}
  </Link>
);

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
      "flex-none snap-start inline-flex items-center justify-center rounded-full border px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium tracking-[0.005em] leading-none whitespace-nowrap transition-all duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-sage/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card",
      active
        ? "border-sage bg-sage text-sage-foreground font-semibold shadow-[0_4px_14px_-4px_hsl(var(--sage)/0.55)]"
        : "border-header-border/70 bg-card text-foreground/70 hover:border-foreground/30 hover:text-foreground hover:-translate-y-px",
    )}
  >
    {label}
  </Link>
);

export default QuickLinksRail;