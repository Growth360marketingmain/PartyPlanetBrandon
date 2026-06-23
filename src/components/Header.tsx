import { HelpCircle, Info, Palette, Phone, Search, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";

const utilRightLinks = [
  { label: "Color Chart", href: "/color-chart", Icon: Palette },
  { label: "Contact", href: "/contact", Icon: Phone },
  { label: "FAQs", href: "/contact", Icon: HelpCircle },
  { label: "About", href: "/about", Icon: Info },
];

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const Header = () => {
  const { count, subtotal, open: openCart } = useCart();

  return (
    <header
      className="sticky top-0 z-30 w-full bg-header text-foreground shadow-[0_8px_24px_-18px_rgba(20,30,50,0.18)] backdrop-blur supports-[backdrop-filter]:bg-header/95"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Row 1 — Clean utility bar */}
      <div className="relative hidden lg:block border-b border-[hsl(215_22%_90%)] bg-[hsl(210_40%_98%)]">
        <div className="relative mx-auto flex h-10 w-full max-w-[1450px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-4 text-[12px] font-medium text-foreground/55">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(358_90%_52%)]" aria-hidden />
              Tampa, FL
            </span>
            <span className="h-3 w-px bg-foreground/10" />
            <span>Same-day balloon delivery across Tampa Bay</span>
          </div>
          <nav aria-label="Help" className="flex items-center gap-5">
            {utilRightLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-[12px] font-medium text-foreground/55 transition-colors duration-200 hover:text-foreground/90 focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-2"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Row 2 — Main: logo · search · hotline · cart */}
      <div className="relative bg-header">
        <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-5 md:px-6 py-3 md:py-4 lg:py-5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
            <BrandLogo size="default" />

            {/* Live search (desktop/tablet) — premium pill */}
            <div className="hidden md:block flex-1 max-w-3xl">
              <div className="relative rounded-full shadow-[0_6px_20px_-14px_rgba(15,30,60,0.22)]">
                <LiveSearch />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Tablet cart pill (md only, hidden on lg) */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="relative hidden md:inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full border border-header-border bg-white text-foreground/80 shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground"
              >
                <ShoppingCart className="h-[18px] w-[18px]" aria-hidden strokeWidth={2.1} />
                {count > 0 && (
                  <span
                    aria-hidden
                    className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-extrabold text-white ring-2 ring-white"
                  >
                    {count}
                  </span>
                )}
              </button>

              {/* Hotline (desktop) */}
              <a
                href="tel:8133247325"
                aria-label="Call hotline 813-324-7325"
                className="group hidden lg:flex items-center gap-3 rounded-full border border-header-border bg-white pl-1.5 pr-4 py-1.5 shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:border-sage/40 hover:shadow-[0_8px_22px_-10px_rgba(15,30,60,0.28)]"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]" style={{ background: "var(--gradient-sage)" }}>
                    <Phone className="h-[16px] w-[16px]" aria-hidden strokeWidth={2.25} />
                  </span>
                  <span className="leading-[1.05]">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-sage">Call us</span>
                    <span className="block text-[14px] font-extrabold tracking-[-0.01em] text-party-green-deep tabular-nums">(813) 324-7325</span>
                  </span>
              </a>

              {/* Cart (desktop only) */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="group hidden lg:flex items-center gap-3 rounded-full border border-header-border bg-white pl-1.5 pr-4 py-1.5 shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[hsl(var(--gold))]/40 hover:shadow-[0_8px_22px_-10px_rgba(15,30,60,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--gold))]/40"
              >
                <span className="relative grid h-9 w-9 place-items-center rounded-full text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]" style={{ background: "var(--gradient-primary)" }}>
                    <ShoppingCart className="h-[16px] w-[16px]" aria-hidden strokeWidth={2.25} />
                    {count > 0 && (
                      <span
                        aria-hidden
                        className="absolute -top-1.5 -right-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-extrabold text-white shadow-[0_2px_6px_-1px_rgba(220,38,38,0.45)] ring-[2px] ring-white"
                      >
                        {count}
                      </span>
                    )}
                  </span>
                  <span className="leading-[1.05] text-left">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[hsl(var(--gold))]">Your cart</span>
                    <span className="block text-[14px] font-extrabold tracking-[-0.01em] text-party-green-deep tabular-nums">{fmt.format(subtotal)}</span>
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
          <div className="mt-2.5 md:hidden">
            <LiveSearch variant="compact" placeholder="Search for products…" />
          </div>
        </div>
        {/* subtle hairline bottom border */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-header-border" />
      </div>

      {/* Row 3 — Premium light-blue ribbon nav */}
      <div
        className="hidden lg:block relative font-rounded"
        style={{ background: "linear-gradient(180deg, hsl(210 72% 96%) 0%, hsl(212 68% 94%) 100%)" }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35]" style={{ backgroundImage: "radial-gradient(circle at 15% 50%, hsl(214 88% 52% / 0.12) 0%, transparent 35%), radial-gradient(circle at 85% 50%, hsl(214 88% 52% / 0.08) 0%, transparent 40%)" }} />
        <div aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, hsl(var(--nav-border)), transparent)" }} />
        <div className="relative mx-auto w-full max-w-[1450px] px-4 md:px-6 py-3">
          <GroupedShopNavBar />
        </div>
      </div>
    </header>
  );
};

export default Header;