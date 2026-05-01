import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import heroGraduation from "@/assets/hero-graduation.jpg";
import heroGraduationVideo from "@/assets/hero-graduation.mp4.asset.json";
import heroBalloons from "@/assets/hero-balloons.jpg";

const highlights = [
  { emoji: "🎉", label: "Your Party Starts Here!" },
  { emoji: "🎊", label: "Celebrate Every Moment" },
  { emoji: "🏬", label: "One-Stop Party Shop" },
  { emoji: "🎈", label: "Make It Unforgettable!" },
  { emoji: "🥳", label: "From Birthdays to Weddings" },
  { emoji: "🎁", label: "Gifts for Every Occasion" },
  { emoji: "✨", label: "Premium Party Supplies" },
];

const HighlightItem = ({ emoji, label }: { emoji: string; label: string }) => (
  <li className="flex shrink-0 items-center gap-2 px-4 sm:px-6 text-xs sm:text-sm font-medium text-foreground/80">
    <span aria-hidden className="text-base sm:text-lg leading-none">{emoji}</span>
    <span className="whitespace-nowrap">{label}</span>
  </li>
);

const Hero = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");

    const tryPlay = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    tryPlay();
    v.addEventListener("loadedmetadata", tryPlay);
    v.addEventListener("loadeddata", tryPlay);
    v.addEventListener("canplay", tryPlay);

    const onInteract = () => tryPlay();
    window.addEventListener("pointerdown", onInteract, { once: true });
    window.addEventListener("keydown", onInteract, { once: true });
    document.addEventListener("visibilitychange", tryPlay);

    return () => {
      v.removeEventListener("loadedmetadata", tryPlay);
      v.removeEventListener("loadeddata", tryPlay);
      v.removeEventListener("canplay", tryPlay);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      document.removeEventListener("visibilitychange", tryPlay);
    };
  }, []);

  return (
    <section className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-10">
        {/* Hero row — two equal featured banners */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[440px]">
          {/* Left: Graduation — editorial, full-bleed media */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block aspect-[16/9] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full overflow-hidden rounded-[20px] shadow-card ring-1 ring-foreground/5 animate-fade-in bg-[#0b1430] transition-all duration-500 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <video
              ref={videoRef}
              src={heroGraduationVideo.url}
              poster={heroGraduation}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover object-[center_35%] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
            />
            {/* Refined dual gradient — bottom for readability, left for content lift */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/70 via-black/15 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />

            {/* Top eyebrow */}
            <div className="absolute left-5 top-5 sm:left-7 sm:top-7 md:left-9 md:top-9 z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                Class of 2026
              </span>
            </div>

            {/* Bottom content */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 md:p-10">
              <h2 className="font-display text-white leading-[0.95] tracking-[-0.02em] text-[28px] sm:text-[40px] md:text-[52px] lg:text-[58px] max-w-[18ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                Congrats, <em className="not-italic italic text-white/90">graduate.</em>
              </h2>
              <p className="mt-2 max-w-[36ch] text-[12px] sm:text-[13px] md:text-[14px] leading-relaxed text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
                Caps, gowns, balloons & banners — everything you need to throw an unforgettable graduation party.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-foreground shadow-[0_8px_22px_-10px_rgba(0,0,0,0.5)] transition-all duration-300 group-hover:gap-3 group-hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)]">
                Shop the collection
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
          </a>

          {/* Right: Balloon Bouquets — editorial portrait */}
          <a
            href="/product/balloon-bouquet"
            aria-label="Shop balloon bouquets"
            className="group relative block aspect-[3/2] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full overflow-hidden rounded-[20px] shadow-card ring-1 ring-foreground/5 animate-fade-in [animation-delay:120ms] bg-[#5b2230] transition-all duration-500 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <img
              src={heroBalloons}
              alt="Custom balloon bouquets — delivered for every occasion"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
            />
            {/* Editorial vignette — darker at top-left for legible serif headline */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/65 via-black/15 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />

            {/* Top eyebrow */}
            <div className="absolute left-5 top-5 sm:left-7 sm:top-7 md:left-9 md:top-9 z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md ring-1 ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                Bestseller
              </span>
            </div>

            {/* Centered serif headline anchored top-left */}
            <div className="absolute left-0 right-0 top-[3.75rem] sm:top-[4.25rem] md:top-[4.75rem] z-10 px-5 sm:px-7 md:px-10">
              <h2 className="font-serif italic text-[#f6ead6] leading-[0.92] tracking-[-0.01em] text-[32px] sm:text-[44px] md:text-[52px] lg:text-[60px] max-w-[10ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                Balloon
                <br />
                Bouquets
              </h2>
              <p className="mt-2 sm:mt-3 text-[10px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.28em] text-[#f6ead6]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
                For every celebration
              </p>
            </div>

            {/* CTA pinned bottom-left */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 md:p-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#f6ead6] px-5 py-2.5 text-[13px] font-semibold text-[#3a1820] shadow-[0_8px_22px_-10px_rgba(0,0,0,0.5)] transition-all duration-300 group-hover:gap-3 group-hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)]">
                Build a bouquet
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
          </a>
        </div>

        {/* Sliding marquee feature strip */}
        <div className="group relative mt-3 sm:mt-4 md:mt-5 h-14 sm:h-16 overflow-hidden rounded-full bg-white ring-1 ring-foreground/5 shadow-card">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent" />

          <ul
            className="flex h-full w-max items-center animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
            aria-label="Store highlights"
          >
            {highlights.map((h, i) => (
              <HighlightItem key={`a-${i}`} emoji={h.emoji} label={h.label} />
            ))}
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
