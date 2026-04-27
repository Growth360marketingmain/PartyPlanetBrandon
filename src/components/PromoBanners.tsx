import balloonsCharacter from "@/assets/promo-balloons-character.png";
import deliveryCharacter from "@/assets/promo-delivery-character.png";

type Banner = {
  eyebrowColor: "sage" | "cream-banner";
  headline: string;
  ctaLabel: string;
  ctaHref: string;
  footnote: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
};

const banners: Banner[] = [
  {
    eyebrowColor: "sage",
    headline: "Elevate your event with our stunning balloon arches and bouquets!",
    ctaLabel: "Shop Now",
    ctaHref: "#",
    footnote: "* Single Balloon Arches Start From $60",
    image: balloonsCharacter,
    imageAlt: "Smiling character holding a colorful bunch of balloons",
    imageWidth: 768,
    imageHeight: 768,
  },
  {
    eyebrowColor: "cream-banner",
    headline: "We offer fast and reliable balloon delivery.",
    ctaLabel: "Order Now",
    ctaHref: "#",
    footnote: "* Delivery Starts at $30",
    image: deliveryCharacter,
    imageAlt: "Friendly delivery rider on a scooter carrying balloons",
    imageWidth: 896,
    imageHeight: 704,
  },
];

const PromoBanners = () => {
  return (
    <section aria-label="Promotions" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {banners.map((banner) => {
            const isSage = banner.eyebrowColor === "sage";
            const bgClass = isSage ? "bg-sage" : "bg-cream-banner";
            const fgClass = isSage ? "text-sage-foreground" : "text-cream-banner-foreground";

            return (
              <article
                key={banner.headline}
                className={`group relative overflow-hidden rounded-3xl ${bgClass} ${fgClass} min-h-[240px] sm:min-h-[280px] md:min-h-[320px] shadow-[0_12px_40px_-16px_rgba(0,0,0,0.25)] ring-1 ring-black/5 transition-shadow duration-500 hover:shadow-[0_20px_50px_-18px_rgba(0,0,0,0.32)]`}
              >
                {/* Decorative depth layers */}
                <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(120%_80%_at_0%_0%,rgba(255,255,255,0.35),transparent_55%)]" />
                <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(80%_60%_at_100%_100%,rgba(0,0,0,0.10),transparent_60%)]" />
                <div className="pointer-events-none absolute -top-10 -left-10 z-0 h-40 w-40 rounded-full bg-white/15 blur-2xl" />

                <div className={`relative z-10 flex h-full flex-col justify-between gap-4 p-5 sm:p-7 md:p-9 lg:p-10 ${isSage ? "pr-[50%] sm:pr-[52%] md:pr-[54%]" : "pr-[44%] sm:pr-[46%] md:pr-[48%]"}`}>
                  <h3 className="text-[19px] sm:text-[24px] md:text-[28px] lg:text-[32px] font-bold leading-[1.15] tracking-tight [text-wrap:balance]">
                    {banner.headline}
                  </h3>

                  <div className="flex flex-col gap-2.5 sm:gap-3">
                    <a
                      href={banner.ctaHref}
                      className="group/cta inline-flex w-fit items-center justify-center gap-1.5 rounded-full bg-background px-5 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[14px] font-semibold text-foreground shadow-[0_4px_14px_-4px_rgba(0,0,0,0.2)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.28)]"
                    >
                      {banner.ctaLabel}
                      <span aria-hidden className="transition-transform duration-300 group-hover/cta:translate-x-0.5">→</span>
                    </a>
                    <p className="text-[11px] sm:text-[12px] md:text-[13px] font-medium opacity-90">
                      {banner.footnote}
                    </p>
                  </div>
                </div>

                {/* Soft floor glow behind character */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute bottom-2 right-[6%] z-0 h-6 w-[36%] rounded-[50%] bg-black/20 blur-xl"
                />

                <img
                  src={banner.image}
                  alt={banner.imageAlt}
                  loading="lazy"
                  decoding="async"
                  width={banner.imageWidth}
                  height={banner.imageHeight}
                  className={
                    isSage
                      ? "pointer-events-none absolute bottom-0 right-0 z-10 h-[92%] sm:h-[94%] md:h-[96%] w-auto max-w-[42%] sm:max-w-[44%] md:max-w-[46%] object-contain object-bottom drop-shadow-[0_14px_22px_rgba(0,0,0,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1 md:right-2"
                      : "pointer-events-none absolute bottom-0 right-0 z-10 h-[92%] sm:h-[95%] md:h-[98%] w-auto max-w-[46%] sm:max-w-[48%] md:max-w-[50%] object-contain object-bottom drop-shadow-[0_14px_22px_rgba(0,0,0,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1 sm:right-1 md:right-2"
                  }
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PromoBanners;