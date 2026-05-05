import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  type Category,
  type CatalogMode,
  categoryHref,
  findCategoryBySlugPath,
  getCategoriesByMode,
  flattenCategories,
} from "@/config/catalog";

/**
 * Two-mode (Type / Occasion) collapsible category sidebar with category search.
 * Active branch auto-opens. When the user types in the search box, the tree
 * is filtered to matching branches and all matching ancestors stay expanded.
 */
export const CategorySidebar = ({
  activePath,
}: {
  /** Current category chain (e.g. ["balloons", "latex"]). */
  activePath?: string[];
}) => {
  const activeChain = useMemo(
    () => (activePath?.length ? findCategoryBySlugPath(activePath) : []),
    [activePath],
  );
  const activeMode: CatalogMode = activeChain[0]?.mode === "occasion" ? "occasion" : "type";

  const [mode, setMode] = useState<CatalogMode>(activeMode);
  const [query, setQuery] = useState("");
  const [openTopState, setOpenTopState] = useState<string | undefined>(undefined);

  const trimmed = query.trim().toLowerCase();
  const isSearching = trimmed.length > 0;

  // Build the set of slugs (any depth) that match — and all of their ancestors
  // need to stay visible too, so we walk the flattened tree once.
  const matchedChainSlugs = useMemo(() => {
    if (!isSearching) return null;
    const flat = flattenCategories();
    const allow = new Set<string>();
    for (const { chain, node } of flat) {
      if (node.name.toLowerCase().includes(trimmed)) {
        // Include the node + every ancestor slug (joined as path keys).
        for (let i = 1; i <= chain.length; i++) {
          allow.add(chain.slice(0, i).join("/"));
        }
      }
    }
    return allow;
  }, [trimmed, isSearching]);

  const visibleTops = useMemo(() => {
    const tops = getCategoriesByMode(mode);
    if (!isSearching) return tops;
    return tops.filter((t) => matchedChainSlugs?.has(t.slug));
  }, [mode, isSearching, matchedChainSlugs]);

  // Seed open branch from active path / search result, but let the user override.
  const derivedOpen = isSearching
    ? visibleTops[0]?.slug
    : activeMode === mode
      ? activeChain[0]?.slug
      : undefined;
  useEffect(() => {
    setOpenTopState(derivedOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [derivedOpen, mode, isSearching]);
  const openTop = openTopState;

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

      {/* Mode tabs */}
      <div
        role="tablist"
        aria-label="Browse mode"
        className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-sage-soft/60 p-1"
      >
        {(["type", "occasion"] as const).map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all ${
                active
                  ? "bg-card text-foreground shadow-sm"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              {m === "type" ? "By Type" : "By Occasion"}
            </button>
          );
        })}
      </div>

      {/* Category search */}
      <label className="relative mb-3 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories…"
          className="h-9 w-full rounded-full border border-header-border bg-background pl-8 pr-8 text-[12.5px] placeholder:text-foreground/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-foreground/40 hover:bg-sage-soft hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </label>

      {visibleTops.length === 0 ? (
        <p className="px-2 py-6 text-center text-[12.5px] text-foreground/55">
          No categories match "{query}".
        </p>
      ) : (
        <Accordion
          type="single"
          collapsible
          value={openTop}
          onValueChange={(v) => setOpenTopState(v || undefined)}
          className="w-full -mx-1"
        >
          {visibleTops.map((top) => (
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
                <SubcategoryList
                  parent={top}
                  parentChain={[top.slug]}
                  activePath={activePath}
                  matchedChainSlugs={matchedChainSlugs}
                  searchQuery={trimmed}
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </nav>
  );
};

const SubcategoryList = ({
  parent,
  parentChain,
  activePath,
  matchedChainSlugs,
  searchQuery,
}: {
  parent: Category;
  parentChain: string[];
  activePath?: string[];
  matchedChainSlugs: Set<string> | null;
  searchQuery: string;
}) => {
  const { pathname } = useLocation();
  const isSearching = !!matchedChainSlugs;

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

  const children = isSearching
    ? parent.children.filter((c) =>
        matchedChainSlugs.has([...parentChain, c.slug].join("/")),
      )
    : parent.children;

  return (
    <ul className="ml-3 space-y-0.5 border-l border-header-border/50 pl-2">
      {!isSearching && (
        <li>
          <Link
            to={categoryHref(...parentChain)}
            className="block rounded-md px-2 py-1.5 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-foreground/55 hover:text-foreground"
          >
            All {parent.name}
          </Link>
        </li>
      )}
      {children.map((child) => {
        const chain = [...parentChain, child.slug];
        const href = categoryHref(...chain);
        const active = pathname === href;
        const hasGrandchildren = !!child.children?.length;

        if (hasGrandchildren) {
          const childIsActive =
            activePath &&
            activePath.length > parentChain.length &&
            activePath[parentChain.length] === child.slug;
          return (
            <li key={child.slug}>
              <Accordion
                type="single"
                collapsible
                defaultValue={isSearching || childIsActive ? child.slug : undefined}
              >
                <AccordionItem value={child.slug} className="border-0">
                  <AccordionTrigger className="rounded-md px-2 py-1.5 text-[13.5px] font-normal text-foreground/80 hover:bg-sage-soft/60 hover:no-underline">
                    <span className="text-left">
                      <Highlight text={child.name} query={searchQuery} />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-1 pt-0">
                    <ul className="ml-3 space-y-0.5 border-l border-header-border/40 pl-2">
                      {!isSearching && (
                        <li>
                          <Link
                            to={href}
                            className="block rounded-md px-2 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-foreground/55 hover:text-foreground"
                          >
                            All {child.name}
                          </Link>
                        </li>
                      )}
                      {child
                        .children!.filter((leaf) =>
                          isSearching
                            ? matchedChainSlugs.has([...chain, leaf.slug].join("/"))
                            : true,
                        )
                        .map((leaf) => {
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
                                <Highlight text={leaf.name} query={searchQuery} />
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
              <Highlight text={child.name} query={searchQuery} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

const Highlight = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query);
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-sage/25 px-0.5 text-foreground">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
};

export default CategorySidebar;
