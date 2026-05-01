import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/woo";
import InstantSearchOverlay from "@/components/search/InstantSearchOverlay";
import BrandLogo from "@/components/brand/BrandLogo";
import MegaMenu from "@/components/nav/MegaMenu";
import CategorySidebar from "@/components/shop/CategorySidebar";

const topLeftLinks = ["About Us", "Contact Us", "Delivery", "Color Chart"];

const Header = () => {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, open: openCart } = useCart();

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
          {/* Mobile hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors -ml-1"
              >
                <Menu className="h-6 w-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[88vw] max-w-sm bg-header p-0 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-header-border px-5 py-4">
                <BrandLogo size="sm" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-sage-soft"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-foreground">
                <Link
                  to="/shop"
                  onClick={() => setOpen(false)}
                  className="mb-2 rounded-md py-3 px-3 text-base font-semibold hover:bg-sage-soft"
                >
                  Shop all
                </Link>
                <div onClick={() => setOpen(false)}>
                  <CategorySidebar />
                </div>
                <div className="my-4 h-px bg-header-border" />
                {topLeftLinks.map((label) => (
                  <a key={label} href="#" className="rounded-md py-3 px-3 text-sm hover:bg-sage-soft">
                    {label}
                  </a>
                ))}
                <div className="my-2 h-px bg-header-border" />
                <a href="#" className="flex items-center gap-3 rounded-md py-3 px-3 text-sm hover:bg-sage-soft">
                  <MapPin className="h-4 w-4" /> Store Locations
                </a>
                <a href="tel:8133247325" className="flex items-center gap-3 rounded-md py-3 px-3 text-sm hover:bg-sage-soft">
                  <Phone className="h-4 w-4" /> 813-324-7325
                </a>
                <a href="#" className="flex items-center gap-3 rounded-md py-3 px-3 text-sm hover:bg-sage-soft">
                  <Heart className="h-4 w-4" /> Wishlist
                </a>
                <a href="#" className="flex items-center gap-3 rounded-md py-3 px-3 text-sm hover:bg-sage-soft">
                  <User className="h-4 w-4" /> Account
                </a>
              </div>
            </SheetContent>
          </Sheet>

          <BrandLogo size="default" withTagline />

          {/* Search — routes to /search */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden md:flex flex-1 max-w-2xl items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span>Search products…</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href="#"
              aria-label="Account"
              className="hidden md:flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors"
            >
              <User className="h-5 w-5" />
            </a>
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

        {/* Mobile search */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mt-3 md:hidden flex w-full items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left"
        >
          <Search className="h-4 w-4" aria-hidden />
          <span>Search products…</span>
        </button>
      </div>

      {/* Desktop mega menu strip */}
      <div className="hidden lg:block border-t border-header-border/60">
        <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6">
          <div className="flex h-12 items-center justify-center">
            <MegaMenu />
          </div>
        </div>
      </div>

      <InstantSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Header;
