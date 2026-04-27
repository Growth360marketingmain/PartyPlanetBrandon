import { useState } from "react";
import { Heart, MapPin, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import partyPlanetLogo from "@/assets/party-planet-logo.png";

const topLeftLinks = ["About Us", "Contact Us", "Delivery", "Color Chart"];
const mainLinks = ["Balloon Menu", "Balloon Book"];

const Logo = ({ size = "default" }: { size?: "sm" | "default" }) => {
  const heightClass = size === "sm" ? "h-9" : "h-12 sm:h-16 md:h-20";
  return (
    <a
      href="#"
      className="flex items-center select-none shrink-0"
      aria-label="Party Planet home"
    >
      <img
        src={partyPlanetLogo}
        alt="Party Planet"
        width={1024}
        height={1024}
        loading="eager"
        decoding="async"
        className={`${heightClass} w-auto object-contain drop-shadow-sm`}
      />
    </a>
  );
};

const SearchInput = ({ autoFocus = false }: { autoFocus?: boolean }) => (
  <div className="relative w-full">
    <input
      type="search"
      placeholder="Search for products"
      autoFocus={autoFocus}
      className="h-11 w-full rounded-full border border-header-border bg-background pl-4 sm:pl-5 pr-12 text-base sm:text-sm placeholder:text-header-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
    />
    <button
      type="button"
      aria-label="Search"
      className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-header-muted hover:text-foreground transition-colors"
    >
      <Search className="h-4 w-4" />
    </button>
  </div>
);

const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full bg-header text-foreground" style={{ paddingTop: "env(safe-area-inset-top)" }}>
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
        <div className="flex items-center justify-between gap-2 sm:gap-3 lg:gap-6">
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
                <a href="#" className="flex items-center gap-3 rounded-md py-3 px-3 hover:bg-sage-soft">
                  <Menu className="h-5 w-5" /> All Categories
                </a>
                {mainLinks.map((label) => (
                  <a key={label} href="#" className="rounded-md py-3 px-3 hover:bg-sage-soft">
                    {label}
                  </a>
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

          {/* Desktop: All Categories + search inline */}
          <button
            type="button"
            className="hidden lg:inline-flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-sage-foreground shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Menu className="h-4 w-4" />
            All Categories
          </button>

          <div className="hidden md:block flex-1 max-w-2xl">
            <SearchInput />
          </div>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-semibold text-foreground shrink-0">
            {mainLinks.map((label) => (
              <a key={label} href="#" className="hover:text-sage transition-colors whitespace-nowrap">
                {label}
              </a>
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
            <a
              href="#"
              aria-label="Cart, 1 item"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-foreground hover:bg-sage hover:text-sage-foreground transition-colors"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white">
                1
              </span>
            </a>
          </div>
        </div>

        {/* Mobile search row */}
        <div className="mt-3 md:hidden">
          <SearchInput />
        </div>
      </div>
    </header>
  );
};

export default Header;
