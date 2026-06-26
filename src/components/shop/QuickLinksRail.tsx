import { Link, useLocation } from "react-router-dom";
import { useMemo, useRef } from "react";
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
    <div className="relative -mx-3 sm:mx-0">
      <div
        ref={scrollerRef}
        className="flex gap-2 overflow-x-auto px-3 sm:px-0 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory"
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
    className={cn(
      "snap-start shrink-0 inline-flex items-center rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all whitespace-nowrap",
      active
        ? "border-sage bg-sage text-sage-foreground shadow-[0_4px_10px_-4px_hsl(var(--sage)/0.4)]"
        : "border-header-border/70 bg-card text-foreground/75 hover:border-sage/50 hover:text-foreground hover:bg-sage-soft/40",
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