import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { ShopProductCard, ShopProductCardSkeleton } from "@/components/shop/ShopProductCard";
import promo from "@/assets/category-circles/newyears_real.webp.asset.json";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "balloons", label: "New Year's Balloons", category: "balloons", search: "new year", href: "/shop/seasonal/new-years" },
  { id: "party", label: "Party Supplies", category: "party-supplies", search: "new year", href: "/shop/seasonal/new-years" },
  { id: "decor", label: "Midnight Decor", category: "party-supplies", search: "gold", href: "/shop/seasonal/new-years" },
] as const;

/** Featured New Year row: promo tile + horizontally scrolling product cards with tabs, progress bar and arrows. */
const NewYearFeatured = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("balloons");
  const t = TABS.find((x) => x.id === tab)!;
  const { rows, loading } = useDbProducts({ category: t.category, includeChildren: true, search: t.search, sort: "best_sellers", perPage: 24 });
  const items = useMemo(() => {
    const seen = new Set<string>();
    return rows
      .filter((r) => !/christmas|santa|grinch/i.test(r.name) && r.main_image_url && !seen.has(r.slug) && seen.add(r.slug))
      .slice(0, 12)
      .map((r) => dbRowToProduct(r));
  }, [rows]);

  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState({ w: 0.3, x: 0 });
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const w = Math.min(1, el.clientWidth / el.scrollWidth);
    setProgress({ w, x: max > 0 ? (el.scrollLeft / max) * (1 - w) : 0 });
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
  };
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [items]);
  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="new-year-featured-title" className="container mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="new-year-featured-title" className="text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[34px]">New Year's Favorites</h2>
          <p className="mt-2 text-[15px] text-muted-foreground">Balloons, party essentials and sparkling decor for your countdown to 2027.</p>
        </div>
        <div role="tablist" aria-label="New Year's collections" className="-mx-1 flex gap-5 overflow-x-auto px-1">
          {TABS.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={cn(
                "whitespace-nowrap border-b-2 pb-1 text-[15px] font-medium transition-colors duration-200",
                tab === x.id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={track}
        onScroll={update}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 lg:gap-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <Link
          to={t.href}
          className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-xl bg-primary text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-[260px] lg:w-[280px]"
        >
          <div className="px-6 pt-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">Countdown shop</p>
            <p className="mt-2 text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]">Your midnight party starts here</p>
          </div>
          <div className="flex flex-1 items-center justify-center px-3 py-4">
            <img src={promo.url} alt="" loading="lazy" width={480} height={480} className="aspect-square w-full max-w-[280px] scale-[1.2] object-contain" />
          </div>
          <div className="px-6 pb-6">
            <span className="flex h-11 w-full items-center justify-center rounded-full bg-background text-[15px] font-semibold text-foreground transition-colors duration-200 group-hover:bg-secondary">
              Shop New Year's
            </span>
          </div>
        </Link>

        {loading && items.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-[78%] shrink-0 sm:w-[260px] lg:w-[280px]"><ShopProductCardSkeleton /></div>
            ))
          : items.map((p) => (
              <div key={p.slug} className="w-[78%] shrink-0 snap-start sm:w-[260px] lg:w-[280px]">
                <ShopProductCard product={p} />
              </div>
            ))}
      </div>

      <div className="mt-6 flex items-center gap-6">
        <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-border">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-foreground transition-transform duration-300 ease-out"
            style={{ width: `${progress.w * 100}%`, transform: `translateX(${(progress.x / progress.w) * 100}%)` }}
          />
        </div>
        <div className="flex gap-3">
          {[{ d: -1 as const, I: ChevronLeft, l: "Previous products", off: edge.start }, { d: 1 as const, I: ChevronRight, l: "Next products", off: edge.end }].map(({ d, I, l, off }) => (
            <button key={l} type="button" aria-label={l} disabled={off} onClick={() => nudge(d)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all duration-200 hover:border-foreground disabled:opacity-35">
              <I className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewYearFeatured;
