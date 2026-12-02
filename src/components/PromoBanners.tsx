import { Link } from "react-router-dom";

import { ProductImage } from "@/components/shop/ProductImage";
import { homeFeatures } from "@/config/home-showcase";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useHalloweenSeason } from "@/lib/season/halloween";

/** Three tinted feature cards: real catalog photo on top, centered title and a pill button. */
const PromoBanners = () => {
  const xmasSeason = useChristmasSeason();
  const halloweenSeason = useHalloweenSeason();
  const christmas = xmasSeason.active && !halloweenSeason.active;
  const features = homeFeatures(christmas);

  return (
    <section aria-label="Featured services" className="w-full bg-background">
      <div className="mx-auto grid w-full max-w-[1400px] gap-4 px-4 py-6 sm:grid-cols-2 md:gap-6 md:px-6 md:py-10 lg:grid-cols-3">
        {features.map((f, i) => (
          <Link
            key={f.title}
            to={f.href}
            style={{ backgroundColor: `hsl(var(--promo-tint-${(i % 3) + 1}))` }}
            className="group flex flex-col items-center overflow-hidden rounded-2xl px-6 pb-10 pt-8 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <div className="relative aspect-square w-[78%] max-w-[340px]">
              <ProductImage
                src={f.image}
                alt={f.alt}
                width={480}
                height={480}
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 40vw, 75vw"
                className="absolute inset-0"
                imgClassName="h-full w-full object-contain mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
            <p className="mt-6 text-[14px] text-foreground/75">{f.eyebrow}</p>
            <h3 className="mt-1.5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-foreground lg:text-[30px]">{f.title}</h3>
            <span className="mt-5 inline-flex h-12 items-center rounded-full bg-foreground px-8 text-[15px] font-semibold text-background transition-transform duration-200 group-hover:-translate-y-0.5">
              {f.cta}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PromoBanners;
