import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  MapPin,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  CATALOG,
  type Category,
  type CatalogMode,
  categoryHref,
  flattenCategories,
  getCategoriesByMode,
} from "@/config/catalog";
import balloonsImg from "@/assets/mega-menu/balloons.png";
import birthdaysImg from "@/assets/mega-menu/birthdays.png";
import costumesImg from "@/assets/mega-menu/costumes.png";
import seasonalImg from "@/assets/mega-menu/seasonal.png";
import partyImg from "@/assets/mega-menu/party-supplies.png";
import themesImg from "@/assets/mega-menu/themes-occasions.png";
import customImg from "@/assets/mega-menu/custom-printing.png";

const HERO_BY_SLUG: Record<string, { image: string; eyebrow: string; title: string }> = {
  balloons: { image: balloonsImg, eyebrow: "Featured", title: "Custom balloon bouquets" },
  birthdays: { image: birthdaysImg, eyebrow: "Bestseller", title: "Themed birthday kits" },
  costumes: { image: costumesImg, eyebrow: "Trending", title: "Halloween & dress-up" },
  seasonal: { image: seasonalImg, eyebrow: "In season", title: "Holiday décor & supplies" },
  "party-supplies": { image: partyImg, eyebrow: "Essentials", title: "Tableware, favors & décor" },
  "themes-occasions": { image: themesImg, eyebrow: "Plan ahead", title: "Showers, sports & more" },
  "custom-printing": { image: customImg, eyebrow: "Made for you", title: "Personalized signs & banners" },
};

type Trigger = "hamburger" | "pill";

export const MobileNav = ({ trigger = "hamburger" }: { trigger?: Trigger }) => {
  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<Category[]>([]);
  const [mode, setMode] = useState<CatalogMode>("type");
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // reset on close
  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => {
        setStack([]);
        setQuery("");
      }, 250);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  // scroll to top on level change
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [stack.length]);

  const trimmed = query.trim().toLowerCase();
  const isSearching = trimmed.length > 0 && stack.length === 0;

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return flattenCategories()
      .filter(({ node }) => node.name.toLowerCase().includes(trimmed))
      .slice(0, 30);
  }, [isSearching, trimmed]);

  const close = () => setOpen(false);
  const navigate = () => close();
  const drillIn = (cat: Category) => setStack((s) => [...s, cat]);
  const back = () => setStack((s) => s.slice(0, -1));

  const current = stack[stack.length - 1];
  const visibleTops = getCategoriesByMode(mode);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger === "pill" ? (
          <button
            type="button"
            aria-label="Browse categories"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-sm transition-colors hover:bg-sage/90"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden />
            Browse
          </button>
        ) : (
          <button
            type="button"
            aria-label="Open menu"
            className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors -ml-1"
          >
            <LayoutGrid className="h-6 w-6" />
          </button>
        )}
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-screen sm:max-w-[440px] bg-background p-0 flex flex-col gap-0 [&>button]:hidden"
      >
        {/* Sticky header */}
        <div className="relative z-10 border-b border-header-border bg-background/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between px-4">
            {stack.length > 0 ? (
              <button
                onClick={back}
                aria-label="Back"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-sage-soft -ml-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : (
              <span className="font-display text-[18px] font-semibold tracking-tight">
                Browse
              </span>
            )}
            <span className="absolute left-1/2 -translate-x-1/2 truncate font-display text-[15px] font-semibold tracking-tight max-w-[55%] text-center">
              {current?.name ?? ""}
            </span>
            <button
              onClick={close}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-sage-soft -mr-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {stack.length === 0 && (
            <div className="px-4 pb-3 space-y-3">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search categories…"
                  className="h-11 w-full rounded-full border border-header-border bg-background pl-10 pr-9 text-[14px] placeholder:text-foreground/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/15"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-foreground/40 hover:bg-sage-soft hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </label>

              {!isSearching && (
                <div
                  role="tablist"
                  className="grid grid-cols-2 gap-1 rounded-full bg-sage-soft/60 p-1"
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
                        className={`rounded-full px-3 py-2 text-[12.5px] font-semibold transition-all ${
                          active
                            ? "bg-card text-foreground shadow-sm"
                            : "text-foreground/60"
                        }`}
                      >
                        {m === "type" ? "By Type" : "By Occasion"}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          {isSearching ? (
            <SearchResults results={searchResults} onPick={navigate} query={trimmed} />
          ) : stack.length === 0 ? (
            <RootLevel tops={visibleTops} onDrillIn={drillIn} onPick={navigate} />
          ) : (
            <CategoryLevel
              chain={stack.map((s) => s.slug)}
              category={current!}
              onDrillIn={drillIn}
              onPick={navigate}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

/* ─── Root level ─── */
const RootLevel = ({
  tops,
  onDrillIn,
  onPick,
}: {
  tops: Category[];
  onDrillIn: (c: Category) => void;
  onPick: () => void;
}) => (
  <div className="pb-[max(1.5rem,env(safe-area-inset-bottom))]">
    <ul className="divide-y divide-header-border/50">
      {tops.map((cat) => {
        const hasChildren = !!cat.children?.length;
        const Row = (
          <div className="flex min-h-16 items-center gap-3 px-4 py-3 text-left transition-colors active:bg-sage-soft/60">
            {cat.emoji && (
              <span aria-hidden className="text-[22px] leading-none">
                {cat.emoji}
              </span>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-[15.5px] font-semibold text-foreground">
                {cat.name}
              </div>
              {cat.hint && (
                <div className="mt-0.5 truncate text-[12px] text-foreground/55">
                  {cat.hint}
                </div>
              )}
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-foreground/30" />
          </div>
        );
        return (
          <li key={cat.slug}>
            {hasChildren ? (
              <button
                type="button"
                onClick={() => onDrillIn(cat)}
                className="block w-full"
              >
                {Row}
              </button>
            ) : (
              <Link to={categoryHref(cat.slug)} onClick={onPick} className="block">
                {Row}
              </Link>
            )}
          </li>
        );
      })}
    </ul>

    {/* Utility footer */}
    <div className="mt-3 border-t border-header-border/60 bg-muted/30 px-2 py-3">
      <div className="grid grid-cols-2 gap-1">
        <UtilityLink href="#" icon={<User className="h-4 w-4" />} label="Account" />
        <UtilityLink href="#" icon={<Heart className="h-4 w-4" />} label="Wishlist" />
        <UtilityLink href="#" icon={<MapPin className="h-4 w-4" />} label="Stores" />
        <UtilityLink href="tel:8133247325" icon={<Phone className="h-4 w-4" />} label="813-324-7325" />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 px-2 pt-2 border-t border-header-border/60 text-[12.5px] text-foreground/65">
        <a href="#" className="py-1.5 hover:text-foreground">About Us</a>
        <a href="#" className="py-1.5 hover:text-foreground">Contact Us</a>
        <a href="#" className="py-1.5 hover:text-foreground">Delivery</a>
        <a href="#" className="py-1.5 hover:text-foreground">Color Chart</a>
      </div>
    </div>
  </div>
);

const UtilityLink = ({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) => (
  <a
    href={href}
    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium text-foreground/80 hover:bg-card hover:text-foreground"
  >
    <span className="text-foreground/60">{icon}</span>
    {label}
  </a>
);

/* ─── Category level (drilled in) ─── */
const CategoryLevel = ({
  chain,
  category,
  onDrillIn,
  onPick,
}: {
  chain: string[];
  category: Category;
  onDrillIn: (c: Category) => void;
  onPick: () => void;
}) => {
  const isTopLevel = chain.length === 1;
  const hero = isTopLevel ? HERO_BY_SLUG[category.slug] : undefined;
  const children = category.children ?? [];

  return (
    <div className="pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {hero && (
        <div className="px-4 pt-4">
          <Link
            to={categoryHref(...chain)}
            onClick={onPick}
            className="group relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-2xl shadow-md ring-1 ring-foreground/5"
          >
            <img
              src={hero.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-foreground/95 via-foreground/55 to-transparent"
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              {hero.eyebrow}
            </span>
            <div className="relative p-4 text-background">
              <p
                className="text-[19px] font-bold leading-[1.15] tracking-tight"
                style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic" }}
              >
                {hero.title}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.12em]">
                Shop all {category.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {/* Shop all link (when there's no hero, e.g. level 2) */}
      {!hero && (
        <Link
          to={categoryHref(...chain)}
          onClick={onPick}
          className="mx-4 mt-4 flex items-center justify-between rounded-xl bg-sage-soft/60 px-4 py-3 text-[13.5px] font-semibold text-foreground hover:bg-sage-soft"
        >
          Shop all {category.name}
          <ArrowRight className="h-4 w-4 text-sage" />
        </Link>
      )}

      <ul className="mt-4 divide-y divide-header-border/50 border-t border-header-border/50">
        {children.map((child) => {
          const childChain = [...chain, child.slug];
          const hasGrand = !!child.children?.length;
          const Row = (
            <div className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-sage-soft/60">
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] font-medium text-foreground">
                  {child.name}
                </div>
                {hasGrand && (
                  <div className="mt-0.5 text-[11.5px] text-foreground/50">
                    {child.children!.length} options
                  </div>
                )}
              </div>
              <ChevronRight className="h-4.5 w-4.5 shrink-0 text-foreground/30" />
            </div>
          );
          return (
            <li key={child.slug}>
              {hasGrand ? (
                <button type="button" onClick={() => onDrillIn(child)} className="block w-full text-left">
                  {Row}
                </button>
              ) : (
                <Link to={categoryHref(...childChain)} onClick={onPick} className="block">
                  {Row}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ─── Search results ─── */
const SearchResults = ({
  results,
  onPick,
  query,
}: {
  results: Array<{ chain: string[]; node: Category }>;
  onPick: () => void;
  query: string;
}) => {
  if (results.length === 0) {
    return (
      <p className="px-6 py-12 text-center text-[13.5px] text-foreground/55">
        No categories match "{query}".
      </p>
    );
  }
  return (
    <ul className="divide-y divide-header-border/50">
      {results.map(({ chain, node }) => {
        const breadcrumb = chain.slice(0, -1).join(" › ");
        return (
          <li key={chain.join("/")}>
            <Link
              to={categoryHref(...chain)}
              onClick={onPick}
              className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-sage-soft/60"
            >
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] font-medium text-foreground">{node.name}</div>
                {breadcrumb && (
                  <div className="mt-0.5 truncate text-[11.5px] text-foreground/50">
                    {breadcrumb}
                  </div>
                )}
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-foreground/30" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default MobileNav;
