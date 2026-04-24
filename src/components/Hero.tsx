import { ArrowRight } from "lucide-react";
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
  imageBgClass: string;
  imageFit?: "cover" | "contain";
};

const PromoCard = ({ eyebrow, title, cta, image, imageAlt, imageBgClass, imageFit = "cover" }: PromoCardProps) => (
  <a
    href="#"
    className="group relative flex h-[300px] sm:h-[340px] lg:h-full flex-col overflow-hidden rounded-[10px] bg-white shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
  >
    {/* White header band */}
    <div className="flex h-[96px] shrink-0 flex-col items-center justify-center bg-white px-3 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/50">
        {eyebrow}
      </p>
      <h3 className="mt-1 text-base sm:text-lg font-bold leading-tight text-foreground">
        {title}
      </h3>
      <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-sage transition-colors group-hover:text-foreground">
        {cta}
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
      </span>
    </div>

    {/* Colored image area — full width, fills remaining height */}
    <div className={`relative w-full flex-1 overflow-hidden ${imageBgClass}`}>
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className={`absolute inset-0 h-full w-full ${imageFit === "contain" ? "object-contain p-2" : "object-cover"} object-center transition-transform duration-500 group-hover:scale-[1.04]`}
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
            imageAlt="Child in superhero costume"
            imageBgClass="bg-[hsl(0_0%_92%)]"
          />

          <PromoCard
            eyebrow="Custom"
            title="Balloon Bouquets"
            cta="Buy Now"
            image={categoryBalloons}
            imageAlt="Black and gold birthday balloon bouquet"
            imageBgClass="bg-white"
            imageFit="contain"
          />
        </div>

        {/* Feature strip */}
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
