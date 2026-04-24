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

type CategoryCardProps = {
  eyebrow: string;
  title: string;
  cta: string;
  image: string;
  imageAlt: string;
};

const CategoryCard = ({ eyebrow, title, cta, image, imageAlt }: CategoryCardProps) => (
  <a
    href="#"
    className="group relative block overflow-hidden rounded-2xl h-[260px] md:h-[300px] transition-transform duration-300 hover:-translate-y-1"
  >
    <img
      src={image}
      alt={imageAlt}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
    <div className="relative z-10 px-4 pt-4 text-center">
      <p className="text-[11px] font-medium text-foreground/70">{eyebrow}</p>
      <h3 className="mt-0.5 text-lg md:text-xl font-bold text-foreground">{title}</h3>
      <span className="mt-0.5 inline-block text-sm font-semibold text-foreground underline underline-offset-4 decoration-2">
        {cta}
      </span>
    </div>
  </a>
);

const Hero = () => {
  return (
    <section className="container py-4 md:py-6">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-[3fr_1fr_1fr]">
        {/* Featured banner */}
        <a
          href="#"
          className="group relative block overflow-hidden rounded-2xl h-[260px] md:h-[300px]"
          aria-label="Shop graduation collection"
        >
          <img
            src={heroGraduation}
            alt="Congratulations 2026 Graduates"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 flex items-end p-5 md:p-6">
            <span className="inline-flex items-center justify-center rounded-md bg-background px-7 py-2.5 text-sm font-semibold text-foreground shadow-md transition-colors group-hover:bg-sage group-hover:text-sage-foreground">
              Shop Now
            </span>
          </div>
        </a>

        <CategoryCard
          eyebrow="All"
          title="Costumes"
          cta="Shop Now"
          image={categoryCostumes}
          imageAlt="Baby in monster costume"
        />
        <CategoryCard
          eyebrow="Custom"
          title="Balloon Bouquets"
          cta="Buy Now"
          image={categoryBalloons}
          imageAlt="Blue and yellow balloon bouquet"
        />
      </div>

      {/* Highlights strip */}
      <ul className="mt-3 md:mt-4 flex flex-wrap items-center justify-around gap-x-5 gap-y-2 rounded-2xl bg-background px-5 py-3 shadow-sm border border-header-border">
        {highlights.map((h) => (
          <li key={h.label} className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span aria-hidden className="text-base">{h.emoji}</span>
            {h.label}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Hero;