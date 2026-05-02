import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import catBalloons from "@/assets/cat-balloons.png";
import catGraduation from "@/assets/cat-graduation.png";
import catColor from "@/assets/cat-color.png";
import catSeasonal from "@/assets/cat-seasonal.png";

type Category = {
  label: string;
  hint: string;
  icon: string;
  href: string;
  /** Tailwind classes for the soft tinted background gradient + halo color */
  tone: {
    bg: string;
    halo: string;
    accent: string;
  };
};

const categories: Category[] = [
  {
    label: "Balloons",
    hint: "Latex · Foil · Numbered",
    icon: catBalloons,
    href: "/shop?category=balloons",
    tone: {
      bg: "bg-[radial-gradient(120%_90%_at_50%_0%,hsl(358_90%_52%/0.10),transparent_60%),linear-gradient(180deg,hsl(45_38%_99%),hsl(45_38%_96%))]",
      halo: "bg-[radial-gradient(closest-side,hsl(358_90%_52%/0.18),transparent_70%)]",
      accent: "text-logo-red",
    },
  },
  {
    label: "Graduation",
    hint: "Caps · Banners · Bouquets",
    icon: catGraduation,
    href: "/shop?category=decorations",
    tone: {
      bg: "bg-[radial-gradient(120%_90%_at_50%_0%,hsl(215_95%_50%/0.10),transparent_60%),linear-gradient(180deg,hsl(45_38%_99%),hsl(45_38%_96%))]",
      halo: "bg-[radial-gradient(closest-side,hsl(215_95%_50%/0.18),transparent_70%)]",
      accent: "text-logo-blue",
    },
  },
  {
    label: "Shop By Color",
    hint: "Curated palettes",
    icon: catColor,
    href: "/shop",
    tone: {
      bg: "bg-[radial-gradient(120%_90%_at_50%_0%,hsl(285_75%_48%/0.10),transparent_60%),linear-gradient(180deg,hsl(45_38%_99%),hsl(45_38%_96%))]",
      halo: "bg-[radial-gradient(closest-side,hsl(285_75%_48%/0.18),transparent_70%)]",
      accent: "text-logo-purple",
    },
  },
  {
    label: "Seasonal",
    hint: "Holidays · Themes",
    icon: catSeasonal,
    href: "/shop?category=gifts",
    tone: {
      bg: "bg-[radial-gradient(120%_90%_at_50%_0%,hsl(145_55%_45%/0.12),transparent_60%),linear-gradient(180deg,hsl(45_38%_99%),hsl(45_38%_96%))]",
      halo: "bg-[radial-gradient(closest-side,hsl(145_55%_45%/0.20),transparent_70%)]",
      accent: "text-logo-green",
    },
  },
];

const PopularCategories = () => {
  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-10 sm:py-12 md:py-16">
        {/* Editorial header */}
        <div className="mb-6 sm:mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-foreground/55">Shop by category</span>
            <h2
              id="popular-categories-heading"
              className="mt-2 font-display text-[26px] sm:text-[32px] md:text-[40px] font-semibold tracking-tight text-foreground leading-[1.05]"
            >
              Popular Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground/70 hover:text-sage transition-colors group"
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.href}
              aria-label={`Shop ${cat.label}`}
              className={`group relative flex flex-col items-center justify-end overflow-hidden rounded-[20px] ${cat.tone.bg} ring-1 ring-foreground/[0.06] shadow-card transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-card-hover hover:ring-foreground/10 aspect-[4/5] sm:aspect-[1/1] md:aspect-[5/6] p-4 sm:p-5 md:p-6`}
            >
              {/* Premium grain overlay */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.4]"
                style={{
                  backgroundImage: "radial-gradient(hsl(220 15% 20% / 0.045) 1px, transparent 1px)",
                  backgroundSize: "3px 3px",
                  maskImage: "linear-gradient(180deg, black, transparent 70%)",
                }}
              />

              {/* Top-right hover affordance */}
              <span
                aria-hidden
                className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/80 ring-1 ring-foreground/10 backdrop-blur-sm opacity-0 -translate-y-1 transition-all duration-400 group-hover:opacity-100 group-hover:translate-y-0 ${cat.tone.accent}`}
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
              </span>

              {/* Image stage with halo */}
              <div className="relative flex flex-1 w-full items-center justify-center">
                <span aria-hidden className={`absolute inset-0 ${cat.tone.halo} blur-md transition-opacity duration-500 group-hover:opacity-90`} />
                <img
                  src={cat.icon}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  width={160}
                  height={160}
                  className="relative h-[88px] w-[88px] sm:h-[110px] sm:w-[110px] md:h-[128px] md:w-[128px] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.15)] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.06]"
                />
              </div>

              {/* Label block */}
              <div className="relative z-10 mt-3 sm:mt-4 flex w-full flex-col items-center text-center">
                <span className="text-[14px] sm:text-[15px] md:text-[16px] font-semibold text-foreground tracking-tight">
                  {cat.label}
                </span>
                <span className="mt-1 text-[11px] sm:text-[12px] font-medium text-foreground/55 tracking-wide">
                  {cat.hint}
                </span>
                {/* Underline accent that animates in */}
                <span
                  aria-hidden
                  className={`mt-2 h-[2px] w-6 rounded-full bg-current ${cat.tone.accent} opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:w-10`}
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
