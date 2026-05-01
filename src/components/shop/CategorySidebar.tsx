import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CATALOG, type Category, categoryHref, findCategoryBySlugPath } from "@/config/catalog";

/**
 * Collapsible accordion category sidebar. Active branch auto-opens.
 * Read from /config/catalog.ts so it stays in sync with the mega menu.
 */
export const CategorySidebar = ({
  activePath,
}: {
  /** Current category chain (e.g. ["balloons", "latex"]). */
  activePath?: string[];
}) => {
  // Pre-open whichever top-level contains the active route.
  const openTop = useMemo(() => {
    if (!activePath?.length) return undefined;
    const chain = findCategoryBySlugPath(activePath);
    return chain[0]?.slug;
  }, [activePath]);

  return (
    <nav aria-label="Shop categories" className="flex flex-col">
      <div className="flex items-center justify-between pb-3">
        <span className="font-display text-[18px] font-medium text-foreground">
          Categories
        </span>
        <Link
          to="/shop"
          className="text-[12px] font-semibold text-sage hover:underline"
        >
          All
        </Link>
      </div>

      <Accordion
        type="single"
        collapsible
        defaultValue={openTop}
        className="w-full -mx-1"
      >
        {CATALOG.map((top) => (
          <AccordionItem
            key={top.slug}
            value={top.slug}
            className="border-b border-header-border/50 last:border-b-0"
          >
            <AccordionTrigger className="group rounded-md px-2 py-2.5 text-[14px] font-medium text-foreground/85 hover:bg-sage-soft/60 hover:no-underline data-[state=open]:text-foreground">
              <span className="flex items-center gap-2">
                {top.emoji && (
                  <span aria-hidden className="text-base">
                    {top.emoji}
                  </span>
                )}
                <span>{top.name}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-2 pt-0">
              <SubcategoryList parent={top} parentChain={[top.slug]} activePath={activePath} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </nav>
  );
};

const SubcategoryList = ({
  parent,
  parentChain,
  activePath,
}: {
  parent: Category;
  parentChain: string[];
  activePath?: string[];
}) => {
  const { pathname } = useLocation();
  if (!parent.children?.length) {
    return (
      <div className="pl-4">
        <Link
          to={categoryHref(...parentChain)}
          className="block rounded-md px-2 py-1.5 text-[13px] text-foreground/70 hover:bg-sage-soft/60 hover:text-foreground"
        >
          Browse {parent.name}
        </Link>
      </div>
    );
  }

  return (
    <ul className="ml-3 space-y-0.5 border-l border-header-border/50 pl-2">
      <li>
        <Link
          to={categoryHref(...parentChain)}
          className="block rounded-md px-2 py-1.5 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-foreground/55 hover:text-foreground"
        >
          All {parent.name}
        </Link>
      </li>
      {parent.children.map((child) => {
        const chain = [...parentChain, child.slug];
        const href = categoryHref(...chain);
        const active = pathname === href;
        const hasGrandchildren = !!child.children?.length;

        if (hasGrandchildren) {
          // 3rd-level dropdown nested inside.
          const childIsActive =
            activePath && activePath.length > parentChain.length && activePath[parentChain.length] === child.slug;
          return (
            <li key={child.slug}>
              <Accordion
                type="single"
                collapsible
                defaultValue={childIsActive ? child.slug : undefined}
              >
                <AccordionItem value={child.slug} className="border-0">
                  <AccordionTrigger className="rounded-md px-2 py-1.5 text-[13.5px] font-normal text-foreground/80 hover:bg-sage-soft/60 hover:no-underline">
                    <span className="text-left">{child.name}</span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-1 pt-0">
                    <ul className="ml-3 space-y-0.5 border-l border-header-border/40 pl-2">
                      <li>
                        <Link
                          to={href}
                          className="block rounded-md px-2 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-foreground/55 hover:text-foreground"
                        >
                          All {child.name}
                        </Link>
                      </li>
                      {child.children!.map((leaf) => {
                        const leafChain = [...chain, leaf.slug];
                        const leafHref = categoryHref(...leafChain);
                        const leafActive = pathname === leafHref;
                        return (
                          <li key={leaf.slug}>
                            <Link
                              to={leafHref}
                              className={`block rounded-md px-2 py-1 text-[13px] transition-colors ${
                                leafActive
                                  ? "bg-sage-soft font-semibold text-foreground"
                                  : "text-foreground/70 hover:bg-sage-soft/50 hover:text-foreground"
                              }`}
                            >
                              {leaf.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </li>
          );
        }

        return (
          <li key={child.slug}>
            <Link
              to={href}
              className={`block rounded-md px-2 py-1.5 text-[13.5px] transition-colors ${
                active
                  ? "bg-sage-soft font-semibold text-foreground"
                  : "text-foreground/75 hover:bg-sage-soft/60 hover:text-foreground"
              }`}
            >
              {child.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default CategorySidebar;
