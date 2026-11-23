import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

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

  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
        <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
          <h2
            id="popular-categories-heading"
            className="text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px] md:text-[28px]"
          >
            Shop by category
          </h2>
          <Link
            to="/shop"
            className="group inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            All departments
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6 lg:gap-x-5">
          {tiles.map((t) => (
            <li key={t.label}>
              <Link to={t.href} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
                  <ProductImage
                    src={t.image}
                    alt={t.alt}
                    width={400}
                    height={400}
                    sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw"
                    className="absolute inset-0"
                    imgClassName="h-full w-full object-contain p-5 mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <p className="mt-3 flex items-center justify-between gap-2 text-[15px] font-semibold text-foreground">
                  {t.label}
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default PopularCategories;
