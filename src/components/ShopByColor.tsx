import platesImg from "@/assets/accessory-plates.png";
import napkinsImg from "@/assets/accessory-napkins.png";
import cupsImg from "@/assets/accessory-cups.png";
import cutleryImg from "@/assets/accessory-cutlery.png";

type AccessoryTile = {
  name: string;
  image: string;
  bg: string;
  href: string;
};

const accessories: AccessoryTile[] = [
  { name: "Plates",  image: platesImg,  bg: "linear-gradient(180deg,#FBEAEC 0%,#F4C8CE 100%)", href: "/shop/party-supplies/solid-color-tableware/solid-color-plates" },
  { name: "Napkins", image: napkinsImg, bg: "linear-gradient(180deg,#E9F5EC 0%,#CDE9D5 100%)", href: "/shop/party-supplies/solid-color-tableware/solid-color-napkins" },
  { name: "Cups",    image: cupsImg,    bg: "linear-gradient(180deg,#FBF6E8 0%,#F2E6BF 100%)", href: "/shop/party-supplies/solid-color-tableware/solid-color-cups" },
  { name: "Cutlery", image: cutleryImg, bg: "linear-gradient(180deg,#EAF1FB 0%,#CFDDF2 100%)", href: "/shop/party-supplies/solid-color-tableware/solid-color-cutlery" },
];

const ShopByColor = () => {
  return (
    <section aria-labelledby="shop-accessories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
        <div className="mb-4 sm:mb-5 flex items-end justify-between gap-4">
          <h2
            id="shop-accessories-heading"
            className="text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground"
          >
            Shop Party Accessories
          </h2>
          <a
            href="/shop/party-supplies"
            className="shrink-0 text-[13px] sm:text-[14px] font-medium text-foreground underline underline-offset-4 decoration-foreground/40 transition-colors hover:decoration-foreground"
          >
            All Products
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {accessories.map((item) => (
            <a
              key={item.name}
              href={item.href}
              aria-label={`Shop ${item.name}`}
              className="group relative flex aspect-square flex-col items-center justify-end overflow-hidden rounded-[20px] p-4 sm:p-5 ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_14px_30px_-16px_rgba(0,0,0,0.18)] transition-all duration-500 ease-out hover:-translate-y-1 hover:ring-sage/40 hover:shadow-[0_12px_22px_-6px_rgba(0,0,0,0.12),0_32px_56px_-20px_rgba(0,0,0,0.26)]"
              style={{ background: item.bg }}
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

              {/* Product image */}
              <div className="relative z-[1] flex w-full flex-1 items-center justify-center">
                <span className="absolute bottom-1 left-1/2 h-2.5 w-[60%] -translate-x-1/2 rounded-[50%] bg-black/20 blur-[12px] transition-all duration-500 group-hover:bg-black/28 group-hover:blur-[16px]" />
                <img
                  src={item.image}
                  alt={item.name}
                  width={768}
                  height={768}
                  loading="lazy"
                  className="relative h-[88%] w-auto max-w-[88%] object-contain transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:rotate-[-2deg] drop-shadow-[0_10px_18px_rgba(0,0,0,0.18)]"
                />
              </div>

              {/* Label */}
              <div className="relative z-[1] mt-3 flex w-full items-center justify-between gap-2">
                <span className="text-[12px] sm:text-[13px] md:text-[14px] font-bold uppercase tracking-[0.14em] text-foreground/90">
                  {item.name}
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