import { useState } from "react";
import { Heart, MapPin, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const topLeftLinks = ["About Us", "Contact Us", "Delivery", "Color Chart"];
const mainLinks = ["All Categories", "Balloon Menu", "Balloon Book"];

const logoLetters: { char: string; color: string }[] = [
  { char: "P", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "R", color: "text-logo-yellow" },
  { char: "T", color: "text-logo-green" },
  { char: "Y", color: "text-logo-blue" },
];

const planetLetters: { char: string; color: string }[] = [
  { char: "P", color: "text-logo-purple" },
  { char: "L", color: "text-logo-red" },
  { char: "A", color: "text-logo-orange" },
  { char: "N", color: "text-logo-green" },
  { char: "E", color: "text-logo-blue" },
  { char: "T", color: "text-logo-purple" },
];

const Logo = ({ size = "md" }: { size?: "sm" | "md" }) => (
  <a
    href="#"
    className="flex flex-col items-center leading-none font-extrabold tracking-tight select-none shrink-0"
    aria-label="Party Planet home"
  >
    <div className={`flex items-center gap-1 drop-shadow-sm ${size === "sm" ? "text-xl" : "text-2xl md:text-3xl"}`}>
      {logoLetters.map((l, i) => (
        <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 hsl(var(--foreground) / 0.25)" }}>
          {l.char}
        </span>
      ))}
    </div>
    <div className={`mt-0.5 flex items-center gap-1 drop-shadow-sm ${size === "sm" ? "text-xl" : "text-2xl md:text-3xl"}`}>
      {planetLetters.map((l, i) => (
        <span key={i} className={l.color} style={{ textShadow: "2px 2px 0 hsl(var(--foreground) / 0.25)" }}>
          {l.char}
        </span>
      ))}
    </div>
  </a>
);

const SearchBar = ({ className = "" }: { className?: string }) => (
  <div className={`relative w-full ${className}`}>
    <input
      type="search"
      placeholder="Search for products"
      className="h-11 w-full rounded-full border border-header-border bg-background pl-5 pr-12 text-sm placeholder:text-header-muted focus:outline-none focus:ring-2 focus:ring-sage/40"
    />
    <button
      type="button"
      aria-label="Search"
      className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-header-muted hover:text-foreground transition-colors"
    >
      <Search className="h-4 w-4" />
    </button>
  </div>
);

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full bg-header text-foreground">
      {/* Top utility bar — desktop only */}
      <div className="hidden lg:block border-b border-header-border">
        <div className="container flex h-9 items-center justify-between text-xs text-header-muted">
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
      <div className="container flex items-center gap-3 md:gap-4 lg:gap-6 py-3 md:py-4">
        {/* Mobile hamburger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open menu"
              className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[85vw] max-w-[360px] bg-header p-0">
            <SheetHeader className="border-b border-header-border px-5 py-4 text-left">
              <SheetTitle>
                <Logo size="sm" />
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 p-4">
              {mainLinks.map((l) => (
                <a key={l} href="#" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-base font-semibold text-foreground hover:bg-sage-soft">
                  {l}
                </a>
              ))}
              <div className="my-2 h-px bg-header-border" />
              {topLeftLinks.map((l) => (
                <a key={l} href="#" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-sage-soft">
                  {l}
                </a>
              ))}
              <div className="my-2 h-px bg-header-border" />
              <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-sage-soft">
                <MapPin className="h-4 w-4" /> Store Locations
              </a>
              <a href="tel:8133247325" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-sage-soft">
                <Phone className="h-4 w-4" /> 813-324-7325
              </a>
              <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-sage-soft">
                <Heart className="h-4 w-4" /> Wishlist
              </a>
              <a href="#" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-foreground/80 hover:bg-sage-soft">
                <User className="h-4 w-4" /> Account
              </a>
            </div>
          </SheetContent>
        </Sheet>

        <Logo />

        {/* All Categories pill — desktop only */}
        <button
          type="button"
          className="hidden lg:inline-flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-sage-foreground shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Menu className="h-4 w-4" />
          All Categories
        </button>

        {/* Search — visible on tablet/desktop inline; mobile shows below */}
        <div className="hidden md:block flex-1 max-w-2xl">
          <SearchBar />
        </div>

        <nav className="hidden xl:flex items-center gap-6 text-sm font-semibold text-foreground">
          <a href="#" className="hover:text-sage transition-colors whitespace-nowrap">Balloon Menu</a>
          <a href="#" className="hover:text-sage transition-colors whitespace-nowrap">Balloon Book</a>
        </nav>

        {/* Account icon — tablet/desktop only (mobile lives in drawer) */}
        <a
          href="#"
          aria-label="Account"
          className="hidden md:flex lg:hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-sage-soft transition-colors"
        >
          <User className="h-5 w-5" />
        </a>

        {/* Cart — always visible */}
        <a
          href="#"
          aria-label="Cart, 1 item"
          className="relative ml-auto md:ml-0 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-foreground hover:bg-sage hover:text-sage-foreground transition-colors"
        >
          <ShoppingCart className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white">
            1
          </span>
        </a>
      </div>

      {/* Mobile-only search row (prominent under nav) */}
      <div className="md:hidden container pb-3">
        <SearchBar />
      </div>
    </header>
  );
};

export default Header;
