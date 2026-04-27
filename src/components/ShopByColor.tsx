type ColorTile = {
  name: string;
  hex: string;
  href: string;
};

const colors: ColorTile[] = [
  { name: "Black", hex: "#111111", href: "#" },
  { name: "Gold", hex: "#C9A24A", href: "#" },
  { name: "Green", hex: "#0E8A3E", href: "#" },
  { name: "Red", hex: "#D7263D", href: "#" },
  { name: "Blue", hex: "#1F6FB2", href: "#" },
  { name: "Pink", hex: "#E86AA0", href: "#" },
  { name: "Silver", hex: "#C7CBD1", href: "#" },
  { name: "White", hex: "#F4F1EA", href: "#" },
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
              className="group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-[14px] bg-white p-3 sm:p-4 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:ring-sage/30 hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(0,0,0,0.18)]"
            >
              {/* Plate */}
              <div
                aria-hidden
                className="relative mx-auto flex w-[78%] flex-1 items-center justify-center"
              >
                {/* soft floor shadow */}
                <span className="absolute bottom-1 left-1/2 h-2 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/15 blur-md" />
                {/* outer rim */}
                <span
                  className="relative aspect-square w-full rounded-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  style={{
                    background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.55), rgba(255,255,255,0) 38%), radial-gradient(circle at 70% 75%, rgba(0,0,0,0.28), rgba(0,0,0,0) 55%), ${color.hex}`,
                    boxShadow:
                      "inset 0 0 0 1px rgba(0,0,0,0.08), inset 0 -8px 18px rgba(0,0,0,0.18), 0 6px 14px -6px rgba(0,0,0,0.25)",
                  }}
                >
                  {/* inner well */}
                  <span
                    className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${color.hex}`,
                      boxShadow:
                        "inset 0 4px 10px rgba(0,0,0,0.22), inset 0 -2px 6px rgba(255,255,255,0.08)",
                    }}
                  />
                  {/* highlight */}
                  <span className="pointer-events-none absolute left-[18%] top-[14%] h-[22%] w-[28%] rounded-full bg-white/35 blur-[6px]" />
                </span>
              </div>

              <span className="mt-2 sm:mt-3 w-full text-left text-[11px] sm:text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.08em] text-foreground/80">
                {color.name}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByColor;