import { useEffect, useState } from "react";
import { Heart, Phone, Search, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/lib/woo";
import InstantSearchOverlay from "@/components/search/InstantSearchOverlay";
import BrandLogo from "@/components/brand/BrandLogo";
import ShopNavBar from "@/components/nav/ShopNavBar";
import MobileNav from "@/components/nav/MobileNav";

const utilLeftLinks = [
  { label: "About Us", href: "#" },
  { label: "Our Partners", href: "#" },
  { label: "Work With Us", href: "#" },
];
const utilRightLinks = [
  { label: "Track Your Order", href: "#" },
  { label: "Contact Us", href: "#" },
  { label: "FAQs", href: "#" },
];

const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, open: openCart } = useCart();

  // Global ⌘K / Ctrl+K shortcut to open search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className="sticky top-0 z-30 w-full bg-header text-foreground border-b border-header-border/60 backdrop-blur supports-[backdrop-filter]:bg-header/95"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Row 1 — Dark utility bar (desktop only) */}
      <div className="hidden lg:block bg-[hsl(248_55%_10%)] text-white/80">
        <div className="mx-auto flex h-9 w-full max-w-[1450px] items-center justify-between px-4 md:px-6 text-[12px] font-medium tracking-tight">
          <nav aria-label="About" className="flex items-center gap-6">
            {utilLeftLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <nav aria-label="Help" className="flex items-center gap-6">
            {utilRightLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="rounded transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Row 2 — Main: logo · search · hotline · cart */}
      <div className="bg-header">
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-6">
            {/* Mobile drawer trigger */}
            <div className="lg:hidden">
              <MobileNav trigger="hamburger" />
            </div>

            <BrandLogo size="default" />

            {/* Big rounded search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-expanded={searchOpen}
              aria-controls="instant-search-overlay"
              aria-label="Open product search"
              className="hidden md:flex group relative flex-1 max-w-3xl items-center gap-2 rounded-full bg-background h-12 pl-5 pr-2 text-[14px] text-header-muted text-left ring-1 ring-header-border transition-all hover:ring-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
            >
              <span className="flex-1">Search for products…</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-party-green text-background transition-transform group-hover:scale-105">
                <Search className="h-4 w-4" aria-hidden />
              </span>
            </button>

            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              {/* Hotline (desktop) */}
              <a
                href="tel:8133247325"
                aria-label="Call hotline 813-324-7325"
                className="hidden lg:flex items-center gap-2.5 rounded-full pl-1 pr-2 transition-colors hover:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-header-border">
                  <Phone className="h-4 w-4" aria-hidden strokeWidth={2.25} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13px] font-semibold tracking-tight text-foreground">
                    Hotline 24/7
                  </span>
                  <span className="block text-[12px] text-header-muted">
                    (813) 324-7325
                  </span>
                </span>
              </a>

              {/* Cart */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
                className="relative flex items-center gap-2.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
              >
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-sage-soft text-foreground transition-colors hover:bg-sage hover:text-sage-foreground">
                  <ShoppingCart className="h-5 w-5" aria-hidden />
                  {count > 0 && (
                    <span
                      aria-hidden
                      className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white"
                    >
                      {count}
                    </span>
                  )}
                </span>
                <span className="hidden xl:block leading-tight text-left">
                  <span className="block text-[13px] font-semibold tracking-tight text-badge-red">
                    $0.00
                  </span>
                  <span className="block text-[12px] text-header-muted">
                    {count} item{count === 1 ? "" : "s"}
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

          {/* Mobile search */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-expanded={searchOpen}
            aria-controls="instant-search-overlay"
            aria-label="Open product search"
            className="mt-3 md:hidden flex w-full items-center gap-2 rounded-full bg-background h-11 pl-4 pr-2 text-sm text-header-muted text-left ring-1 ring-header-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green"
          >
            <span className="flex-1">Search for products…</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-party-green text-background">
              <Search className="h-4 w-4" aria-hidden />
            </span>
          </button>
        </div>
      </div>

      {/* Row 3 — Green nav strip with horizontal mega-nav */}
      <div className="hidden lg:block bg-party-green text-background">
        <div className="mx-auto flex h-12 w-full max-w-[1450px] items-stretch justify-between px-4 md:px-6">
          <ShopNavBar />
          <div className="flex items-center gap-6 text-[13.5px] font-semibold tracking-tight">
            <a
              href="#"
              className="inline-flex items-center gap-1.5 rounded transition-colors hover:text-background/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60"
            >
              <Heart className="h-4 w-4" aria-hidden />
              Wishlist
            </a>
            <span className="h-4 w-px bg-background/25" aria-hidden />
            <a
              href="#"
              className="inline-flex items-center gap-1.5 rounded transition-colors hover:text-background/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/60"
            >
              <User className="h-4 w-4" aria-hidden />
              Login / Register
            </a>
          </div>
        </div>
      </div>

      <InstantSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Header;
