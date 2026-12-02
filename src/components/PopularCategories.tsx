import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { ProductImage } from "@/components/shop/ProductImage";
import { homeCategoryTiles } from "@/config/home-showcase";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useHalloweenSeason } from "@/lib/season/halloween";

/** Homepage "Shop by category": six real catalog photos on the shop's soft photo panel. */
const PopularCategories = () => {
  const xmasSeason = useChristmasSeason();
  const halloweenSeason = useHalloweenSeason();
  const christmas = xmasSeason.active && !halloweenSeason.active;
  const tiles = homeCategoryTiles(christmas);
  const track = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const update = () => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
    setPages(n);
    const max = el.scrollWidth - el.clientWidth;
    setPage(max > 0 ? Math.round((el.scrollLeft / max) * (n - 1)) : 0);
  };
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pages > 1 ? (max * i) / (pages - 1) : 0, behavior: "smooth" });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
        <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
          <h2
            id="popular-categories-heading"
            className="text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px] md:text-[28px]"
          >
            Shop by Category
          </h2>
          <Link
            to="/shop"
            className="group inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            All departments
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </Link>
        </div>

        <ul
          ref={track}
          onScroll={update}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-1 [scrollbar-width:none] md:-mx-6 md:px-6 lg:gap-6 [&::-webkit-scrollbar]:hidden"
        >
          {tiles.map((t) => (
            <li key={t.label} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-120px)/6)]">
              <Link
                to={t.href}
                className="group flex h-full flex-col items-center rounded-2xl border border-border bg-card px-4 pb-6 pt-7 transition-[border-color,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-square w-[78%] overflow-hidden">
                  <ProductImage
                    src={t.image}
                    alt={t.alt}
                    width={400}
                    height={400}
                    sizes="(min-width: 1024px) 160px, (min-width: 640px) 25vw, 36vw"
                    className="absolute inset-0"
                    imgClassName="h-full w-full object-contain mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <p className="mt-5 text-center text-[15px] font-medium text-foreground md:text-[16px]">{t.label}</p>
              </Link>
            </li>
          ))}
        </ul>

        {pages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button type="button" aria-label="Previous categories" onClick={() => go(page - 1)} disabled={page === 0} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-foreground disabled:opacity-30">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} type="button" aria-label={`Show category page ${i + 1}`} aria-current={i === page} onClick={() => go(i)} className="flex h-6 items-center">
                  <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === page ? "w-7 bg-foreground" : "w-1.5 bg-foreground/25"}`} />
                </button>
              ))}
            </div>
            <button type="button" aria-label="Next categories" onClick={() => go(page + 1)} disabled={page === pages - 1} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground/70 transition-colors hover:text-foreground disabled:opacity-30">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default PopularCategories;
