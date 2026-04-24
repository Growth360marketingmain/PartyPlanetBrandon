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
    className={`group relative flex h-[300px] sm:h-[340px] lg:h-full flex-col overflow-hidden rounded-[10px] ${gradientClass} transition-transform duration-300 hover:-translate-y-1`}
  >
    {/* Top header band — fixed height for consistency across cards */}
    <div className="flex h-[92px] shrink-0 flex-col items-center justify-center px-3 text-center">
      <p className="text-[11px] font-medium uppercase tracking-wide text-foreground/70">{eyebrow}</p>
      <h3 className="mt-0.5 text-base sm:text-lg font-bold text-foreground leading-tight">{title}</h3>
      <span className="mt-1 text-sm font-medium text-foreground underline underline-offset-[5px] decoration-1">
        {cta}
      </span>
    </div>
    {/* Image area — fills remaining card width and height, no overlap */}
    <div className="relative w-full flex-1 overflow-hidden">
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  </a>
);

const Hero = () => {
  return (
    <section className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-10">
        {/* Hero row: 58 / 21 / 21 split on desktop */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 md:grid-cols-2 lg:[grid-template-columns:58fr_21fr_21fr] lg:h-[380px]">
          {/* Left featured banner */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block h-[220px] sm:h-[300px] overflow-hidden rounded-[10px] md:col-span-2 md:h-[340px] lg:col-span-1 lg:h-full"
          >
            <img
              src={heroGraduation}
              alt="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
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
            gradientClass="bg-gradient-to-b from-[hsl(0_0%_88%)] to-[hsl(0_0%_96%)]"
          />

          <PromoCard
            eyebrow="Custom"
            title="Balloon Bouquets"
            cta="Buy Now"
            image={categoryBalloons}
            imageAlt="Blue and yellow balloon bouquet"
            gradientClass="bg-gradient-to-b from-[hsl(220_80%_88%)] to-[hsl(220_90%_96%)]"
          />
        </div>

        {/* Feature strip: horizontal on desktop, wraps on tablet, scroll-snap on mobile */}
        <ul className="mt-4 md:mt-5 flex items-center gap-4 sm:gap-6 overflow-x-auto rounded-[10px] bg-white px-4 sm:px-6 py-3 sm:h-16 shadow-sm md:flex-wrap md:justify-around md:overflow-visible [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {highlights.map((h) => (
            <li
              key={h.label}
              className="flex shrink-0 items-center gap-2 text-sm font-medium text-foreground/80"
            >
              <span aria-hidden className="text-lg leading-none">{h.emoji}</span>
              <span className="whitespace-nowrap">{h.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
