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
  Truck,
  User,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  type Category,
  type CatalogMode,
  categoryHref,
} from "@/config/catalog";
import {
  useHydratedCatalog,
  flattenIn,
  topsByModeIn,
} from "@/lib/woo/useWooCategories";
import { subcategoryIcon } from "@/components/nav/icons/subcategoryIcon";
import balloonsImg from "@/assets/mega-menu/v2/balloons.webp";
import birthdaysImg from "@/assets/mega-menu/v2/birthdays.webp";
import costumesImg from "@/assets/mega-menu/v2/costumes.webp";
import seasonalImg from "@/assets/mega-menu/v2/seasonal.webp";
import partyImg from "@/assets/mega-menu/v2/party-supplies.webp";
import themesImg from "@/assets/mega-menu/v2/themes-occasions.webp";
import customImg from "@/assets/mega-menu/v2/custom-printing.webp";

type CatMeta = {
  image: string;
  eyebrow: string;
  title: string;
  /** tailwind gradient pair for accents */
  from: string;
  to: string;
};

const META: Record<string, CatMeta> = {
  balloons: { image: balloonsImg, eyebrow: "Featured", title: "Custom balloon bouquets", from: "from-rose-400/30", to: "to-amber-300/30" },
  birthdays: { image: birthdaysImg, eyebrow: "Bestseller", title: "Themed birthday kits", from: "from-pink-400/30", to: "to-purple-400/30" },
  costumes: { image: costumesImg, eyebrow: "Trending", title: "Halloween & dress-up", from: "from-orange-500/30", to: "to-red-500/30" },
  seasonal: { image: seasonalImg, eyebrow: "In season", title: "Holiday décor & supplies", from: "from-amber-400/30", to: "to-emerald-400/30" },
  "party-supplies": { image: partyImg, eyebrow: "Essentials", title: "Tableware, favors & décor", from: "from-sky-400/30", to: "to-violet-400/30" },
  "themes-occasions": { image: themesImg, eyebrow: "Plan ahead", title: "Showers, sports & more", from: "from-emerald-400/30", to: "to-teal-400/30" },
  "custom-printing": { image: customImg, eyebrow: "Made for you", title: "Personalized signs & banners", from: "from-indigo-400/30", to: "to-fuchsia-400/30" },
};

type Trigger = "hamburger" | "pill" | "tab";

export const MobileNav = ({ trigger = "hamburger" }: { trigger?: Trigger }) => {
  const { catalog } = useHydratedCatalog();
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
    return flattenIn(catalog)
      .filter(({ node }) => node.name.toLowerCase().includes(trimmed))
      .slice(0, 30);
  }, [isSearching, trimmed, catalog]);

  const close = () => setOpen(false);
  const navigate = () => close();
  const drillIn = (cat: Category) => setStack((s) => [...s, cat]);
  const back = () => setStack((s) => s.slice(0, -1));

  const current = stack[stack.length - 1];
  const visibleTops = topsByModeIn(catalog, mode);
  const rootSlug = stack[0]?.slug;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger === "tab" ? (
          <button
            type="button"
            aria-label="Browse categories"
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-foreground/75 transition-colors active:text-party-green"
          >
            <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden />
            <span className="text-[10.5px] font-semibold tracking-tight">Browse</span>
          </button>
        ) : trigger === "pill" ? (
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
        className="w-screen sm:max-w-[440px] md:max-w-[520px] bg-white p-0 flex flex-col gap-0 [&>button]:hidden"
      >
        {/* Sticky header */}
        <div
          className="relative z-10 bg-white"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="flex h-16 items-center justify-between px-5">
            {stack.length > 0 ? (
              <button
                onClick={back}
                aria-label="Back"
                className="-ml-2 flex h-11 items-center gap-1 px-2 text-[13px] font-normal text-foreground/60 hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="truncate max-w-[140px]">
                  {stack.length > 1 ? stack[stack.length - 2].name : "Browse"}
                </span>
              </button>
            ) : (
              <span
                className="text-[22px] italic text-foreground"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Party Planet
              </span>
            )}
            {stack.length > 0 && (
              <span
                className="absolute left-1/2 -translate-x-1/2 truncate text-[16px] italic max-w-[55%] text-center text-foreground"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                {current?.name ?? ""}
              </span>
            )}
            <button
              onClick={close}
              aria-label="Close menu"
              className="-mr-2 flex h-10 w-10 items-center justify-center text-foreground/50 hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {stack.length === 0 && (
            <div className="px-4 pb-3.5 space-y-3">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search categories…"
                  className="h-11 w-full rounded-full border border-header-border/80 bg-muted/50 pl-10 pr-9 text-[14px] text-foreground placeholder:text-foreground/45 transition-colors focus:border-party-green focus:bg-background focus:outline-none focus:ring-2 focus:ring-party-green/15"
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
                  className="grid grid-cols-2 gap-1 rounded-full bg-muted/60 p-1"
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
                            : "text-foreground/55 hover:text-foreground/80"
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
          <div
            key={isSearching ? "search" : stack.map((s) => s.slug).join("/") || "root"}
            className="animate-fade-in"
            style={{ animation: "mn-slide-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
            {isSearching ? (
              <SearchResults results={searchResults} onPick={navigate} query={trimmed} />
            ) : stack.length === 0 ? (
              <RootLevel tops={visibleTops} onDrillIn={drillIn} onPick={navigate} />
            ) : (
              <CategoryLevel
                chain={stack.map((s) => s.slug)}
                category={current!}
                rootSlug={rootSlug ?? current!.slug}
                onDrillIn={drillIn}
                onPick={navigate}
              />
            )}
          </div>
          <style>{`
            @keyframes mn-slide-in {
              from { opacity: 0; transform: translateX(16px); }
              to   { opacity: 1; transform: translateX(0); }
            }
          `}</style>
        </div>

        {/* Sticky footer for delivery callout */}
        {stack.length === 0 && !isSearching && (
          <div className="border-t border-header-border/60 bg-muted/30 px-4 py-2.5">
            <p className="flex items-center gap-2 text-[12px] text-foreground/65">
              <Truck className="h-3.5 w-3.5 text-party-green" aria-hidden />
              Same-day balloon delivery across Tampa Bay
            </p>
          </div>
        )}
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
  <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
    <ul className="grid grid-cols-2 gap-2.5">
      {tops.map((cat) => {
        const hasChildren = !!cat.children?.length;
        const meta = META[cat.slug];
        const Inner = (
          <div
            className={`group relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-foreground/5 shadow-sm transition-all active:scale-[0.98] ${
              meta
                ? ""
                : "bg-gradient-to-br from-sage-soft via-background to-muted"
            }`}
          >
            {meta && (
              <>
                <img src={meta.image} alt="" loading="eager" decoding="async" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-foreground/95 via-foreground/40 to-transparent"
                />
                <div
                  aria-hidden
                  className={`absolute inset-0 bg-gradient-to-br ${meta.from} ${meta.to} mix-blend-overlay opacity-60`}
                />
              </>
            )}
            {!meta && (
              <div aria-hidden className="absolute inset-0 overflow-hidden">
                <span className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-gradient-to-br from-party-green/25 to-sage/10 blur-md" />
                <span className="absolute -left-4 bottom-6 h-16 w-16 rounded-full bg-gradient-to-br from-[hsl(var(--gold))]/30 to-transparent blur-sm" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-14 w-14 rounded-2xl bg-background/70 ring-1 ring-foreground/5 backdrop-blur-sm" />
              </div>
            )}
            {cat.emoji && (
              <span
                aria-hidden
                className={`absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full text-[18px] leading-none shadow-sm backdrop-blur ${
                  meta ? "bg-background/90" : "bg-background/95 ring-1 ring-foreground/5"
                }`}
              >
                {cat.emoji}
              </span>
            )}
            <div className={`absolute inset-x-0 bottom-0 p-3 ${meta ? "text-background" : "text-foreground"}`}>
              <p className="text-[14.5px] font-bold leading-tight tracking-tight">
                {cat.name}
              </p>
              {cat.hint && (
                <p className={`mt-0.5 line-clamp-1 text-[11px] ${meta ? "text-background/80" : "text-foreground/55"}`}>
                  {cat.hint}
                </p>
              )}
            </div>
          </div>
        );
        return (
          <li key={cat.slug}>
            {hasChildren ? (
              <button type="button" onClick={() => onDrillIn(cat)} className="block w-full text-left">
                {Inner}
              </button>
            ) : (
              <Link to={categoryHref(cat.slug)} onClick={onPick} className="block">
                {Inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>

    {/* Utility footer */}
    <div className="mt-5 rounded-2xl border border-header-border/60 bg-muted/30 p-2">
      <div className="grid grid-cols-2 gap-1">
        <UtilityLink href="#" icon={<User className="h-4 w-4" />} label="Account" />
        <UtilityLink href="#" icon={<Heart className="h-4 w-4" />} label="Wishlist" />
        <UtilityLink href="#" icon={<MapPin className="h-4 w-4" />} label="Stores" />
        <UtilityLink href="tel:8133247325" icon={<Phone className="h-4 w-4" />} label="813-324-7325" />
      </div>
      <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 border-t border-header-border/60 px-2 pt-2 text-[12.5px] text-foreground/65">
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
    <span className="text-party-green">{icon}</span>
    {label}
  </a>
);

/* ─── Category level (drilled in) ─── */
const CategoryLevel = ({
  chain,
  category,
  rootSlug,
  onDrillIn,
  onPick,
}: {
  chain: string[];
  category: Category;
  rootSlug: string;
  onDrillIn: (c: Category) => void;
  onPick: () => void;
}) => {
  const isTopLevel = chain.length === 1;
  const meta = isTopLevel ? META[category.slug] : undefined;
  const children = category.children ?? [];

  return (
    <div className="pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {meta && (
        <div className="px-4 pt-4">
          <Link
            to={categoryHref(...chain)}
            onClick={onPick}
            className="group relative flex aspect-[16/9] flex-col justify-end overflow-hidden rounded-2xl shadow-md ring-1 ring-foreground/5"
          >
            <img
              src={meta.image}
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-foreground/95 via-foreground/45 to-transparent"
            />
            <div
              aria-hidden
              className={`absolute inset-0 bg-gradient-to-br ${meta.from} ${meta.to} mix-blend-overlay opacity-60`}
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-party-green" />
              {meta.eyebrow}
            </span>
            <div className="relative p-4 text-background">
              <p
                className="text-[19px] font-bold leading-[1.15] tracking-tight"
                style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic" }}
              >
                {meta.title}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.12em]">
                Shop all {category.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {!meta && (
        <Link
          to={categoryHref(...chain)}
          onClick={onPick}
          className="mx-4 mt-4 flex items-center justify-between rounded-xl bg-party-green/10 px-4 py-3 text-[13.5px] font-semibold text-foreground hover:bg-party-green/15"
        >
          Shop all {category.name}
          <ArrowRight className="h-4 w-4 text-party-green" />
        </Link>
      )}

      <ul className="mt-4 divide-y divide-header-border/50 border-t border-header-border/50">
        {children.map((child) => {
          const childChain = [...chain, child.slug];
          const hasGrand = !!child.children?.length;
          const Icon = subcategoryIcon(rootSlug, child.slug);
          const Row = (
            <div className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors active:bg-party-green/5 hover:bg-muted/40">
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-party-green/10 text-party-green ring-1 ring-party-green/15"
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] font-semibold text-foreground">
                  {child.name}
                </div>
                {hasGrand && (
                  <div className="mt-0.5 text-[11.5px] text-foreground/50">
                    {child.children!.length} options
                  </div>
                )}
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-foreground/30" />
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
              className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-party-green/5"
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
