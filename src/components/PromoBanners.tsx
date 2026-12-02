import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { ProductImage } from "@/components/shop/ProductImage";
import { homeFeatures } from "@/config/home-showcase";
import { useChristmasSeason } from "@/lib/season/christmas";
import { useHalloweenSeason } from "@/lib/season/halloween";

/** Silent loop over the card photo; fades in once playing, only on screen, skipped for reduced motion / data saver. */
function FeatureClip({ src, onReady }: { src: string; onReady: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
  );
  useEffect(() => {
    const v = ref.current;
    if (!v || !enabled) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.src) v.src = src;
        v.play().catch(() => {});
      } else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [enabled, src]);
  if (!enabled) return null;
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      style={{ WebkitMaskImage: "linear-gradient(to bottom, #000 82%, transparent)", maskImage: "linear-gradient(to bottom, #000 82%, transparent)" }}
      aria-hidden="true"
      onPlaying={() => {
        setReady(true);
        onReady();
      }}
      data-playing={ready ? "true" : "false"}
      className={`absolute inset-0 z-10 h-full w-full object-contain mix-blend-multiply transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}

/** Three tinted feature cards: real catalog photo on top, centered title and a pill button. */
const PromoBanners = () => {
  const [playing, setPlaying] = useState<Record<string, boolean>>({});
  const xmasSeason = useChristmasSeason();
  const halloweenSeason = useHalloweenSeason();
  const christmas = xmasSeason.active && !halloweenSeason.active;
  const features = homeFeatures(christmas);

  return (
    <section aria-label="Featured services" className="w-full bg-background">
      <div className="mx-auto grid w-full max-w-[1400px] gap-4 px-4 py-6 sm:grid-cols-2 md:grid-cols-3 md:gap-5 md:px-6 md:py-10 lg:gap-6">
        {features.map((f, i) => (
          <Link
            key={f.title}
            to={f.href}
            style={{ backgroundColor: `hsl(var(--promo-tint-${(i % 3) + 1}))` }}
            className="group flex flex-col items-center overflow-hidden rounded-2xl px-6 pb-10 pt-8 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <div className="relative aspect-square w-[78%] max-w-[340px]">
              {f.video && <FeatureClip src={f.video} onReady={() => setPlaying((p) => ({ ...p, [f.title]: true }))} />}
              <ProductImage
                src={f.image}
                alt={f.alt}
                width={480}
                height={480}
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 40vw, 75vw"
                className="absolute inset-0"
                imgClassName={`h-full w-full object-contain mix-blend-multiply transition-opacity duration-700 ${playing[f.title] ? "opacity-0" : "opacity-100"}`}
              />
            </div>
            <p className="mt-6 text-[14px] text-foreground/75">{f.eyebrow}</p>
            <h3 className="mt-1.5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-foreground lg:text-[30px]">{f.title}</h3>
            <span className="mt-5 inline-flex h-12 items-center rounded-full bg-foreground px-8 text-[15px] font-semibold text-background transition-transform duration-200 group-hover:-translate-y-0.5">
              {f.cta}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PromoBanners;
