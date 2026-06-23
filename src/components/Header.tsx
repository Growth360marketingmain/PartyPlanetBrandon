import { MapPin, Phone, ShoppingCart, Truck } from "lucide-react";
import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";

const utilRightLinks = [
  { label: "Color Chart", href: "/color-chart" },
  { label: "Contact", href: "/contact" },
  { label: "FAQs", href: "#" },
  { label: "About", href: "/about" },
];

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const Header = () => {
  const { count, subtotal, open: openCart } = useCart();

  return (
    <header
      className="sticky top-0 z-30 w-full bg-header text-foreground shadow-[0_1px_0_0_hsl(var(--header-border)/0.6),0_8px_24px_-18px_rgba(20,30,50,0.18)] backdrop-blur supports-[backdrop-filter]:bg-header/95"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Row 1 — Premium utility bar (desktop only) */}
      <div className="relative hidden lg:block bg-party-green-deep text-white/70">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-party-green/30 to-transparent"
        />
        <div className="relative mx-auto flex h-10 w-full max-w-[1450px] items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <MapPin className="h-3.5 w-3.5 text-party-green" aria-hidden strokeWidth={2.5} />
              <span className="text-[12px] font-semibold tracking-tight">Tampa, FL</span>
            </span>
            <span className="h-3.5 w-px bg-white/10" aria-hidden />
            <span className="inline-flex items-center gap-1.5 text-white/60">
              <Truck className="h-3.5 w-3.5 text-party-green" aria-hidden strokeWidth={2} />
              <span className="text-[12px] font-medium tracking-tight">Same-day balloon delivery across Tampa Bay</span>
            </span>
          </div>
          <nav aria-label="Help" className="flex items-center">
            {utilRightLinks.map((l, i) => (
              <span key={l.label} className="flex items-center">
                {i > 0 && <span className="mx-4 h-3 w-px bg-white/10" aria-hidden />}
                <a
                  href={l.href}
                  className="relative text-[12px] font-semibold tracking-tight text-white/60 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded-sm py-0.5"
                >
                  {l.label}
                </a>
              </span>
            ))}
          </nav>
        </div>
      </div>

      {/* Row 2 — Main: logo · search · hotline · cart */}
      <div className="bg-header border-b border-header-border/40">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-3.5 md:py-5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
            <BrandLogo size="default" />

            {/* Live search (desktop/tablet) */}
            <div className="hidden md:block flex-1 max-w-3xl">
              <LiveSearch />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Hotline (desktop) */}
              <a
                href="tel:8133247325"
                aria-label="Call hotline 813-324-7325"
                className="group hidden lg:flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-all duration-300 hover:bg-party-green/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
              >
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-party-green/15 to-party-green/5 text-party-green shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)] ring-1 ring-party-green/15 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_20px_-8px_hsl(var(--party-green)/0.35)]">
                  <Phone className="h-[18px] w-[18px]" aria-hidden strokeWidth={2} />
                </span>
                <span className="leading-[1.15]">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-header-muted/80">
                    Call us
                  </span>
                  <span className="block text-[15px] font-bold tracking-[-0.01em] text-foreground tabular-nums">
                    (813) 324-7325
                  </span>
                </span>
              </a>

              {/* Elegant divider */}
              <span className="hidden xl:block h-10 w-px bg-gradient-to-b from-transparent via-header-border to-transparent" aria-hidden />

              {/* Cart (desktop only — mobile/tablet uses bottom tab bar) */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="group relative hidden lg:flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-all duration-300 hover:bg-party-green/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40"
              >
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-party-green to-party-green-deep text-background shadow-[0_4px_14px_-4px_hsl(var(--party-green)/0.45)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_10px_24px_-8px_hsl(var(--party-green)/0.55)]">
                  <ShoppingCart className="h-[18px] w-[18px]" aria-hidden strokeWidth={2} />
                  {count > 0 && (
                    <span
                      aria-hidden
                      className="absolute -top-1.5 -right-1.5 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-extrabold text-white shadow-[0_2px_6px_-1px_rgba(220,38,38,0.45)] ring-[2.5px] ring-header"
                    >
                      {count}
                    </span>
                  )}
                </span>
                <span className="hidden xl:block leading-[1.15] text-left">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-header-muted/80">
                    Your cart
                  </span>
                  <span className="block text-[15px] font-bold tracking-[-0.01em] text-foreground tabular-nums">
                    {fmt.format(subtotal)}
                  </span>
                </span>
                <span className="sr-only" aria-live="polite">
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} in cart, total ${fmt.format(subtotal)}`
                    : "Cart is empty"}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile live search */}
          <div className="mt-3 md:hidden">
            <LiveSearch variant="compact" placeholder="Search for products…" />
          </div>
        </div>
      </div>

      {/* Row 3 — Green nav strip with horizontal mega-nav */}
      <div className="hidden lg:block relative bg-party-green text-background">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-party-green-deep/40 via-transparent to-party-green-deep/40"
        />
        <div className="relative mx-auto flex h-12 w-full max-w-[1450px] items-stretch px-4 md:px-6">
          <GroupedShopNavBar />
        </div>
      </div>
    </header>
  );
};

export default Header;
