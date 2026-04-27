import { useEffect, useRef } from "react";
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
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5 lg:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[380px]">
          {/* Left: Graduation */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block aspect-[16/9] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full overflow-hidden rounded-[10px] animate-fade-in bg-[#0b1430]"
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
              className="absolute inset-0 h-full w-full object-cover object-[center_35%] transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent" />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex min-h-11 items-center justify-center rounded-md bg-white px-5 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>

          {/* Right: Balloon Bouquets */}
          <a
            href="/product/balloon-bouquet"
            aria-label="Shop balloon bouquets"
            className="group relative block aspect-[3/2] sm:aspect-[2/1] md:aspect-[21/9] lg:aspect-auto lg:h-full overflow-hidden rounded-[10px] animate-fade-in [animation-delay:120ms] bg-[#5b2230]"
          >
            <img
              src={heroBalloons}
              alt="Custom balloon bouquets — delivered for every occasion"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-start p-4 pt-5 sm:p-8 sm:pt-8 md:p-10 md:pt-10">
              <h2 className="font-serif italic text-[#f5e9d7] leading-[0.95] text-2xl sm:text-4xl md:text-5xl lg:text-[3.25rem] max-w-[55%] sm:max-w-[55%] drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
                Balloon
                <br />
                Bouquets
              </h2>
              <p className="mt-1.5 sm:mt-3 text-[10px] sm:text-xs md:text-sm font-medium uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#f5e9d7]/90 max-w-[55%] sm:max-w-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]">
                For Every Celebration
              </p>
            </div>
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex min-h-11 items-center justify-center rounded-md bg-white px-5 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>
        </div>

        {/* Sliding marquee feature strip */}
        <div className="group relative mt-3 sm:mt-4 md:mt-5 h-14 sm:h-16 overflow-hidden rounded-[10px] bg-white shadow-sm">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-12 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-12 bg-gradient-to-l from-white to-transparent" />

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
