import balloonBase from "@/assets/balloon-base.png";

type ColorTile = {
  name: string;
  /** Tint applied via mix-blend-multiply over the photoreal balloon */
  tint: string;
  /** Soft tile background that complements the balloon */
  bg: string;
  href: string;
};

const colors: ColorTile[] = [
  { name: "Black",  tint: "#1A1A1D", bg: "linear-gradient(180deg,#F4F1EA 0%,#E8E3D7 100%)", href: "#" },
  { name: "Gold",   tint: "#D4A84B", bg: "linear-gradient(180deg,#FBF6E8 0%,#F2E6BF 100%)", href: "#" },
  { name: "Green",  tint: "#0E8A3E", bg: "linear-gradient(180deg,#E9F5EC 0%,#CDE9D5 100%)", href: "#" },
  { name: "Red",    tint: "#D7263D", bg: "linear-gradient(180deg,#FBEAEC 0%,#F4C8CE 100%)", href: "#" },
];

const ShopByColor = () => {
  return (
    <section aria-labelledby="shop-by-color-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
        <div className="mb-4 sm:mb-5 flex items-end justify-between gap-4">
          <h2
            id="shop-by-color-heading"
            className="text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground"
          >
            Shop By Color
          </h2>
          <a
            href="#"
            className="shrink-0 text-[13px] sm:text-[14px] font-medium text-foreground underline underline-offset-4 decoration-foreground/40 transition-colors hover:decoration-foreground"
          >
            All Products
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {colors.map((color) => (
            <a
              key={color.name}
              href={color.href}
              aria-label={`Shop ${color.name} products`}
              className="group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-[20px] p-4 sm:p-5 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_14px_30px_-16px_rgba(0,0,0,0.18)] transition-all duration-500 ease-out hover:-translate-y-1 hover:ring-sage/40 hover:shadow-[0_12px_22px_-6px_rgba(0,0,0,0.12),0_32px_56px_-20px_rgba(0,0,0,0.26)]"
              style={{ background: color.bg }}
            >
              {/* Inner glow & vignette */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,0.55), transparent 55%), radial-gradient(80% 60% at 50% 105%, rgba(0,0,0,0.10), transparent 60%)",
                }}
              />
              {/* Confetti dots — subtle */}
              <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.18]">
                <span className="absolute left-[10%] top-[18%] h-1.5 w-1.5 rounded-full bg-foreground" />
                <span className="absolute right-[14%] top-[28%] h-1 w-1 rounded-full bg-foreground" />
                <span className="absolute left-[22%] bottom-[24%] h-1 w-1 rounded-full bg-foreground" />
                <span className="absolute right-[20%] bottom-[18%] h-1.5 w-1.5 rounded-full bg-foreground" />
              </div>

              {/* Balloon (photoreal, tinted) */}
              <div
                aria-hidden
                className="relative z-[1] flex flex-1 w-full items-center justify-center"
              >
                {/* floor shadow */}
                <span className="absolute bottom-1 left-1/2 h-2.5 w-[55%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-[10px] transition-all duration-500 group-hover:bg-black/30 group-hover:blur-[14px]" />

                <div className="relative h-[88%] aspect-[768/896] transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:rotate-[-2deg]">
                  {/* Solid color layer underneath (gives saturation) */}
                  <div
                    className="absolute inset-0"
                    style={{
                      WebkitMaskImage: `url(${balloonBase})`,
                      maskImage: `url(${balloonBase})`,
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                      backgroundColor: color.tint,
                    }}
                  />
                  {/* Photoreal balloon overlay (multiplies highlights/shadows) */}
                  <img
                    src={balloonBase}
                    alt=""
                    width={768}
                    height={896}
                    loading="lazy"
                    className="relative h-full w-full object-contain"
                    style={{ mixBlendMode: "multiply" }}
                  />
                  {/* Extra specular highlight */}
                  <span className="pointer-events-none absolute left-[18%] top-[12%] h-[18%] w-[24%] -rotate-[20deg] rounded-full bg-white/40 blur-[6px]" />
                </div>
              </div>

              {/* Label */}
              <div className="relative z-[1] mt-3 flex w-full items-center justify-between gap-2">
                <span className="text-[12px] sm:text-[13px] md:text-[14px] font-bold uppercase tracking-[0.14em] text-foreground/90">
                  {color.name}
                </span>
                <span
                  aria-hidden
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/60 transition-all duration-300 group-hover:bg-sage group-hover:text-sage-foreground group-hover:translate-x-0.5"
                >
                  <svg width="11" height="11" viewBox="0 0 10 10" fill="none" aria-hidden>
                    <path d="M2 5h6M5.5 2.5L8 5l-2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByColor;