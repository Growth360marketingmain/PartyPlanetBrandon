import heroGraduation from "@/assets/hero-graduation.jpg";
import categoryCostumes from "@/assets/category-costumes.jpg";
import categoryBalloons from "@/assets/category-balloons.jpg";

const highlights = [
  { emoji: "🎉", label: "Your Party Starts Here!" },
  { emoji: "🎊", label: "Celebrate Every Moment" },
  { emoji: "🏬", label: "One-Stop Party Shop" },
  { emoji: "🎈", label: "Make It Unforgettable!" },
  { emoji: "🥳", label: "From Birthdays" },
];

type PromoCardProps = {
  eyebrow: string;
  title: string;
  cta: string;
  image: string;
  imageAlt: string;
  gradientClass: string;
};

const PromoCard = ({ eyebrow, title, cta, image, imageAlt, gradientClass }: PromoCardProps) => (
  <a
    href="#"
    className={`group relative flex h-full min-h-[260px] flex-col items-center overflow-hidden rounded-xl ${gradientClass} pt-5 sm:pt-6 ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md`}
  >
    <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.08em] text-foreground/55">{eyebrow}</p>
    <h3 className="mt-1.5 text-base sm:text-lg lg:text-[19px] font-semibold tracking-tight text-foreground text-center px-3">{title}</h3>
    <span className="mt-1 text-[12px] sm:text-[13px] font-medium text-foreground/80 underline underline-offset-[6px] decoration-foreground/40 decoration-[1.5px] group-hover:decoration-foreground">
      {cta}
    </span>
    <div className="mt-2 sm:mt-3 flex w-full flex-1 items-end justify-center overflow-hidden">
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className="max-h-[180px] sm:max-h-[200px] lg:max-h-[220px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.12)] transition-transform duration-500 group-hover:scale-[1.04]"
      />
    </div>
  </a>
);

const Hero = () => {
  return (
    <section className="w-full">
      <div className="px-4 sm:px-5 md:px-8 py-5 sm:py-6 md:py-8">
        {/* Hero row: stack mobile / banner+2 promos tablet / 3-col desktop */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:[grid-template-columns:58fr_21fr_21fr] lg:h-[360px]">
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block h-[200px] sm:h-[240px] overflow-hidden rounded-xl ring-1 ring-black/5 md:col-span-2 md:h-[300px] lg:col-span-1 lg:h-full"
          >
            <img
              src={heroGraduation}
              alt="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-9 py-2.5 sm:py-3 text-sm font-semibold tracking-tight text-black shadow-[0_4px_14px_-4px_rgba(0,0,0,0.25)] transition-all duration-300 group-hover:translate-y-[-1px] group-hover:shadow-[0_8px_22px_-6px_rgba(0,0,0,0.3)]">
                Shop Now
              </span>
            </div>
          </a>

          <PromoCard
            eyebrow="All"
            title="Costumes"
            cta="Shop Now"
            image={categoryCostumes}
            imageAlt="Baby in monster costume"
            gradientClass="bg-gradient-to-b from-[hsl(0_0%_86%)] via-[hsl(0_0%_92%)] to-[hsl(0_0%_97%)]"
          />

          <PromoCard
            eyebrow="Custom"
            title="Balloon Bouquets"
            cta="Buy Now"
            image={categoryBalloons}
            imageAlt="Blue and yellow balloon bouquet"
            gradientClass="bg-gradient-to-b from-[hsl(220_75%_86%)] via-[hsl(220_85%_93%)] to-[hsl(220_90%_98%)]"
          />
        </div>

        {/* Feature strip — 2-col mobile / 3-col tablet / 5-col desktop */}
        <ul className="mt-4 sm:mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 items-center gap-x-3 gap-y-2 rounded-xl bg-white px-4 sm:px-6 py-3 sm:py-0 sm:h-[64px] ring-1 ring-black/5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.08)]">
          {highlights.map((h) => (
            <li
              key={h.label}
              className="flex items-center justify-center gap-2 text-[12px] sm:text-[13px] lg:text-[13.5px] font-medium text-foreground/75 text-center"
            >
              <span aria-hidden className="text-base leading-none shrink-0">{h.emoji}</span>
              <span className="leading-tight">{h.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
