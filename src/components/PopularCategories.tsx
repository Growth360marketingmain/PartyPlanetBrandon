import { Link } from "react-router-dom";
import catBalloons from "@/assets/cat-balloons.png";
import catGraduation from "@/assets/cat-graduation.png";
import catColor from "@/assets/cat-color.png";
import catSeasonal from "@/assets/cat-seasonal.png";

type Category = {
  label: string;
  icon: string;
  href: string;
};

const categories: Category[] = [
  { label: "Balloons", icon: catBalloons, href: "/shop?category=balloons" },
  { label: "Graduation", icon: catGraduation, href: "/shop?category=decorations" },
  { label: "Shop By Color", icon: catColor, href: "/shop" },
  { label: "Seasonal", icon: catSeasonal, href: "/shop?category=gifts" },
];

const PopularCategories = () => {
  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
        <h2
          id="popular-categories-heading"
          className="mb-4 sm:mb-5 text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground"
        >
          Popular Categories
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.href}
              className="group relative flex min-h-[100px] sm:h-[120px] items-center gap-3 sm:gap-4 rounded-[12px] bg-white px-3 sm:px-5 py-3 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:ring-sage/30 hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(0,0,0,0.18)]"
            >
              <img
                src={cat.icon}
                alt=""
                aria-hidden
                loading="lazy"
                width={72}
                height={72}
                className="h-[52px] w-[52px] sm:h-[64px] sm:w-[64px] md:h-[72px] md:w-[72px] shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />
              <span className="flex-1 text-center text-[13px] sm:text-[14px] md:text-[15px] font-medium text-foreground leading-tight">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularCategories;