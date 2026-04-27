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
                className={`relative overflow-hidden rounded-2xl ${bgClass} ${fgClass} min-h-[260px] md:min-h-[300px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.18)]`}
              >
                <div className="relative z-10 flex h-full flex-col justify-between gap-4 p-6 pr-[42%] sm:p-8 sm:pr-[44%] md:p-10 md:pr-[46%]">
                  <h3 className="text-[22px] sm:text-[26px] md:text-[30px] font-bold leading-[1.15] tracking-tight">
                    {banner.headline}
                  </h3>

                  <div className="flex flex-col gap-3">
                    <a
                      href={banner.ctaHref}
                      className="inline-flex w-fit items-center justify-center rounded-md bg-background px-5 py-2.5 text-[14px] sm:text-[15px] font-medium text-foreground shadow-sm transition-transform duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {banner.ctaLabel}
                    </a>
                    <p className="text-[12px] sm:text-[13px] font-medium opacity-95">
                      {banner.footnote}
                    </p>
                  </div>
                </div>

                {isSage ? (
                  <img
                    src={banner.image}
                    alt={banner.imageAlt}
                    loading="lazy"
                    width={banner.imageWidth}
                    height={banner.imageHeight}
                    className="pointer-events-none absolute bottom-0 right-2 z-0 h-full w-auto max-w-[55%] object-contain object-bottom drop-shadow-[0_12px_18px_rgba(0,0,0,0.18)] md:right-3"
                  />
                ) : (
                  <div
                  <>
                    {/* Scrolling road dashes — sells forward motion */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute bottom-3 left-3 right-[10%] z-[1] h-[6px] rounded-full opacity-40 motion-safe:animate-[road-scroll_0.4s_linear_infinite]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(to right, hsl(var(--cream-banner-foreground)) 0 28px, transparent 28px 56px)",
                        backgroundSize: "80px 6px",
                      }}
                    />

                    {/* Speed lines whooshing past behind the rider */}
                    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 right-[35%] z-[1] overflow-hidden">
                      {[
                        { top: "32%", w: "30%", delay: "0s", op: 0.45 },
                        { top: "48%", w: "22%", delay: "0.18s", op: 0.55 },
                        { top: "62%", w: "36%", delay: "0.42s", op: 0.4 },
                        { top: "74%", w: "26%", delay: "0.6s", op: 0.5 },
                      ].map((l, i) => (
                        <span
                          key={i}
                          className="absolute right-0 block h-[2px] rounded-full motion-safe:animate-[speed-line_0.7s_ease-out_infinite]"
                          style={{
                            top: l.top,
                            width: l.w,
                            background:
                              "linear-gradient(to left, hsl(var(--cream-banner-foreground) / 0) 0%, hsl(var(--cream-banner-foreground)) 100%)",
                            opacity: l.op,
                            animationDelay: l.delay,
                          }}
                        />
                      ))}
                    </div>

                    {/* Rider container with bumpy ride */}
                    <div
                      className="pointer-events-none absolute bottom-0 right-0 z-[2] h-[98%] w-[52%] sm:right-1 md:right-2 motion-safe:animate-[scooter-ride_0.9s_ease-in-out_infinite]"
                      style={{ transformOrigin: "55% 95%" }}
                    >
                      {/* Base rider — bottom 70% of the image (scooter + person) */}
                      <img
                        src={banner.image}
                        alt={banner.imageAlt}
                        loading="lazy"
                        width={banner.imageWidth}
                        height={banner.imageHeight}
                        className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_12px_18px_rgba(0,0,0,0.18)]"
                        style={{
                          WebkitMaskImage:
                            "linear-gradient(to bottom, transparent 0%, transparent 26%, #000 36%, #000 100%)",
                          maskImage:
                            "linear-gradient(to bottom, transparent 0%, transparent 26%, #000 36%, #000 100%)",
                        }}
                      />
                      {/* Balloons — top portion of the image, sways with its own rhythm */}
                      <img
                        src={banner.image}
                        alt=""
                        aria-hidden
                        loading="lazy"
                        width={banner.imageWidth}
                        height={banner.imageHeight}
                        className="absolute inset-0 h-full w-full object-contain object-bottom motion-safe:animate-[balloon-sway_2.2s_ease-in-out_infinite]"
                        style={{
                          WebkitMaskImage:
                            "linear-gradient(to bottom, #000 0%, #000 30%, transparent 42%)",
                          maskImage:
                            "linear-gradient(to bottom, #000 0%, #000 30%, transparent 42%)",
                          transformOrigin: "28% 78%",
                        }}
                      />
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PromoBanners;