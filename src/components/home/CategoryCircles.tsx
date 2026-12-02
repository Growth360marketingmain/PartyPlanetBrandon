import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/shop/ProductImage";
import { homeCategoryCircles } from "@/config/home-category-circles";

/** Round category shortcuts under the menu: smooth horizontal scroll with snap, arrows on desktop. */
const CategoryCircles = () => {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const nudge = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  const arrow =
    "absolute top-[62px] z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-opacity duration-200 hover:bg-secondary md:flex";

  return (
    <nav aria-label="Shop by category" className="w-full border-b border-border/60 bg-background">
      <div className="relative mx-auto max-w-[1400px] px-2 md:px-12">
        <button type="button" aria-label="Scroll categories left" onClick={() => nudge(-1)} className={`${arrow} left-1 ${edges.start ? "pointer-events-none opacity-0" : "opacity-100"}`}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <ul
          ref={track}
          onScroll={update}
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth py-5 [scrollbar-width:none] md:gap-4 xl:justify-between [&::-webkit-scrollbar]:hidden"
        >
          {homeCategoryCircles.map((c) => (
            <li key={c.href} className="shrink-0 snap-start">
              <Link
                to={c.href}
                className="group flex min-w-[88px] flex-col items-center gap-3 px-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-w-[104px]"
              >
                <span className="relative block h-[76px] w-[76px] overflow-hidden rounded-full bg-secondary md:h-[84px] md:w-[84px]">
                  <ProductImage
                    src={c.image}
                    alt=""
                    width={168}
                    height={168}
                    sizes="84px"
                    className="absolute inset-0"
                    imgClassName="h-full w-full object-contain p-3 mix-blend-multiply pp-card-zoom group-hover:scale-[1.06]"
                  />
                </span>
                <span className="whitespace-nowrap text-center text-[13.5px] font-medium leading-tight text-foreground md:text-[14.5px]">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Scroll categories right" onClick={() => nudge(1)} className={`${arrow} right-1 ${edges.end ? "pointer-events-none opacity-0" : "opacity-100"}`}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
};

export default CategoryCircles;
