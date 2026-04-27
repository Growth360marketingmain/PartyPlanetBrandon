type ColorTile = {
  name: string;
  hex: string;
  rim: string;
  href: string;
};

const colors: ColorTile[] = [
  { name: "Black",  hex: "#0E0E10", rim: "#2A2A2E", href: "#" },
  { name: "Gold",   hex: "#D4A84B", rim: "#A07A22", href: "#" },
  { name: "Green",  hex: "#0E8A3E", rim: "#0A6A2F", href: "#" },
  { name: "Red",    hex: "#D7263D", rim: "#A11627", href: "#" },
  { name: "Blue",   hex: "#1F6FB2", rim: "#155489", href: "#" },
  { name: "Pink",   hex: "#EA6FA6", rim: "#C24E83", href: "#" },
  { name: "Silver", hex: "#CCD1D6", rim: "#9AA0A6", href: "#" },
  { name: "White",  hex: "#F6F2EA", rim: "#D9D2C4", href: "#" },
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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-8 lg:gap-5">
          {colors.map((color) => (
            <a
              key={color.name}
              href={color.href}
              aria-label={`Shop ${color.name} products`}
              className="group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-[16px] bg-gradient-to-b from-white to-[#FAF8F3] p-3 sm:p-4 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_10px_24px_-14px_rgba(0,0,0,0.16)] transition-all duration-500 ease-out hover:-translate-y-1 hover:ring-sage/40 hover:shadow-[0_10px_18px_-6px_rgba(0,0,0,0.10),0_28px_48px_-18px_rgba(0,0,0,0.22)]"
            >
              {/* Subtle radial backdrop for depth */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  background:
                    "radial-gradient(120% 80% at 50% 0%, rgba(0,0,0,0.04), transparent 55%), radial-gradient(80% 60% at 50% 100%, rgba(0,0,0,0.05), transparent 60%)",
                }}
              />

              {/* Plate */}
              <div
                aria-hidden
                className="relative z-[1] mx-auto flex w-[82%] flex-1 items-center justify-center"
              >
                {/* soft floor shadow */}
                <span className="absolute bottom-0 left-1/2 h-2.5 w-[72%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-[10px] transition-all duration-500 group-hover:bg-black/30 group-hover:blur-[14px]" />

                {/* OUTER RIM */}
                <span
                  className="relative aspect-square w-full rounded-full transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:rotate-[1.5deg]"
                  style={{
                    background: `
                      radial-gradient(circle at 30% 22%, rgba(255,255,255,0.55), rgba(255,255,255,0) 38%),
                      radial-gradient(circle at 72% 80%, rgba(0,0,0,0.32), rgba(0,0,0,0) 58%),
                      conic-gradient(from 210deg at 50% 50%, ${color.rim}, ${color.hex} 25%, ${color.rim} 50%, ${color.hex} 75%, ${color.rim})
                    `,
                    boxShadow:
                      "inset 0 0 0 1px rgba(0,0,0,0.10), inset 0 -10px 22px rgba(0,0,0,0.22), inset 0 6px 14px rgba(255,255,255,0.18), 0 8px 18px -8px rgba(0,0,0,0.30)",
                  }}
                >
                  {/* RIM RIDGE (subtle ring) */}
                  <span
                    className="absolute inset-[6%] rounded-full"
                    style={{
                      boxShadow:
                        "inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 0 0 2px rgba(0,0,0,0.06)",
                    }}
                  />

                  {/* INNER WELL */}
                  <span
                    className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      background: `
                        radial-gradient(circle at 35% 28%, rgba(255,255,255,0.40), rgba(255,255,255,0) 50%),
                        radial-gradient(circle at 65% 72%, rgba(0,0,0,0.28), rgba(0,0,0,0) 60%),
                        ${color.hex}
                      `,
                      boxShadow:
                        "inset 0 5px 12px rgba(0,0,0,0.28), inset 0 -3px 8px rgba(255,255,255,0.10)",
                    }}
                  />

                  {/* SPECULAR HIGHLIGHT */}
                  <span className="pointer-events-none absolute left-[16%] top-[12%] h-[26%] w-[32%] -rotate-[18deg] rounded-full bg-white/45 blur-[8px]" />
                  {/* tiny secondary glint */}
                  <span className="pointer-events-none absolute right-[22%] bottom-[26%] h-[6%] w-[10%] rounded-full bg-white/25 blur-[3px]" />
                </span>
              </div>

              {/* Label */}
              <div className="relative z-[1] mt-2 sm:mt-3 flex w-full items-center justify-between gap-2">
                <span className="text-[11px] sm:text-[12px] md:text-[13px] font-bold uppercase tracking-[0.12em] text-foreground/85">
                  {color.name}
                </span>
                <span
                  aria-hidden
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-foreground/[0.04] text-foreground/50 transition-all duration-300 group-hover:bg-sage group-hover:text-sage-foreground group-hover:translate-x-0.5"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                    <path d="M2 5h6M5.5 2.5L8 5l-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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