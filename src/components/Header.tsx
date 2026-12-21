import {
  BookOpen,
  Heart,
  HelpCircle,
  Info,
  Palette,
  Phone,
  ShoppingCart,
  MapPin,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";
import FlyingWitch from "@/components/halloween/FlyingWitch";
import HolidayClosureBanner from "@/components/HolidayClosureBanner";
import { useHolidayClosure } from "@/lib/season/holiday-closure";


type UtilityLink = {
  label: string;
  href: string;
  Icon: LucideIcon;
};

const utilityLinks: UtilityLink[] = [
  { label: "Party Guides", href: "/guides", Icon: BookOpen },
  { label: "Color Chart", href: "/color-chart", Icon: Palette },
  { label: "Contact", href: "/contact", Icon: Phone },
  { label: "FAQs", href: "/faqs", Icon: HelpCircle },
  { label: "About", href: "/about", Icon: Info },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const STORE_PHONE_DISPLAY = "(813) 324-7325";
const STORE_PHONE_HREF = "tel:8133247325";

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0);
}

function CartBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-semibold leading-none text-background ring-2 ring-background"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

const iconBtn =
  "relative inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const Header = () => {
  const { count, subtotal, open: openCart } = useCart();
  const headerRef = useRef<HTMLElement>(null);
  const holidayClosure = useHolidayClosure();

  // Publish the sticky header's actual height so mobile pinned menus can
  // offset their sticky `top` and avoid overlapping the header.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const updateHeight = () => {
      const height = header.getBoundingClientRect().height;
      document.documentElement.style.setProperty(
        "--header-height",
        `${height}px`
      );
    };

    updateHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateHeight);
      observer.observe(header);
    } else {
      window.addEventListener("resize", updateHeight);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener("resize", updateHeight);
      }
    };
  }, []);

  const subtotalLabel = formatCurrency(subtotal);

  const cartAriaLabel =
    count > 0
      ? `Open cart, ${count} item${count === 1 ? "" : "s"}, total ${subtotalLabel}`
      : "Open cart, cart is empty";

  return (
    <>
      <FlyingWitch />
      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full bg-background text-foreground"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {/* Utility bar */}
        <div className="hidden bg-primary text-primary-foreground lg:block">
          <div className="mx-auto flex h-9 w-full max-w-[1400px] items-center justify-between px-6 text-[13px]">
            <div className="flex items-center gap-4 text-primary-foreground/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
                Brandon · Tampa Bay
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
                {holidayClosure ? "Online ordering stays open" : "Same-day balloon delivery"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.75} />
                Free in-store pickup
              </span>
            </div>
            <nav aria-label="Helpful links" className="flex items-center gap-5">
              {utilityLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="text-primary-foreground/75 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:underline"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Main header */}
        <div className="border-b border-border-subtle bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-3 md:px-6 md:py-4">
            <div className="flex items-center gap-3 md:gap-6">
              <a
                href="/"
                aria-label="Party Planet Brandon home"
                className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <BrandLogo size="header" asLink={false} />
              </a>

              {/* Desktop search */}
              <div className="hidden max-w-[640px] flex-1 md:block">
                <LiveSearch />
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-1 lg:gap-2">
                {/* Phone */}
                <a
                  href={STORE_PHONE_HREF}
                  aria-label={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
                  className={`${iconBtn} lg:w-auto lg:gap-2 lg:rounded-md lg:px-3`}
                >
                  <Phone className="h-[22px] w-[22px]" aria-hidden="true" strokeWidth={1.75} />
                  <span className="hidden text-[15px] font-medium tabular-nums lg:inline">{STORE_PHONE_DISPLAY}</span>
                </a>

                {/* Saved */}
                <a href="/favorites" aria-label="Saved items" className={`${iconBtn} hidden sm:inline-flex`}>
                  <Heart className="h-[22px] w-[22px]" aria-hidden="true" strokeWidth={1.75} />
                </a>

                {/* Cart */}
                <button
                  type="button"
                  onClick={openCart}
                  aria-label={cartAriaLabel}
                  className={`${iconBtn} lg:w-auto lg:gap-2.5 lg:rounded-md lg:px-3`}
                >
                  <span className="relative inline-flex">
                    <ShoppingCart className="h-[22px] w-[22px]" aria-hidden="true" strokeWidth={1.75} />
                    <CartBadge count={count} />
                  </span>
                  <span className="hidden text-left leading-tight lg:block">
                    <span className="block text-[12px] text-muted-foreground">Cart</span>
                    <span className="block text-[15px] font-medium tabular-nums">{subtotalLabel}</span>
                  </span>
                </button>
                <span className="sr-only" aria-live="polite">
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} in cart, total ${subtotalLabel}`
                    : "Cart is empty"}
                </span>
              </div>
            </div>

            {/* Mobile search */}
            <div className="mt-2 pb-1 md:hidden">
              <LiveSearch variant="compact" placeholder="Search balloons, costumes, party supplies..." />
            </div>
          </div>
        </div>

        {/* Desktop shop navigation */}
        <div className="relative z-40 hidden overflow-visible pp-shop-nav-shell lg:block">
          <div className="w-full px-4 md:px-6">
            <GroupedShopNavBar />
          </div>
        </div>
      </header>
      <HolidayClosureBanner closure={holidayClosure} />
    </>
  );
};

export default Header;
