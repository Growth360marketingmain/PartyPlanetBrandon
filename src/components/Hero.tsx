import heroGraduation from "@/assets/hero-graduation.jpg";
import categoryCostumes from "@/assets/category-costumes.jpg";
import categoryBalloons from "@/assets/category-balloons.jpg";

const highlights = [
  { emoji: "🎉", label: "Your Party Starts Here!" },
  { emoji: "🎊", label: "Celebrate Every Moment" },
  { emoji: "🏬", label: "One-Stop Party Shop" },
  { emoji: "🎈", label: "Make It Unforgettable!" },
  { emoji: "🥳", label: "From Birthdays to Weddings" },
];

type CategoryCardProps = {
  eyebrow: string;
  title: string;
  cta: string;
  image: string;
  imageAlt: string;
  bgClass: string;
};

const CategoryCard = ({ eyebrow, title, cta, image, imageAlt, bgClass }: CategoryCardProps) => (
  <a
    href="#"
    className={`group relative flex flex-col overflow-hidden rounded-2xl ${bgClass} transition-transform duration-300 hover:-translate-y-1`}
  >
    <div className="px-4 pt-5 text-center">
      <p className="text-xs font-medium text-foreground/70">{eyebrow}</p>
      <h3 className="mt-1 text-lg md:text-xl font-bold text-foreground">{title}</h3>
      <span className="mt-1 inline-block text-sm font-semibold text-foreground underline underline-offset-4 decoration-2">
        {cta}
      </span>
    </div>
    <div className="mt-2 flex flex-1 items-end justify-center">
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className="h-48 w-auto object-contain transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  </a>
);

const Hero = () => {
  return (
    <section className="container py-6 md:py-8">
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr]">
        {/* Featured banner */}
        <a
          href="#"
          className="group relative overflow-hidden rounded-2xl"
          aria-label="Shop graduation collection"
        >
          <img
            src={heroGraduation}
            alt="Congratulations 2026 Graduates"
            className="h-full w-full object-cover aspect-[16/9] lg:aspect-auto lg:min-h-[360px] transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 flex items-end p-6 md:p-8">
            <span className="inline-flex items-center justify-center rounded-md bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-md transition-colors group-hover:bg-sage group-hover:text-sage-foreground">
              Shop Now
            </span>
          </div>
        </a>

        {/* Category cards */}
        <CategoryCard
          eyebrow="All"
          title="Costumes"
          cta="Shop Now"
          image={categoryCostumes}
          imageAlt="Baby in monster costume"
          bgClass="bg-gradient-to-b from-muted to-background"
        />
        <CategoryCard
          eyebrow="Custom"
          title="Balloon Bouquets"
          cta="Buy Now"
          image={categoryBalloons}
          imageAlt="Blue and yellow balloon bouquet"
          bgClass="bg-gradient-to-b from-sage-soft to-background"
        />
      </div>

      {/* Highlights strip */}
      <ul className="mt-4 flex flex-wrap items-center justify-around gap-x-6 gap-y-3 rounded-2xl bg-background px-6 py-4 shadow-sm border border-header-border">
        {highlights.map((h) => (
          <li key={h.label} className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span aria-hidden className="text-lg">{h.emoji}</span>
            {h.label}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Hero;