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
      <div className="flex items-center justify-between pb-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">Browse</span>
          <span className="font-display text-[20px] font-medium leading-none tracking-tight text-foreground">
            Categories
          </span>
        </div>
        <Link
          to="/shop"
          className="group inline-flex items-center gap-1 rounded-full border border-header-border/70 bg-card px-3 py-1.5 text-[11px] font-semibold text-foreground/70 transition-all hover:border-sage hover:bg-sage-soft/40 hover:text-sage"
        >
          View all
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      {/* Mode tabs — segmented control */}
      <div
        role="tablist"
        aria-label="Browse mode"
        className="relative mb-4 grid grid-cols-2 rounded-full border border-header-border/60 bg-gradient-to-b from-sage-soft/30 to-sage-soft/60 p-1 shadow-inner"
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
              className={`relative z-10 rounded-full px-3 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                active
                  ? "bg-card text-foreground shadow-[0_2px_4px_rgba(20,20,30,0.08),0_8px_20px_-8px_rgba(20,20,30,0.18)] ring-1 ring-header-border/50"
                  : "text-foreground/55 hover:text-foreground"
              }`}
            >
              {m === "type" ? "By Type" : "By Occasion"}
            </button>
          );
        })}
      </div>

      {/* Category search */}
      <label className="relative mb-4 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories…"
          className="h-10 w-full rounded-full border border-header-border bg-background pl-9 pr-9 text-[13px] placeholder:text-foreground/40 transition-all focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-sage-soft hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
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
          {visibleTops.map((top) => {
            const isOpen = openTop === top.slug;
            return (
            <AccordionItem
              key={top.slug}
              value={top.slug}
              className="border-b border-header-border/30 last:border-b-0"
            >
              <AccordionTrigger className="group min-h-[48px] rounded-xl px-2 py-2.5 text-[14px] font-medium text-foreground/85 transition-all hover:bg-sage-soft/50 hover:no-underline hover:px-2.5 data-[state=open]:text-foreground data-[state=open]:bg-gradient-to-r data-[state=open]:from-sage-soft/60 data-[state=open]:to-sage-soft/20">
                <span className="flex items-center gap-2.5">
                  {top.emoji && (
                    <span
                      aria-hidden
                      className={`grid h-8 w-8 flex-none place-items-center rounded-lg text-[16px] transition-all duration-200 ${
                        isOpen
                          ? "bg-card shadow-sm ring-1 ring-header-border/60"
                          : "bg-sage-soft/50 group-hover:bg-card group-hover:shadow-sm"
                      }`}
                    >
                      {top.emoji}
                    </span>
                  )}
                  <span className="font-display text-[14.5px] tracking-tight">{top.name}</span>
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
          );
          })}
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
          className="block rounded-md px-2.5 py-2 text-[13px] text-foreground/70 transition-colors hover:bg-sage-soft/60 hover:text-foreground"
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
    <ul className="ml-3 space-y-0.5 border-l border-header-border/40 pl-2.5">
      {!isSearching && (
        <li>
          <Link
            to={categoryHref(...parentChain)}
            className="block rounded-md px-2.5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-foreground/50 transition-colors hover:bg-sage-soft/40 hover:text-foreground"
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
                  <AccordionTrigger className="min-h-[36px] rounded-md px-2.5 py-2 text-[13.5px] font-normal text-foreground/80 transition-colors hover:bg-sage-soft/60 hover:no-underline">
                    <span className="text-left">
                      <Highlight text={child.name} query={searchQuery} />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-1 pt-0">
                    <ul className="ml-3 space-y-0.5 border-l border-header-border/30 pl-2.5">
                      {!isSearching && (
                        <li>
                          <Link
                            to={href}
                            className="block rounded-md px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/45 transition-colors hover:bg-sage-soft/40 hover:text-foreground"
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
                                className={`relative block rounded-md px-2.5 py-1.5 text-[13px] transition-all ${
                                  leafActive
                                    ? "bg-sage-soft font-semibold text-foreground shadow-sm"
                                    : "text-foreground/70 hover:bg-sage-soft/50 hover:text-foreground hover:translate-x-0.5"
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
              className={`relative block rounded-md px-2.5 py-2 text-[13.5px] transition-all ${
                active
                  ? "bg-sage-soft font-semibold text-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-sage-soft/60 hover:text-foreground hover:translate-x-0.5"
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
