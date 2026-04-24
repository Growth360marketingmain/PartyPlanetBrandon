import { useEffect, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

export type HeroSlide = {
  image: string;
  alt: string;
  href: string;
  cta: string;
};

type Props = { slides: HeroSlide[] };

const HeroCarousel = ({ slides }: Props) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[10px]">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={[Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true })]}
        className="h-full w-full"
      >
        <CarouselContent className="h-full ml-0">
          {slides.map((s, i) => {
            const isActive = current === i;
            return (
              <CarouselItem key={i} className="h-full pl-0 basis-full">
                <a
                  href={s.href}
                  aria-label={s.alt}
                  className="group relative block h-[220px] sm:h-[300px] md:h-[340px] lg:h-[380px] w-full overflow-hidden"
                >
                  <img
                    src={s.image}
                    alt={s.alt}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                      isActive ? "animate-ken-burns" : ""
                    }`}
                  />
                  {/* Subtle gradient for button legibility */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
                    <span
                      key={isActive ? `cta-${i}-on` : `cta-${i}-off`}
                      className={`inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg ${
                        isActive ? "animate-fade-in" : ""
                      }`}
                    >
                      {s.cta}
                    </span>
                  </div>
                </a>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {/* Dot indicators */}
      <div className="pointer-events-none absolute bottom-3 sm:bottom-5 right-4 sm:right-6 z-10 flex items-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => api?.scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`pointer-events-auto h-2 rounded-full transition-all ${
              current === i ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
