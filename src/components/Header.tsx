import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/woo";
import InstantSearchOverlay from "@/components/search/InstantSearchOverlay";

const topLeftLinks = ["About Us", "Contact Us", "Delivery", "Color Chart"];
const mainLinks: { label: string; href: string }[] = [
  { label: "Shop", href: "/shop" },
  { label: "Balloon Menu", href: "/shop?category=balloons" },
  { label: "Balloon Book", href: "/shop?category=balloons" },
];

const logoLetters = [
  { char: "P", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "R", color: "text-logo-yellow" },
  { char: "T", color: "text-logo-green" },
  { char: "Y", color: "text-logo-blue" },
];

const planetLetters = [
  { char: "P", color: "text-logo-purple" },
  { char: "L", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "N", color: "text-logo-green" },
  { char: "E", color: "text-logo-blue" },
  { char: "T", color: "text-logo-purple" },
];

const Logo = ({ size = "default" }: { size?: "sm" | "default" }) => {
  const sizeClass = size === "sm" ? "text-lg" : "text-lg sm:text-2xl md:text-3xl";
  return (
    <Link
      to="/"
      className="flex flex-col items-center font-extrabold leading-none tracking-tight select-none shrink-0"
      aria-label="Party Planet home"
    >
      <div className={`flex items-center gap-0.5 sm:gap-1 ${sizeClass} drop-shadow-sm`}>
        {logoLetters.map((l, i) => (
          <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 hsl(var(--foreground) / 0.25)" }}>
            {l.char}
          </span>
        ))}
      </div>
      <div className={`mt-0.5 flex items-center gap-0.5 sm:gap-1 ${sizeClass} drop-shadow-sm`}>
        {planetLetters.map((l, i) => (
          <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 hsl(var(--foreground) / 0.25)" }}>
            {l.char}
          </span>
        ))}
      </div>
    </Link>
  );
};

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
        {/* Top line: hamburger (mobile) + logo + actions */}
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
            <SheetContent side="left" className="w-[85vw] max-w-sm bg-header p-0 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-header-border px-5 py-4">
                <Logo size="sm" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-sage-soft"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] gap-1 text-base font-medium text-foreground">
                {mainLinks.map((l) => (
                  <Link
                    key={l.label}
                    to={l.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md py-3 px-3 hover:bg-sage-soft"
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="my-2 h-px bg-header-border" />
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
              </nav>
            </SheetContent>
          </Sheet>

          <Logo />

          {/* Search — routes to /search */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden md:flex flex-1 max-w-2xl items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span>Search products…</span>
          </button>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-semibold text-foreground shrink-0">
            {mainLinks.map((l) => (
              <Link key={l.label} to={l.href} className="hover:text-sage transition-colors whitespace-nowrap">
                {l.label}
              </Link>
            ))}
          </nav>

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

        {/* Mobile search — routes to /search */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mt-3 md:hidden flex w-full items-center gap-2 rounded-full border border-header-border bg-background px-4 h-11 text-sm text-header-muted text-left"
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
