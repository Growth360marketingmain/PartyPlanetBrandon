import { useEffect, useId } from "react";
import HeroCarousel from "@/components/home/HeroCarousel";
import { homeHeroSlides } from "@/config/home-hero-slides";

export default function Hero() {
  const headingId = useId();
  useEffect(() => {
    const first = homeHeroSlides[0];
    if (!first) return;
    const links = [
      { href: first.image.phone, media: "(max-width: 767px)", srcset: "" },
      { href: first.image.wide, media: "(min-width: 768px)", srcset: `${first.image.small} 952w, ${first.image.wide} 1904w` },
    ].map(({ href, media, srcset }) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "image";
      link.href = href;
      link.type = "image/webp";
      link.media = media;
      link.fetchPriority = "high";
      link.dataset.heroLcp = "1";
      if (srcset) {
        link.setAttribute("imagesrcset", srcset);
        link.setAttribute("imagesizes", "(min-width: 1400px) 1352px, 100vw");
      }
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, []);
  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <h1 id={headingId} className="sr-only">New Year's Eve 2027 Party Supplies &amp; Balloons at Party Planet Brandon, FL</h1>
      <div className="mx-auto w-full max-w-[1400px] px-4 pb-4 pt-5 md:px-6 md:pt-8"><HeroCarousel /></div>
    </section>
  );
}
