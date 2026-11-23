import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Truck,
  X,
} from "lucide-react";
import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import BrandLogo from "@/components/brand/BrandLogo";

import { type Category, categoryHref } from "@/config/catalog";
import { flattenIn, useHydratedCatalog } from "@/lib/woo/useWooCategories";
import { useNavMenu } from "@/lib/nav/useNavMenu";
import { NAV_SERVICE_LINKS, type NavDepartment } from "@/config/nav-menu";
import { colorSwatchBackground, isLightSwatch } from "@/components/nav/icons/colorSwatch";

type Trigger = "hamburger" | "pill" | "tab";

type MobileNavProps = {
  trigger?: Trigger;
};

/**
 * Phone menu: search, the same six departments as the desktop mega menu
 * (shared config via useNavMenu), and a department screen whose groups are
 * accordions. Quick links and the footer keep delivery and help one tap away.
 */
export const MobileNav = ({ trigger = "hamburger" }: MobileNavProps) => {
  const { catalog } = useHydratedCatalog();
  const departments = useNavMenu();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [deptId, setDeptId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const rootScroll = useRef(0);

  const dept = departments.find((d) => d.id === deptId) ?? null;
  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0 && !dept;
  const levelKey = isSearching ? "search" : dept?.id ?? "root";

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return flattenIn(catalog)
      .filter(({ node }) => node.name.toLowerCase().includes(trimmedQuery))
      .slice(0, 24);
  }, [catalog, isSearching, trimmedQuery]);

  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => {
      setDeptId(null);
      setQuery("");
      rootScroll.current = 0;
    }, 250);
    return () => window.clearTimeout(t);
  }, [open]);

  // Department screens start at the top; going back restores the list position.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    window.requestAnimationFrame(() => {
      el.scrollTo({ top: levelKey === "root" ? rootScroll.current : 0, behavior: "instant" as ScrollBehavior });
    });
  }, [levelKey]);

  const closeMenu = () => setOpen(false);
  const openDept = (id: string) => {
    rootScroll.current = scrollRef.current?.scrollTop ?? 0;
    setQuery("");
    setDeptId(id);
  };
  const submitSearch = () => {
    const q = query.trim();
    if (!q) return;
    closeMenu();
    navigate(`/shop?q=${encodeURIComponent(q)}`);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <MobileNavTrigger trigger={trigger} />
      </SheetTrigger>

      <SheetContent
        side="left"
        aria-modal="true"
        className="flex w-screen flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-[420px] [&>button]:hidden"
      >
        <VisuallyHidden>
          <SheetTitle>Browse Party Planet</SheetTitle>
          <SheetDescription>Search products and browse departments.</SheetDescription>
        </VisuallyHidden>

        <div className="border-b border-border bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="relative flex h-16 items-center justify-between gap-2 px-4">
            {dept ? (
              <button
                type="button"
                onClick={() => setDeptId(null)}
                className="-ml-2 inline-flex h-11 items-center gap-1 rounded-md px-2 text-[15px] font-medium text-foreground/80 active:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                All departments
              </button>
            ) : (
              <Link
                to="/"
                onClick={closeMenu}
                aria-label="Party Planet home"
                className="flex h-12 min-w-0 items-center overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_img]:max-h-12 [&_img]:w-auto"
              >
                <BrandLogo size="sm" asLink={false} />
              </Link>
            )}
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-foreground/70 active:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          {!dept && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch();
              }}
              className="relative px-4 pb-4"
              role="search"
            >
              <Search aria-hidden className="pointer-events-none absolute left-8 top-[22px] h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search balloons, costumes, themes…"
                aria-label="Search the store"
                className="field-base h-11 w-full rounded-lg pl-11 pr-11 text-[15px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-6 top-[22px] grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-foreground/60 active:bg-secondary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </form>
          )}
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <div key={levelKey} className="motion-safe:animate-[mn-slide-in_200ms_cubic-bezier(0.22,1,0.36,1)_both]">
            {isSearching ? (
              <SearchResults results={searchResults} rawQuery={query} onPick={closeMenu} onClearSearch={() => setQuery("")} />
            ) : dept ? (
              <DepartmentLevel dept={dept} onPick={closeMenu} />
            ) : (
              <RootLevel departments={departments} onOpen={openDept} onPick={closeMenu} />
            )}
          </div>
          <style>{`
            @keyframes mn-slide-in {
              from { opacity: 0; transform: translateX(8px); }
              to { opacity: 1; transform: translateX(0); }
            }
          `}</style>
        </div>

        <MobileNavFooter onPick={closeMenu} />
      </SheetContent>
    </Sheet>
  );
};

const MobileNavTrigger = forwardRef<
  HTMLButtonElement,
  { trigger: Trigger } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ trigger, ...props }, ref) => {
  if (trigger === "tab") {
    return (
      <button
        ref={ref}
        type="button"
        aria-label="More — browse categories"
        {...props}
        className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-foreground/65 transition-colors active:text-foreground focus-visible:outline-none"
      >
        <LayoutGrid className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        <span className="text-[10px] font-semibold tracking-tight">More</span>
      </button>
    );
  }

  if (trigger === "pill") {
    return (
      <button
        ref={ref}
        type="button"
        aria-label="Browse categories"
        {...props}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-background transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        Browse
      </button>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Open menu"
      {...props}
      className="-ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 lg:hidden"
    >
      <Menu className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
    </button>
  );
});
MobileNavTrigger.displayName = "MobileNavTrigger";

const rowCls =
  "flex min-h-[56px] w-full items-center justify-between gap-3 px-5 text-left text-[16px] text-foreground transition-colors active:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

function RootLevel({
  departments,
  onOpen,
  onPick,
}: {
  departments: NavDepartment[];
  onOpen: (id: string) => void;
  onPick: () => void;
}) {
  return (
    <nav aria-label="Departments" className="pb-6">
      <ul className="divide-y divide-border border-b border-border">
        {departments.map((d) => (
          <li key={d.id}>
            <button type="button" onClick={() => onOpen(d.id)} className={`${rowCls} font-medium`}>
              <span>{d.label}</span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <p className="px-5 pb-2 pt-7 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        Helpful links
      </p>
      <ul>
        {NAV_SERVICE_LINKS.map((q) => (
          <li key={q.href}>
            <Link to={q.href} onClick={onPick} className="flex min-h-[48px] items-center px-5 text-[15px] text-foreground/85 active:bg-secondary">
              {q.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DepartmentLevel({ dept, onPick }: { dept: NavDepartment; onPick: () => void }) {
  const groups = dept.columns.flat();
  const [openGroup, setOpenGroup] = useState<string | null>(groups[0]?.heading ?? null);

  return (
    <nav aria-label={dept.label} className="pb-8">
      <h2 className="px-5 pb-1 pt-5 font-display text-[24px] font-semibold tracking-tight text-foreground">
        {dept.label}
      </h2>
      <ul className="border-b border-border">
        {[dept.viewAll, ...dept.alsoViewAll].map((link) => (
          <li key={link.href}>
            <Link to={link.href} onClick={onPick} className={`${rowCls} font-semibold`}>
              <span>{link.label}</span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {dept.swatches && (
        <div className="px-5 pt-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{dept.swatches.heading}</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4">
            {dept.swatches.colors.map((c) => (
              <li key={c.slug}>
                <Link to={c.href} onClick={onPick} className="flex min-h-[48px] items-center gap-3 text-[15px] text-foreground active:opacity-70">
                  <span
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 rounded-full"
                    style={{
                      background: colorSwatchBackground(c.slug) ?? undefined,
                      boxShadow: `inset 0 0 0 1px hsl(var(--foreground) / ${isLightSwatch(c.slug) ? 0.2 : 0.08})`,
                    }}
                  />
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="divide-y divide-border border-b border-border">
        {groups.map((group) => {
          const expanded = openGroup === group.heading;
          const panelId = `mn-${dept.id}-${group.heading.replace(/\W+/g, "-").toLowerCase()}`;
          return (
            <li key={group.heading}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpenGroup(expanded ? null : group.heading)}
                className={`${rowCls} font-medium`}
              >
                <span>{group.heading}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {expanded && (
                <ul id={panelId} className="pb-3">
                  {[...group.links, ...(group.more ? [group.more] : [])].map((link, i) => (
                    <li key={link.href + link.label}>
                      <Link
                        to={link.href}
                        onClick={onPick}
                        className={`flex min-h-[46px] items-center px-8 text-[15px] active:bg-secondary ${
                          group.more && i === group.links.length ? "font-semibold text-foreground" : "text-foreground/85"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SearchResults({
  results,
  rawQuery,
  onPick,
  onClearSearch,
}: {
  results: Array<{ chain: string[]; node: Category }>;
  rawQuery: string;
  onPick: () => void;
  onClearSearch: () => void;
}) {
  if (results.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#F4F4F2] text-foreground/45">
          <Search className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 text-[14px] font-semibold text-foreground">
          No matches
        </p>
        <p className="mx-auto mt-1 max-w-[260px] text-[13px] leading-5 text-foreground/70">
          We couldn't find a category for "{rawQuery}".
        </p>
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-foreground/15 bg-white px-4 py-2 text-[13px] font-medium text-foreground active:bg-foreground/[0.04]"
        >
          Clear search
        </button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-foreground/[0.06] border-b border-foreground/[0.06]">
      {results.map(({ chain, node }) => {
        const breadcrumb = chain.slice(0, -1).join(" › ");
        return (
          <li key={chain.join("/")}>
            <Link
              to={categoryHref(...chain)}
              onClick={onPick}
              className="flex min-h-14 items-center gap-3 px-5 py-3 transition-colors active:bg-foreground/[0.04]"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-medium text-foreground">
                  {node.name}
                </div>
                {breadcrumb && (
                  <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                    {breadcrumb}
                  </div>
                )}
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-foreground/30"
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function MobileNavFooter({ onPick }: { onPick: () => void }) {
  const tile =
    "flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-[12px] font-medium text-foreground/80 active:bg-secondary";
  return (
    <div className="border-t border-border bg-background" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="grid grid-cols-3 gap-1 p-2">
        <Link to="/balloon-delivery-tampa" onClick={onPick} className={tile}>
          <Truck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          Delivery
        </Link>
        <Link to="/contact" onClick={onPick} className={tile}>
          <MessageCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          Help
        </Link>
        <a href="tel:8133247325" className={tile}>
          <Phone className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          Call us
        </a>
      </div>
    </div>
  );
}

export default MobileNav;
