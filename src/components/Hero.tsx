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
    className={`group relative flex h-full flex-col items-center overflow-hidden rounded-[10px] ${gradientClass} pt-5 transition-transform duration-300 hover:-translate-y-1`}
  >
    <p className="text-[11px] font-medium tracking-wide text-foreground/70">{eyebrow}</p>
    <h3 className="mt-1 text-lg font-bold text-foreground">{title}</h3>
    <span className="mt-1 text-sm font-medium text-foreground underline underline-offset-[5px] decoration-1">
      {cta}
    </span>
    <div className="mt-2 flex w-full flex-1 items-end justify-center overflow-hidden">
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className="max-h-[230px] w-auto object-contain transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  </a>
);

const Hero = () => {
  return (
    <section className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-8 md:py-10">
        {/* Hero row: 58 / 21 / 21 split on desktop */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:[grid-template-columns:58fr_21fr_21fr] lg:h-[380px]">
          {/* Left featured banner */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block h-[280px] overflow-hidden rounded-[10px] md:col-span-2 md:h-[340px] lg:col-span-1 lg:h-full"
          >
            <img
              src={heroGraduation}
              alt="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 flex items-end p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-8 py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>

          {/* Middle promo */}
          <PromoCard
            eyebrow="All"
            title="Costumes"
            cta="Shop Now"
            image={categoryCostumes}
            imageAlt="Baby in monster costume"
            gradientClass="bg-gradient-to-b from-[hsl(0_0%_88%)] to-[hsl(0_0%_96%)]"
          />

          {/* Right promo */}
          <PromoCard
            eyebrow="Custom"
            title="Balloon Bouquets"
            cta="Buy Now"
            image={categoryBalloons}
            imageAlt="Blue and yellow balloon bouquet"
            gradientClass="bg-gradient-to-b from-[hsl(220_80%_88%)] to-[hsl(220_90%_96%)]"
          />
        </div>

        {/* Feature strip */}
        <ul className="mt-5 flex h-16 items-center justify-around gap-4 overflow-x-auto rounded-[10px] bg-white px-6 shadow-sm">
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
