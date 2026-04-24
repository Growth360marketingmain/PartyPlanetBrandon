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
              alt="Congratulations 2026 Graduates"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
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
              className="absolute inset-0 h-full w-full object-cover object-right transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f7e7da]/90 via-[#f7e7da]/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 md:p-8">
              <div className="max-w-[60%]">
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.18em] text-[#8a5a3b]">
                  Custom &amp; Curated
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl md:text-[34px] font-semibold leading-[1.05] text-[#3a1f12]">
                  Balloon
                  <br />
                  Bouquets
                </h2>
                <p className="mt-2 text-sm sm:text-[15px] leading-snug text-[#3a1f12]/75 max-w-[230px]">
                  Delivered for every celebration.
                </p>
              </div>
              <span className="inline-flex w-fit items-center justify-center rounded-md bg-[#3a1f12] px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-white shadow-md transition-shadow group-hover:shadow-lg">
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
