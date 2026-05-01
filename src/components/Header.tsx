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

  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

  return (
    <header className="sticky top-0 z-30 w-full bg-header text-foreground border-b border-header-border/60 backdrop-blur supports-[backdrop-filter]:bg-header/95" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Top utility bar — desktop only */}
      <div className="hidden lg:block border-b border-header-border">
        <div className="mx-auto flex h-9 w-full max-w-[1450px] items-center justify-between px-4 md:px-6 text-xs text-header-muted">
          <nav className="flex items-center">
            {topLeftLinks.map((label, i) => (
              <div key={label} className="flex items-center">
                {i > 0 && <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />}
                <a href="#" className="hover:text-foreground transition-colors">{label}</a>
              </div>
            ))}
          </nav>
          <div className="flex items-center">
            <a href="#" className="flex items-center gap-1.5 hover:text-foreground transition-colors">
              <MapPin className="h-3.5 w-3.5" />
              Store Locations
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a href="tel:8133247325" className="flex items-center gap-1.5 hover:text-foreground transition-colors">
              <Phone className="h-3.5 w-3.5" />
              813-324-7325
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a href="#" className="flex items-center gap-1.5 hover:text-foreground transition-colors">
              <Heart className="h-3.5 w-3.5" />
              Wishlist
            </a>
            <span className="mx-3 h-3 w-px bg-header-border" aria-hidden />
            <a href="#" aria-label="Account" className="hover:text-foreground transition-colors">
              <User className="h-4 w-4" />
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

          {/* Search trigger (desktop & tablet) */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
            className="group hidden md:flex flex-1 max-w-2xl items-center gap-3 rounded-full border border-header-border bg-background pl-4 pr-2 h-11 text-sm text-header-muted text-left transition-all hover:border-foreground/30 hover:text-foreground hover:shadow-sm"
          >
            <Search className="h-4 w-4 shrink-0 transition-colors group-hover:text-foreground" aria-hidden />
            <span className="flex-1 truncate">Search products, categories &amp; more…</span>
            <kbd className="hidden lg:inline-flex h-7 items-center gap-0.5 rounded-md border border-header-border bg-muted/50 px-1.5 text-[11px] font-semibold text-foreground/55">
              <span className="text-[12px] leading-none">{isMac ? "⌘" : "Ctrl"}</span>
              <span>K</span>
            </kbd>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href="#"
              aria-label="Account"
              className="hidden md:flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors"
            >
              <User className="h-5 w-5" />
            </a>
            {/* Mobile search icon — opens overlay */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-foreground hover:bg-sage hover:text-sage-foreground transition-colors"
            >
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <InstantSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Header;
