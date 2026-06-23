import { HelpCircle, Info, MapPin, Palette, Phone, Search, ShoppingCart, Truck } from "lucide-react";
import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";

const utilRightLinks = [
  { label: "Color Chart", href: "/color-chart", Icon: Palette },
  { label: "Contact", href: "/contact", Icon: Phone },
  { label: "FAQs", href: "#", Icon: HelpCircle },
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
      {/* Row 1 — Soft airy utility bar with playful icon details */}
      <div
        className="relative hidden lg:block overflow-hidden"
        style={{ background: "linear-gradient(90deg, hsl(340 50% 97%) 0%, hsl(160 45% 97%) 50%, hsl(210 50% 97%) 100%)" }}
      >
        {/* Subtle confetti dot decorations */}
        <span className="pointer-events-none absolute left-[12%] top-1 h-1.5 w-1.5 rounded-full bg-[hsl(var(--logo-pink)/0.35)]" />
        <span className="pointer-events-none absolute left-[28%] top-[6px] h-1 w-1 rounded-full bg-[hsl(var(--logo-yellow)/0.35)]" />
        <span className="pointer-events-none absolute right-[18%] top-1.5 h-1.5 w-1.5 rounded-full bg-[hsl(var(--logo-mint)/0.3)]" />
        <span className="pointer-events-none absolute right-[38%] top-[5px] h-1 w-1 rounded-full bg-[hsl(var(--logo-blue)/0.3)]" />
        <div className="relative mx-auto flex h-9 w-full max-w-[1450px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-0.5 text-[11.5px] font-semibold tracking-tight text-foreground/75 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <span aria-hidden>🎈</span>
              Tampa, FL
            </span>
            <span className="h-3 w-px bg-foreground/10" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-0.5 text-[11.5px] font-semibold tracking-tight text-foreground/75 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <span aria-hidden>🚚</span>
              Same-day balloon delivery across Tampa Bay
            </span>
          </div>
          <nav aria-label="Help" className="flex items-center gap-4 font-rounded">
            {utilRightLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-[11.5px] font-semibold text-foreground/60 transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-2"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Row 2 — Main: logo · search · hotline · cart */}
      <div className="relative bg-header">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-3.5 md:py-5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
            <BrandLogo size="default" />

            {/* Live search (desktop/tablet) — gold-bordered pill */}
            <div className="hidden md:block flex-1 max-w-3xl">
              <div
                className="relative rounded-full p-[2px] shadow-[0_6px_20px_-10px_rgba(20,30,50,0.25)]"
                style={{ background: "linear-gradient(135deg, hsl(var(--gold)) 0%, hsl(44 70% 78%) 50%, hsl(var(--gold)) 100%)" }}
              >
                <LiveSearch />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Hotline (desktop) — gold-bordered pill */}
              <a
                href="tel:8133247325"
                aria-label="Call hotline 813-324-7325"
                className="group hidden lg:block rounded-full p-[2px] shadow-[0_6px_20px_-10px_rgba(20,30,50,0.25)] transition-transform duration-300 hover:-translate-y-0.5"
                style={{ background: "linear-gradient(135deg, hsl(var(--gold)) 0%, hsl(44 70% 78%) 50%, hsl(var(--gold)) 100%)" }}
              >
                <span className="flex items-center gap-3 rounded-full bg-white pl-1.5 pr-4 py-1.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-party-green text-background shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]">
                    <Phone className="h-[16px] w-[16px]" aria-hidden strokeWidth={2.25} />
                  </span>
                  <span className="leading-[1.05]">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold">Call us</span>
                    <span className="block text-[14px] font-extrabold tracking-[-0.01em] text-party-green-deep tabular-nums">(813) 324-7325</span>
                  </span>
                </span>
              </a>

              {/* Cart (desktop only) — gold-bordered pill */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="group hidden lg:block rounded-full p-[2px] shadow-[0_6px_20px_-10px_rgba(20,30,50,0.25)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
                style={{ background: "linear-gradient(135deg, hsl(var(--gold)) 0%, hsl(44 70% 78%) 50%, hsl(var(--gold)) 100%)" }}
              >
                <span className="flex items-center gap-3 rounded-full bg-white pl-1.5 pr-4 py-1.5">
                  <span className="relative grid h-9 w-9 place-items-center rounded-full bg-party-green text-background shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]">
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
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold">Your cart</span>
                    <span className="block text-[14px] font-extrabold tracking-[-0.01em] text-party-green-deep tabular-nums">{fmt.format(subtotal)}</span>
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
        {/* gold double-line bottom border */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: "linear-gradient(180deg, hsl(var(--gold)) 0%, hsl(var(--gold)) 33%, transparent 33%, transparent 66%, hsl(var(--gold)/0.85) 66%)" }} />
      </div>

      {/* Row 3 — Deep green nav strip with horizontal mega-nav */}
      <div
        className="hidden lg:block relative text-background"
        style={{ background: "linear-gradient(180deg, hsl(158 70% 16%) 0%, hsl(160 75% 13%) 100%)" }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, hsl(var(--gold)/0.35) 0%, transparent 40%), radial-gradient(circle at 80% 50%, hsl(var(--gold)/0.3) 0%, transparent 40%)" }} />
        <div className="relative mx-auto flex h-14 w-full max-w-[1450px] items-stretch px-4 md:px-6">
          <GroupedShopNavBar />
        </div>
        {/* gold double-line bottom border */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: "linear-gradient(180deg, hsl(var(--gold)) 0%, hsl(var(--gold)) 33%, transparent 33%, transparent 66%, hsl(var(--gold)/0.85) 66%)" }} />
      </div>
    </header>
  );
};

export default Header;