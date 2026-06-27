import { Link, useLocation } from "react-router-dom";
import { useMemo } from "react";
import { categoryHref, type Category } from "@/config/catalog";
import { useHydratedCatalog, findChainIn } from "@/lib/woo/useWooCategories";
import { cn } from "@/lib/utils";

/**
 * Editorial mono tile grid for sub-category navigation.
 * Wraps to multiple rows — every category visible, no scroll, no "see all".
 */
export const SubcategoryTileGrid = ({ activePath }: { activePath: string[] }) => {
  const { pathname } = useLocation();
  const { catalog } = useHydratedCatalog();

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

  if (chips.length < 2) return null;

  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}
    >
      <Tile href={allHref} active={pathname === allHref} label={allLabel} emphasis />
      {chips.map((c) => {
        const href = categoryHref(...baseChain, c.slug);
        return (
          <Tile
            key={c.slug}
            href={href}
            active={pathname === href}
            label={c.name}
          />
        );
      })}
    </div>
  );
};

const Tile = ({
  href,
  active,
  label,
  emphasis = false,
}: {
  href: string;
  active: boolean;
  label: string;
  emphasis?: boolean;
}) => (
  <Link
    to={href}
    data-active={active || undefined}
    className={cn(
      "group inline-flex h-11 items-center justify-center rounded-[10px] border px-3.5 text-[13.5px] font-medium leading-none tracking-[0.005em] truncate transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "max-sm:h-10 max-sm:text-[12.5px] max-sm:px-3",
      active
        ? "bg-foreground text-background border-foreground"
        : emphasis
          ? "bg-foreground/[0.06] text-foreground border-foreground/15 hover:bg-foreground/[0.1] hover:border-foreground/25"
          : "bg-[#F4F4F2] text-foreground border-transparent hover:bg-background hover:border-foreground/15",
    )}
  >
    <span className="truncate">{label}</span>
  </Link>
);

export default SubcategoryTileGrid;