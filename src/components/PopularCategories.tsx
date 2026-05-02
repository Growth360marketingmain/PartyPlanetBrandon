import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import imgBalloons from "@/assets/category/balloons.jpg";
import imgGraduation from "@/assets/category/graduation.jpg";
import imgColor from "@/assets/category/color.jpg";
import imgSeasonal from "@/assets/category/seasonal.jpg";

type Category = {
  number: string;
  label: string;
  hint: string;
  count: string;
  image: string;
  href: string;
};

const categories: Category[] = [
  {
    number: "01",
    label: "Balloons",
    hint: "Latex, foil & numbered",
    count: "240+ items",
    image: imgBalloons,
    href: "/shop?category=balloons",
  },
  {
    number: "02",
    label: "Graduation",
    hint: "Caps, banners & bouquets",
    count: "Class of 2026",
    image: imgGraduation,
    href: "/shop?category=graduation",
  },
  {
    number: "03",
    label: "Shop by Color",
    hint: "Curated palettes",
    count: "12 colorways",
    image: imgColor,
    href: "/shop?filter=color",
  },
  {
    number: "04",
    label: "Seasonal",
    hint: "Holidays & themes",
    count: "Year-round",
    image: imgSeasonal,
    href: "/shop?category=seasonal",
  },
];

const cardClass =
  "group relative block h-full overflow-hidden rounded-[24px] ring-1 ring-black/10 outline outline-1 -outline-offset-[1px] outline-white/40 shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_18px_40px_-18px_rgba(15,23,42,0.35),0_4px_12px_-4px_rgba(15,23,42,0.18)] transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_28px_60px_-20px_rgba(15,23,42,0.45),0_8px_18px_-6px_rgba(15,23,42,0.22)] hover:ring-black/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const PopularCategories = () => {
  return (
    <section
      aria-labelledby="popular-categories-heading"
      className="w-full bg-background"
    >
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-12 sm:py-16 md:py-20">
        {/* Editorial header */}
        <div className="mb-8 sm:mb-10 md:mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-foreground/30" aria-hidden />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                Shop by category
              </span>
            </div>
            <h2
              id="popular-categories-heading"
              className="mt-4 font-display text-[32px] sm:text-[40px] md:text-[52px] font-medium tracking-[-0.02em] text-foreground leading-[1.02]"
            >
              Find your next celebration.
            </h2>
            <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-foreground/65 max-w-md">
              Hand-picked collections from our Tampa studio — from custom
              balloon arches to last-minute graduation gifts.
            </p>
          </div>
          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 self-start md:self-end rounded-full border border-foreground/15 bg-background px-5 py-2.5 text-[13px] font-semibold text-foreground transition-all duration-300 hover:border-foreground/30 hover:bg-foreground hover:text-background"
          >
            Browse all categories
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
          </Link>
        </div>

        {/* Card grid — same proportions across all breakpoints */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-4">
          {categories.map((cat, i) => (
            <Link
              key={cat.label}
              to={cat.href}
              aria-label={`Shop ${cat.label} — ${cat.hint}`}
              className={`${cardClass} aspect-[3/4] animate-fade-in`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* Image */}
              <img
                src={cat.image}
                alt=""
                aria-hidden
                loading="lazy"
                width={1024}
                height={1280}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out will-change-transform group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />

              {/* Bottom gradient veil */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/85 via-black/40 to-transparent"
              />

              {/* Top-right number chip */}
              <span
                aria-hidden
                className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 inline-flex items-center rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-foreground/80 ring-1 ring-black/5 backdrop-blur-sm"
              >
                {cat.number}
              </span>

              {/* Top-right hover affordance */}
              <span
                aria-hidden
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.15)] opacity-0 -translate-y-1 transition-all duration-400 group-hover:opacity-100 group-hover:translate-y-0"
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
              </span>

              {/* Bottom content */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 md:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
                  {cat.count}
                </p>
                <h3 className="mt-2 font-display text-[20px] sm:text-[24px] md:text-[28px] font-medium leading-[1.05] tracking-[-0.01em] text-white">
                  {cat.label}
                </h3>
                <p className="mt-1.5 text-[12px] sm:text-[13px] text-white/75 leading-snug">
                  {cat.hint}
                </p>
                {/* Animated underline */}
                <span
                  aria-hidden
                  className="mt-3 block h-[2px] w-8 rounded-full bg-white/80 transition-all duration-500 group-hover:w-14"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularCategories;
