import { useCallback, useEffect, useState } from "react";
import { Heart, MapPin, Phone, Search, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/lib/woo";
import InstantSearchOverlay from "@/components/search/InstantSearchOverlay";
import BrandLogo from "@/components/brand/BrandLogo";
import ShopMenu from "@/components/nav/ShopMenu";
import MobileNav from "@/components/nav/MobileNav";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const SITE_LINKS = [
  { label: "About Us",    href: "/about" },
  { label: "Contact Us",  href: "/contact" },
  { label: "Delivery",    href: "/delivery" },
  { label: "Color Chart", href: "/color-chart" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components — each has a single responsibility
// ─────────────────────────────────────────────────────────────────────────────

/** Thin separator rendered between inline nav items */
const Divider = () => (
  <span className="h-3 w-px bg-header-border shrink-0" aria-hidden="true" />
);

/** Reusable focus + hover class for all interactive header elements */
const interactiveBase =
  "rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// ── Top utility bar ──────────────────────────────────────────────────────────

const UtilityBar = () => (
  <div className="hidden lg:block border-b border-header-border/70">
    <div className="mx-auto flex h-8 w-full max-w-[1450px] items-center justify-between px-6 text-[11px] tracking-wide text-header-muted">

      {/* Left: page links */}
      <nav aria-label="Site pages">
        <ul className="flex items-center gap-4 list-none m-0 p-0">
          {SITE_LINKS.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                className={`${interactiveBase} hover:text-foreground`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Right: contact + account links */}
      <nav aria-label="Utility links">
        <ul className="flex items-center gap-3 list-none m-0 p-0">
          <li>
            <a
              href="/stores"
              aria-label="Find a store location"
              className={`${interactiveBase} flex items-center gap-1.5 hover:text-foreground`}
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Store Locations
            </a>
          </li>
          <li aria-hidden="true"><Divider /></li>
          <li>
            <a
              href="tel:8133247325"
              aria-label="Call us at 813-324-7325"
              className={`${interactiveBase} flex items-center gap-1.5 hover:text-foreground`}
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              813-324-7325
            </a>
          </li>
          <li aria-hidden="true"><Divider /></li>
          <li>
            <a
              href="/wishlist"
              aria-label="View your wishlist"
              className={`${interactiveBase} flex items-center gap-1.5 hover:text-foreground`}
            >
              <Heart className="h-3 w-3" aria-hidden="true" />
              Wishlist
            </a>
          </li>
          <li aria-hidden="true"><Divider /></li>
          <li>
            <a
              href="/account"
              aria-label="Your account"
              className={`${interactiveBase} flex p-0.5 hover:text-foreground`}
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </nav>

    </div>
  </div>
);

// ── Search trigger button (shared between desktop + mobile) ──────────────────

interface SearchTriggerProps {
  onClick: () => void;
  isOpen: boolean;
  className?: string;
  showKbd?: boolean;
}

const SearchTrigger = ({ onClick, isOpen, className = "", showKbd = false }: SearchTriggerProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-expanded={isOpen}
    aria-controls="instant-search-overlay"
    aria-label="Open product search"
    className={`
      flex items-center gap-2.5 rounded-full border border-header-border
      bg-background/80 px-4 h-10 text-sm text-header-muted text-left
      transition-all duration-150
      hover:border-foreground/25 hover:bg-background hover:text-foreground
      hover:shadow-sm
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
      ${className}
    `}
  >
    <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    <span className="flex-1">Search products…</span>
    {showKbd && (
      <kbd
        aria-hidden="true"
        className="ml-1 hidden lg:inline-flex items-center rounded border border-header-border/80 bg-header px-1.5 py-px text-[10px] font-mono text-header-muted/70 leading-none"
      >
        ⌘K
      </kbd>
    )}
  </button>
);

// ── Cart button ──────────────────────────────────────────────────────────────

interface CartButtonProps {
  count: number;
  onClick: () => void;
}

const CartButton = ({ count, onClick }: CartButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Open cart${count > 0 ? `, ${count} item${count === 1 ? "" : "s"}` : " (empty)"}`}
    className={`
      relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full
      bg-sage-soft text-foreground
      transition-all duration-150
      hover:bg-sage hover:text-sage-foreground hover:shadow-sm hover:scale-105
      active:scale-95
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
    `}
  >
    <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />

    {/* SR live region for count changes */}
    <span className="sr-only" aria-live="polite" aria-atomic="true">
      {count > 0 ? `${count} item${count === 1 ? "" : "s"} in cart` : "Cart is empty"}
    </span>

    {count > 0 && (
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-badge-red px-1 text-[9px] font-bold leading-none text-white shadow-sm"
      >
        {count > 99 ? "99+" : count}
      </span>
    )}
  </button>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Header
// ─────────────────────────────────────────────────────────────────────────────

const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, open: openCart } = useCart();

  const openSearch  = useCallback(() => setSearchOpen(true),  []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Global ⌘K / Ctrl+K shortcut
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
      role="banner"
      className="sticky top-0 z-30 w-full bg-header/95 text-foreground border-b border-header-border/50 backdrop-blur-md supports-[backdrop-filter]:bg-header/90"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <UtilityBar />

      {/* ── Main nav row ──────────────────────────────────────────────── */}
      <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-5 md:px-6">
        <div className="flex items-center gap-3 lg:gap-5 h-16 md:h-[68px]">

          {/* ── Left slot ─────────────────────────────────────────── */}

          {/* Mobile: hamburger */}
          <div className="flex md:hidden shrink-0">
            <MobileNav trigger="hamburger" />
          </div>

          {/* Tablet: "Browse" pill */}
          <div className="hidden md:flex lg:hidden shrink-0">
            <MobileNav trigger="pill" />
          </div>

          {/* Brand — centered on mobile via auto margins, natural on desktop */}
          <div className="md:shrink-0">
            <BrandLogo size="default" withTagline />
          </div>

          {/* ── Desktop: shop nav ─────────────────────────────────── */}
          <nav aria-label="Shop categories" className="hidden lg:flex shrink-0">
            <ShopMenu />
          </nav>

          {/* ── Search — grows to fill remaining space ────────────── */}
          <div className="hidden md:flex flex-1 min-w-0">
            <SearchTrigger
              onClick={openSearch}
              isOpen={searchOpen}
              showKbd
              className="w-full max-w-xl"
            />
          </div>

          {/* ── Right slot ────────────────────────────────────────── */}
          <div className="flex items-center gap-2 ml-auto md:ml-0 shrink-0">

            {/* Account icon — tablet only (md → lg) */}
            <a
              href="/account"
              aria-label="Your account"
              className={`
                hidden md:flex lg:hidden h-10 w-10 items-center justify-center rounded-full
                text-foreground hover:bg-sage-soft
                transition-all duration-150 hover:scale-105 active:scale-95
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
              `}
            >
              <User className="h-4.5 w-4.5" aria-hidden="true" />
            </a>

            <CartButton count={count} onClick={openCart} />
          </div>

        </div>

        {/* ── Mobile search bar — sits below the logo row ─────────── */}
        <div className="pb-3 md:hidden">
          <SearchTrigger
            onClick={openSearch}
            isOpen={searchOpen}
            className="w-full"
          />
        </div>
      </div>

      <InstantSearchOverlay
        id="instant-search-overlay"
        open={searchOpen}
        onClose={closeSearch}
      />
    </header>
  );
};

export default Header;
