import { HelpCircle, Info, MapPin, Palette, PartyPopper, Phone, Search, ShoppingCart, Sparkles, Truck } from "lucide-react";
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
      {/* Row 1 — Festive party utility bar (desktop only) */}
      <div
        className="relative hidden lg:block overflow-hidden text-white"
        style={{
          background:
            "linear-gradient(90deg,#7a1f5b 0%,#c2185b 22%,#e94560 44%,#f59e0b 66%,#10b981 88%,#0ea5e9 100%)",
        }}
      >
        {/* Floating confetti dots */}
        <span aria-hidden className="pointer-events-none absolute left-[8%] top-1 h-1.5 w-1.5 rounded-sm bg-white/80 rotate-12" />
        <span aria-hidden className="pointer-events-none absolute left-[22%] bottom-1 h-1.5 w-1.5 rounded-sm bg-yellow-200 -rotate-12" />
        <span aria-hidden className="pointer-events-none absolute left-[44%] top-1.5 h-1 w-1 rounded-full bg-white" />
        <span aria-hidden className="pointer-events-none absolute left-[68%] bottom-1.5 h-1.5 w-1.5 rounded-sm bg-pink-200 rotate-45" />
        <span aria-hidden className="pointer-events-none absolute left-[84%] top-1 h-1 w-1 rounded-full bg-yellow-300" />
        <Sparkles aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-yellow-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
        <PartyPopper aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-yellow-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />

        <div className="relative mx-auto flex h-10 w-full max-w-[1450px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 ring-1 ring-white/25 backdrop-blur-sm">
              <span aria-hidden className="text-[13px] leading-none">🎈</span>
              <span className="grid h-4 w-4 place-items-center rounded-full bg-white/25">
                <MapPin className="h-2.5 w-2.5 text-white" aria-hidden strokeWidth={2.75} />
              </span>
              <span className="text-[12px] font-extrabold tracking-tight text-white">Tampa, FL</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 ring-1 ring-white/25 backdrop-blur-sm">
              <span aria-hidden className="text-[13px] leading-none">🚚</span>
              <span className="text-[12px] font-extrabold tracking-tight text-white">
                Same-day balloon delivery across Tampa Bay!
              </span>
              <span aria-hidden className="text-[13px] leading-none">🎉</span>
            </span>
          </div>
          <nav aria-label="Help" className="flex items-center gap-1">
            {utilRightLinks.map((l) => {
              const Icon = l.Icon;
              return (
                <a
                  key={l.label}
                  href={l.href}
                  className="group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-extrabold tracking-tight text-white transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200"
                >
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20 ring-1 ring-white/40 transition-colors group-hover:bg-white/35">
                    <Icon className="h-3 w-3 text-white" aria-hidden strokeWidth={2.5} />
                  </span>
                  {l.label}
                </a>
              );
            })}
          </nav>
        </div>
        {/* Candy-stripe bottom border */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg,#fde047 0 10px,#ef4444 10px 20px,#22c55e 20px 30px,#3b82f6 30px 40px,#a855f7 40px 50px)",
          }}
        />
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
        <Sparkles aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gold/90" />
        <Sparkles aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gold/90" />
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
