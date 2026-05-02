import { useEffect, useState } from "react";
import { Heart, MapPin, Phone, Search, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/lib/woo";
import InstantSearchOverlay from "@/components/search/InstantSearchOverlay";
import BrandLogo from "@/components/brand/BrandLogo";
import ShopMenu from "@/components/nav/ShopMenu";
import MobileNav from "@/components/nav/MobileNav";

const topLeftLinks = ["About Us", "Contact Us", "Delivery", "Color Chart"];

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
    <header className="sticky top-0 z-30 w-full bg-header text-foreground border-b border-header-border/60 backdrop-blur supports-[backdrop-filter]:bg-header/95" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Top utility bar — desktop only */}
      <div className="hidden lg:block border-b border-header-border">
        <div className="mx-auto flex h-9 w-full max-w-[1450px] items-center justify-between px-4 md:px-6 text-xs text-header-muted">
          <nav aria-label="Secondary" className="flex items-center">
            {topLeftLinks.map((label, i) => (
              <div key={label} className="flex items-center">
                {i > 0 && <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />}
                <a
                  href="#"
                  className="rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {label}
                </a>
              </div>
            ))}
          </nav>
          <div className="flex items-center">
            <a
              href="#"
              aria-label="Find a store location"
              className="flex items-center gap-1.5 rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              Store Locations
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a
              href="tel:8133247325"
              aria-label="Call us at 813-324-7325"
              className="flex items-center gap-1.5 rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              813-324-7325
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a
              href="#"
              aria-label="View your wishlist"
              className="flex items-center gap-1.5 rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden />
              Wishlist
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a
              href="#"
              aria-label="Your account"
              className="rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <User className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </div>

      {/* Main nav row */}
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-3 md:py-4">
        <div className="relative flex items-center justify-between gap-2 sm:gap-3 lg:gap-6">
          {/* Mobile drawer trigger (phones only) */}
          <div className="md:hidden">
            <MobileNav trigger="hamburger" />
          </div>

          {/* Tablet "Browse" pill (md → lg) */}
          <div className="hidden md:block lg:hidden">
            <MobileNav trigger="pill" />
          </div>

          <BrandLogo size="default" withTagline />

          {/* Shop dropdown (desktop) */}
          <div className="hidden lg:block">
            <ShopMenu />
          </div>

          {/* Search — opens overlay */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-expanded={searchOpen}
            aria-controls="instant-search-overlay"
            aria-label="Open product search"
            className="hidden md:flex flex-1 max-w-2xl items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span>Search products…</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href="#"
              aria-label="Your account"
              className="hidden md:flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <User className="h-5 w-5" aria-hidden />
            </a>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-foreground hover:bg-sage hover:text-sage-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden />
              <span className="sr-only" aria-live="polite">
                {count > 0 ? `${count} item${count === 1 ? "" : "s"} in cart` : "Cart is empty"}
              </span>
              {count > 0 && (
                <span
                  aria-hidden
                  className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white"
                >
                  {count}
                </span>
              )}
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
          className="mt-3 md:hidden flex w-full items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Search className="h-4 w-4" aria-hidden />
          <span>Search products…</span>
        </button>
      </div>

      <InstantSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Header;
