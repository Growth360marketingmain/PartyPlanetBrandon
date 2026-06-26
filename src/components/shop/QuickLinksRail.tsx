import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categoryHref, type Category } from "@/config/catalog";
import { useHydratedCatalog, findChainIn } from "@/lib/woo/useWooCategories";
import { cn } from "@/lib/utils";

/**
 * Horizontal chip rail of quick links for the current category context.
 *
 *  - On a top-level dept (/shop/balloons)     → that dept's child slugs
 *  - On a subcategory (/shop/balloons/latex)  → sibling slugs of the leaf
 *  - Always prepended with an "All <dept>" chip pointing at the top page
 *
 * Renders nothing when there are no chips to show (e.g. site root /shop or
 * a single-child branch).
 */
export const QuickLinksRail = ({ activePath }: { activePath: string[] }) => {
  const { pathname } = useLocation();
  const { catalog } = useHydratedCatalog();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const { chips, allHref, allLabel } = useMemo(() => {
    if (!activePath.length) return { chips: [] as Category[], allHref: "", allLabel: "" };
    const chain = findChainIn(catalog, activePath);
    if (!chain.length) return { chips: [] as Category[], allHref: "", allLabel: "" };

    // If the current node has children, show them. Otherwise show siblings.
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
      return { chips: [] as Category[], allHref: "", allLabel: "" };
    }

    return {
      chips: children,
      allHref: categoryHref(...parentChain),
      allLabel: `All ${(leaf.children?.length ? leaf : parent!).name}`,
    };
    // Re-compute when the catalog or path changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, activePath.join("/")]);

  if (chips.length < 2) return null;

  const baseChain = leafHasChildren(chips, activePath, catalog)
    ? activePath
    : activePath.slice(0, -1);

  return (
    <RailShell scrollerRef={scrollerRef} canLeft={canLeft} canRight={canRight} setCanLeft={setCanLeft} setCanRight={setCanRight}>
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
    </RailShell>
  );
};

function RailShell({
  children,
  scrollerRef,
  canLeft,
  canRight,
  setCanLeft,
  setCanRight,
}: {
  children: React.ReactNode;
  scrollerRef: React.RefObject<HTMLDivElement>;
  canLeft: boolean;
  canRight: boolean;
  setCanLeft: (v: boolean) => void;
  setCanRight: (v: boolean) => void;
}) {
  // Track scroll bounds so fade masks + arrows reflect reality.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      setCanLeft(el.scrollLeft > 4);
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [scrollerRef, setCanLeft, setCanRight]);

  const scrollBy = (dx: number) => {
    scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  return (
    <div className="relative -mx-3 sm:mx-0 group/rail">
      {/* Left fade */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-card via-card/80 to-transparent transition-opacity duration-300",
          canLeft ? "opacity-100" : "opacity-0",
        )}
      />
      {/* Right fade */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-card via-card/80 to-transparent transition-opacity duration-300",
          canRight ? "opacity-100" : "opacity-0",
        )}
      />
      {/* Arrows (desktop only) */}
      <button
        type="button"
        aria-label="Scroll categories left"
        onClick={() => scrollBy(-280)}
        className={cn(
          "hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-header-border/60 bg-card/90 backdrop-blur-md text-foreground/70 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.15)] transition-all duration-300 hover:text-foreground hover:border-sage/70 hover:bg-card hover:scale-110 hover:shadow-[0_8px_24px_-8px_hsl(var(--sage)/0.35)] active:scale-95",
          canLeft ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        aria-label="Scroll categories right"
        onClick={() => scrollBy(280)}
        className={cn(
          "hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-header-border/60 bg-card/90 backdrop-blur-md text-foreground/70 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.15)] transition-all duration-300 hover:text-foreground hover:border-sage/70 hover:bg-card hover:scale-110 hover:shadow-[0_8px_24px_-8px_hsl(var(--sage)/0.35)] active:scale-95",
          canRight ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <div
        ref={scrollerRef}
        className="flex gap-2.5 overflow-x-auto px-4 sm:px-2 md:px-14 py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden scroll-smooth snap-x snap-proximity"
      >
        {children}
      </div>
    </div>
  );
}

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
    className={cn(
      "shrink-0 snap-start inline-flex items-center rounded-full border px-4 py-2 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap transition-all duration-300 ease-out",
      active
        ? "border-sage bg-gradient-to-b from-sage to-sage/90 text-sage-foreground shadow-[0_8px_20px_-8px_hsl(var(--sage)/0.6),inset_0_1px_0_0_rgba(255,255,255,0.18)] -translate-y-0.5"
        : "border-header-border/60 bg-card text-foreground/75 hover:border-sage/60 hover:text-foreground hover:bg-sage-soft/50 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-8px_hsl(var(--sage)/0.4)] active:translate-y-0",
    )}
  >
    {label}
  </Link>
);

function leafHasChildren(
  chips: Category[],
  activePath: string[],
  catalog: Category[],
): boolean {
  const chain = findChainIn(catalog, activePath);
  const leaf = chain[chain.length - 1];
  return !!leaf?.children?.length && leaf.children === chips;
}

export default QuickLinksRail;