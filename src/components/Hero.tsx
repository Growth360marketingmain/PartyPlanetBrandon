import type { CSSProperties } from "react";
import heroGraduation from "@/assets/hero-graduation.jpg";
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
  <li className="flex shrink-0 items-center gap-2 px-6 text-sm font-medium text-foreground/80">
    <span aria-hidden className="text-lg leading-none">{emoji}</span>
    <span className="whitespace-nowrap">{label}</span>
  </li>
);

const confettiPieces = [
  { left: "6%", delay: "-8.4s", duration: "12.5s", drift: "18px", size: "14px", rotate: "16deg" },
  { left: "12%", delay: "-2.1s", duration: "10.8s", drift: "-24px", size: "10px", rotate: "-12deg" },
  { left: "19%", delay: "-6.3s", duration: "13.6s", drift: "22px", size: "12px", rotate: "8deg" },
  { left: "27%", delay: "-4.8s", duration: "11.4s", drift: "-18px", size: "9px", rotate: "-20deg" },
  { left: "35%", delay: "-9.2s", duration: "14.1s", drift: "28px", size: "13px", rotate: "12deg" },
  { left: "43%", delay: "-1.4s", duration: "9.8s", drift: "-12px", size: "8px", rotate: "-8deg" },
  { left: "51%", delay: "-7.5s", duration: "12.9s", drift: "20px", size: "11px", rotate: "18deg" },
  { left: "58%", delay: "-3.6s", duration: "10.2s", drift: "-20px", size: "10px", rotate: "-14deg" },
  { left: "65%", delay: "-10.1s", duration: "13.3s", drift: "25px", size: "14px", rotate: "10deg" },
  { left: "72%", delay: "-5.2s", duration: "11.1s", drift: "-16px", size: "9px", rotate: "-16deg" },
  { left: "79%", delay: "-8.9s", duration: "12.2s", drift: "19px", size: "12px", rotate: "15deg" },
  { left: "86%", delay: "-2.9s", duration: "10.7s", drift: "-26px", size: "11px", rotate: "-10deg" },
  { left: "91%", delay: "-6.8s", duration: "13.8s", drift: "17px", size: "13px", rotate: "20deg" },
];

const Hero = () => {
  return (
    <section className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 py-6 md:py-10">
        {/* Hero row — two equal featured banners */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 md:grid-cols-2 lg:[grid-template-columns:62fr_38fr] lg:h-[380px]">
          {/* Left: Graduation */}
          <a
            href="#"
            aria-label="Shop graduation collection"
            className="group relative block h-[260px] sm:h-[320px] md:h-[340px] lg:h-full overflow-hidden rounded-[10px] animate-fade-in"
          >
            <img
              src={heroGraduation}
              alt="Congratulations 2026 graduates celebration display"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {confettiPieces.map((piece, index) => (
                <span
                  key={index}
                  className="hero-confetti-piece"
                  style={
                    {
                      "--confetti-left": piece.left,
                      "--confetti-delay": piece.delay,
                      "--confetti-duration": piece.duration,
                      "--confetti-drift": piece.drift,
                      "--confetti-size": piece.size,
                      "--confetti-rotate": piece.rotate,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>

          {/* Right: Balloon Bouquets */}
          <a
            href="#"
            aria-label="Shop balloon bouquets"
            className="group relative block h-[260px] sm:h-[320px] md:h-[340px] lg:h-full overflow-hidden rounded-[10px] animate-fade-in [animation-delay:120ms]"
          >
            <img
              src={heroBalloons}
              alt="Custom balloon bouquets — delivered for every occasion"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-end p-4 sm:p-6 md:p-8">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-black shadow-md transition-shadow group-hover:shadow-lg">
                Shop Now
              </span>
            </div>
          </a>
        </div>

        {/* Sliding marquee feature strip */}
        <div className="group relative mt-4 md:mt-5 h-16 overflow-hidden rounded-[10px] bg-white shadow-sm">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent" />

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
