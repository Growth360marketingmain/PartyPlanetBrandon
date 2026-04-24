import { ArrowRight } from "lucide-react";
import heroGraduation from "@/assets/hero-graduation.jpg";
import categoryCostumes from "@/assets/category-costumes.jpg";
import categoryBalloons from "@/assets/category-balloons.jpg";

const highlights = [
  { emoji: "🎉", label: "Your Party Starts Here!" },
  { emoji: "🎊", label: "Celebrate Every Moment" },
  { emoji: "🏬", label: "One-Stop Party Shop" },
  { emoji: "🎈", label: "Make It Unforgettable!" },
  { emoji: "🥳", label: "From Birthdays to Weddings" },
  { emoji: "🎁", label: "Gifts for Every Occasion" },
  { emoji: "✨", label: "Premium Party Supplies" },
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
    className="group relative flex h-[300px] sm:h-[340px] lg:h-full flex-col overflow-hidden rounded-[14px] bg-white ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:ring-sage/30 hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(0,0,0,0.18)]"
  >
    {/* Header band with subtle bottom divider */}
    <div className="relative flex h-[104px] shrink-0 flex-col items-center justify-center bg-white px-4 text-center">
      <span className="mb-1.5 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-sage">
        <span className="h-px w-3 bg-sage/60" aria-hidden />
        {eyebrow}
        <span className="h-px w-3 bg-sage/60" aria-hidden />
      </span>
      <h3 className="text-[17px] sm:text-[19px] font-bold leading-tight tracking-tight text-foreground">
        {title}
      </h3>
      <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-foreground/70 transition-all duration-300 group-hover:text-sage group-hover:gap-2">
        {cta}
        <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
      {/* Hairline divider */}
      <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />
    </div>

    {/* Image area */}
    <div className={`relative w-full flex-1 overflow-hidden ${imageBgClass}`}>
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className={`absolute inset-0 h-full w-full ${imageFit === "contain" ? "object-contain p-3" : "object-cover"} object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]`}
      />
      {/* Soft vignette on hover */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/[0.04] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  </a>
);

const HighlightItem = ({ emoji, label }: { emoji: string; label: string }) => (
  <li className="flex shrink-0 items-center gap-2 px-6 text-sm font-medium text-foreground/80">
    <span aria-hidden className="text-lg leading-none">{emoji}</span>
    <span className="whitespace-nowrap">{label}</span>
  </li>
);

const Hero = () => {
  return (
    <section className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-10">
        {/* Hero row */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 md:grid-cols-2 lg:[grid-template-columns:58fr_21fr_21fr] lg:h-[380px]">
          {/* Left featured graduation banner — static */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block h-[220px] sm:h-[300px] overflow-hidden rounded-[10px] md:col-span-2 md:h-[340px] lg:col-span-1 lg:h-full animate-fade-in"
          >
            <img
              src={heroGraduation}
              alt="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>

          <div className="animate-fade-in [animation-delay:120ms] lg:h-full">
            <PromoCard
              eyebrow="All"
              title="Costumes"
              cta="Shop Now"
              image={categoryCostumes}
              imageAlt="Child in pink princess costume"
              imageBgClass="bg-white"
              imageFit="contain"
            />
          </div>

          <div className="animate-fade-in [animation-delay:220ms] lg:h-full">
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
        </div>

        {/* Sliding marquee feature strip */}
        <div className="group relative mt-4 md:mt-5 h-16 overflow-hidden rounded-[10px] bg-white shadow-sm">
          {/* Edge fade gradients */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent" />

          <ul
            className="flex h-full w-max items-center animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
            aria-label="Store highlights"
          >
            {highlights.map((h, i) => (
              <HighlightItem key={`a-${i}`} emoji={h.emoji} label={h.label} />
            ))}
            {/* Duplicate set for seamless infinite loop */}
            {highlights.map((h, i) => (
              <HighlightItem key={`b-${i}`} emoji={h.emoji} label={h.label} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Hero;
