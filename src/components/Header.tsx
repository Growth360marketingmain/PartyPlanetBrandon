import { MapPin, Phone, ShoppingCart, Truck } from "lucide-react";
import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import ShopNavBar from "@/components/nav/ShopNavBar";
import MobileNav from "@/components/nav/MobileNav";

const utilRightLinks = [
  { label: "Track Order", href: "#" },
  { label: "Contact", href: "#" },
  { label: "FAQs", href: "#" },
  { label: "About", href: "#" },
];

const Header = () => {
  const { count, open: openCart } = useCart();

  return (
    <header
      className="sticky top-0 z-30 w-full bg-header text-foreground shadow-[0_1px_0_0_hsl(var(--header-border)/0.6),0_8px_24px_-18px_rgba(20,30,50,0.18)] backdrop-blur supports-[backdrop-filter]:bg-header/95"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Row 1 — Dark utility bar (desktop only) */}
      <div className="relative hidden lg:block bg-[hsl(225_45%_11%)] text-white/75">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-gradient-to-r from-transparent via-party-green/10 to-transparent"
        />
        <div className="relative mx-auto flex h-9 w-full max-w-[1450px] items-center justify-between px-4 md:px-6 text-[11.5px] font-medium tracking-tight">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-white/85">
              <MapPin className="h-3.5 w-3.5 text-party-green" aria-hidden />
              Tampa, FL
            </span>
            <span className="h-3 w-px bg-white/15" aria-hidden />
            <span className="inline-flex items-center gap-1.5 text-white/70">
              <Truck className="h-3.5 w-3.5 text-party-green" aria-hidden />
              Same-day balloon delivery across Tampa Bay
            </span>
          </div>
          <nav aria-label="Help" className="flex items-center gap-5">
            {utilRightLinks.map((l, i) => (
              <span key={l.label} className="flex items-center gap-5">
                {i > 0 && <span className="h-3 w-px bg-white/15" aria-hidden />}
                <a
                  href={l.href}
                  className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
            {/* Mobile drawer trigger */}
            <div className="lg:hidden">
              <MobileNav trigger="hamburger" />
            </div>

            <BrandLogo size="default" />

            {/* Live search (desktop/tablet) */}
            <div className="hidden md:block flex-1 max-w-3xl">
              <LiveSearch />
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {/* Hotline (desktop) */}
              <a
                href="tel:8133247325"
                aria-label="Call hotline 813-324-7325"
                className="hidden lg:flex items-center gap-2.5 rounded-full pl-1 pr-2 transition-colors hover:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-party-green/10 text-party-green ring-1 ring-party-green/20">
                  <Phone className="h-4 w-4" aria-hidden strokeWidth={2.25} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-header-muted">
                    Call us
                  </span>
                  <span className="block text-[14px] font-bold tracking-tight text-foreground tabular-nums">
                    (813) 324-7325
                  </span>
                </span>
              </a>

              {/* Divider */}
              <span className="hidden xl:block h-9 w-px bg-header-border" aria-hidden />

              {/* Cart */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="group relative flex items-center gap-2.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
              >
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-party-green text-background shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_22px_-10px_hsl(var(--party-green)/0.6)]">
                  <ShoppingCart className="h-5 w-5" aria-hidden />
                  {count > 0 && (
                    <span
                      aria-hidden
                      className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white ring-2 ring-header"
                    >
                      {count}
                    </span>
                  )}
                </span>
                <span className="hidden xl:block leading-tight text-left">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-header-muted">
                    Your cart
                  </span>
                  <span className="block text-[14px] font-bold tracking-tight text-foreground tabular-nums">
                    $0.00
                  </span>
                </span>
                <span className="sr-only" aria-live="polite">
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} in cart`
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
          <ShopNavBar />
        </div>
      </div>
    </header>
  );
};

export default Header;
