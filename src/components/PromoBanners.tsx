import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { ProductImage } from "@/components/shop/ProductImage";
import { homeFeatures } from "@/config/home-showcase";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useHalloweenSeason } from "@/lib/season/halloween";

/** Two calm feature cards: copy + one real catalog photo each, with a labeled button. */
const PromoBanners = () => {
  const xmasSeason = useChristmasSeason();
  const halloweenSeason = useHalloweenSeason();
  const christmas = xmasSeason.active && !halloweenSeason.active;
  const features = homeFeatures(christmas);

  return (
    <section aria-label="Featured services" className="w-full bg-background">
      <div className="mx-auto grid w-full max-w-[1400px] gap-4 px-4 py-6 md:grid-cols-2 md:gap-5 md:px-6 md:py-8">
        {features.map((f) => (
          <article
            key={f.title}
            className="grid grid-cols-1 items-center gap-5 overflow-hidden rounded-2xl bg-secondary p-6 sm:grid-cols-[1fr_44%] sm:p-8 lg:min-h-[320px] lg:p-10"
          >
            <div className="order-2 min-w-0 sm:order-1">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{f.eyebrow}</p>
              <h3 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-foreground sm:text-[26px] lg:text-[28px]">
                {f.title}
              </h3>
              <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-muted-foreground">{f.body}</p>
              <Link
                to={f.href}
                className="btn-base btn-primary mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-[10px] px-5 text-[15px] font-semibold sm:inline-flex sm:h-11 sm:w-auto sm:text-[14.5px]"
              >
                {f.cta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="relative order-1 mx-auto aspect-square w-[60%] sm:order-2 sm:w-full sm:aspect-[4/5]">
              <ProductImage
                src={f.image}
                alt={f.alt}
                width={480}
                height={480}
                sizes="(min-width: 768px) 260px, 40vw"
                className="absolute inset-0"
                imgClassName="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default PromoBanners;
