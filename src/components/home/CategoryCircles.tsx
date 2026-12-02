import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
    "absolute top-[60px] z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/95 text-foreground shadow-[0_2px_10px_-2px_hsl(var(--foreground)/0.15)] backdrop-blur transition-opacity duration-200 hover:bg-secondary md:flex xl:hidden";

  return (
    <nav aria-label="Shop by category" className="w-full bg-transparent">
      <div className="relative mx-auto max-w-[1400px] px-4 md:px-6">
        <button type="button" aria-label="Scroll categories left" onClick={() => nudge(-1)} className={`${arrow} left-1 ${edges.start ? "pointer-events-none opacity-0" : "opacity-100"}`}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <ul
          ref={track}
          onScroll={update}
          style={{ maskImage: `linear-gradient(to right, ${edges.start ? "#000" : "transparent"} 0, #000 48px, #000 calc(100% - 48px), ${edges.end ? "#000" : "transparent"} 100%)`, WebkitMaskImage: `linear-gradient(to right, ${edges.start ? "#000" : "transparent"} 0, #000 48px, #000 calc(100% - 48px), ${edges.end ? "#000" : "transparent"} 100%)` }}
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth py-5 md:py-6 [scrollbar-width:none] md:gap-3 xl:grid xl:grid-cols-12 xl:gap-2 xl:overflow-visible xl:[mask-image:none] [&::-webkit-scrollbar]:hidden"
        >
          {homeCategoryCircles.map((c) => (
            <li key={c.href} className="shrink-0 snap-start xl:min-w-0">
              <Link
                to={c.href}
                className="group flex w-[92px] flex-col items-center gap-2.5 md:w-[100px] xl:w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="relative block h-[72px] w-[72px] overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_35%,hsl(var(--background))_0%,hsl(var(--secondary))_70%)] shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.05)] transition-shadow duration-200 ease-out group-hover:shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.12),0_8px_20px_-8px_hsl(var(--foreground)/0.25)] md:h-[80px] md:w-[80px] xl:h-[88px] xl:w-[88px]">
                  <img
                    src={c.image}
                    alt=""
                    width={208}
                    height={208}
                    loading="eager"
                    decoding="async"
                    className="pp-card-zoom absolute inset-0 h-full w-full object-contain p-[12%] mix-blend-multiply group-hover:scale-[1.06]"
                  />
                </span>
                <span className="text-balance text-center text-[13px] font-medium leading-tight tracking-[-0.01em] text-foreground/85 transition-colors duration-200 group-hover:text-foreground md:text-[14px]">{c.label}</span>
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
