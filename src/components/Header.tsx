import {
  BookOpen,
  Heart,
  HelpCircle,
  Info,
  Palette,
  Phone,
  ShoppingCart,
  MapPin,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";
import FlyingWitch from "@/components/halloween/FlyingWitch";


type UtilityLink = {
  label: string;
  href: string;
  Icon: LucideIcon;
};

const utilityLinks: UtilityLink[] = [
  { label: "Saved Items", href: "/favorites", Icon: Heart },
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
      className="
        absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center
        rounded-full bg-badge-red px-1 text-[10px] font-extrabold leading-none
        text-white shadow-[0_3px_10px_-2px_rgba(220,38,38,0.55)] ring-2 ring-white
      "
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function IconCartButton({
  count,
  onClick,
  ariaLabel,
}: {
  count: number;
  onClick: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="
        relative inline-flex h-11 w-11 items-center justify-center rounded-full
        border border-black/[0.06] bg-white text-foreground/80
        shadow-[0_8px_22px_-16px_rgba(15,23,42,0.45)]
        ring-1 ring-black/[0.025]
        transition-all duration-200
        hover:-translate-y-0.5 hover:border-sage/25 hover:text-foreground hover:shadow-[0_12px_28px_-18px_rgba(15,23,42,0.55)]
        active:translate-y-0
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
      "
    >
      <ShoppingCart
        className="h-[18px] w-[18px]"
        aria-hidden="true"
        strokeWidth={2.15}
      />
      <CartBadge count={count} />
    </button>
  );
}

type ActionPillProps = {
  href?: string;
  onClick?: () => void;
  icon: LucideIcon;
  eyebrow: string;
  label: string;
  ariaLabel: string;
  accentClassName: string;
  children?: React.ReactNode;
};

function ActionPill({
  href,
  onClick,
  icon: Icon,
  eyebrow,
  label,
  ariaLabel,
  accentClassName,
  children,
}: ActionPillProps) {
  const className = `
    group inline-flex items-center gap-3 rounded-full border border-black/[0.06]
    bg-white/95 py-1.5 pl-1.5 pr-4 text-left
    shadow-[0_10px_30px_-22px_rgba(15,23,42,0.65)]
    ring-1 ring-black/[0.025]
    transition-all duration-300
    hover:-translate-y-0.5 hover:border-sage/25 hover:bg-white hover:shadow-[0_16px_38px_-24px_rgba(15,23,42,0.75)]
    active:translate-y-0
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
  `;

  const content = (
    <>
      <span
        className={`
          relative grid h-9 w-9 place-items-center rounded-full text-white
          shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_18px_-12px_rgba(15,23,42,0.75)]
          transition-transform duration-300 group-hover:scale-105
          ${accentClassName}
        `}
      >
        <Icon className="h-4 w-4" aria-hidden="true" strokeWidth={2.3} />
        {children}
      </span>

      <span className="leading-[1.05]">
        <span className="block text-[10px] font-extrabold uppercase tracking-[0.18em] text-foreground/70">
          {eyebrow}
        </span>
        <span className="block text-sm font-extrabold tracking-[-0.01em] text-party-green-deep tabular-nums">
          {label}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} className={className}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={className}
    >
      {content}
    </button>
  );
}

const Header = () => {
  const { count, subtotal, open: openCart } = useCart();
  const headerRef = useRef<HTMLElement>(null);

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
        className="
          sticky top-0 z-50 w-full bg-white text-foreground
          shadow-[0_10px_35px_-28px_rgba(15,23,42,0.55)]
          backdrop-blur supports-[backdrop-filter]:bg-white/95
        "
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >

      {/* Utility bar */}
      <div
        className="
          hidden border-b border-black/[0.05]
          bg-[hsl(var(--footer-surface))]
          lg:block
        "
      >
        <div className="mx-auto flex h-10 w-full max-w-[1450px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-4 text-xs font-semibold text-foreground/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/[0.04]">
                <MapPin className="h-3 w-3 text-badge-red" aria-hidden="true" />
              </span>
              Tampa, FL
            </span>

            <span className="h-3 w-px bg-foreground/10" aria-hidden="true" />

            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              Same-day balloon delivery across Tampa Bay
            </span>
          </div>

          <div className="flex items-center gap-4">
            <nav aria-label="Helpful links" className="flex items-center gap-1">
            {utilityLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                className="
                  inline-flex items-center gap-1.5 rounded-full px-3 py-1.5
                  text-xs font-bold text-foreground/70
                  transition-all duration-200
                  hover:bg-white hover:text-foreground hover:shadow-sm
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                "
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </a>
            ))}
           </nav>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="relative bg-white">
        <div className="mx-auto w-full max-w-[1450px] px-4 py-3 sm:px-5 md:px-6 md:py-4 lg:py-5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
            <a
              href="/"
              aria-label="Party Planet Brandon home"
              className="
                shrink-0 rounded-xl transition-transform duration-200 hover:scale-[1.01]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
              "
            >
              <BrandLogo size="default" />
            </a>

            {/* Desktop search */}
            <div className="hidden max-w-3xl flex-1 md:block">
              <div
                className="
                  rounded-full border border-black/[0.06] bg-white
                  shadow-[0_12px_34px_-26px_rgba(15,23,42,0.55)]
                  ring-1 ring-black/[0.025]
                  transition-all duration-300
                  focus-within:border-sage/30 focus-within:shadow-[0_16px_42px_-28px_rgba(15,23,42,0.7)]
                "
              >
                <LiveSearch />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Mobile/tablet call button */}
              <a
                href={STORE_PHONE_HREF}
                aria-label={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
                className="
                  inline-flex h-11 w-11 items-center justify-center rounded-full
                  border border-black/[0.06] bg-white text-foreground/80
                  shadow-[0_8px_22px_-16px_rgba(15,23,42,0.45)]
                  ring-1 ring-black/[0.025]
                  transition-all duration-200
                  hover:-translate-y-0.5 hover:border-sage/25 hover:text-foreground
                  active:translate-y-0
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                  lg:hidden
                "
              >
                <Phone
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                  strokeWidth={2.15}
                />
              </a>

              {/* Mobile/tablet cart */}
              <div className="lg:hidden">
                <IconCartButton
                  count={count}
                  onClick={openCart}
                  ariaLabel={cartAriaLabel}
                />
              </div>

              {/* Desktop call pill */}
              <div className="hidden lg:block">
                <ActionPill
                  href={STORE_PHONE_HREF}
                  icon={Phone}
                  eyebrow="Call us"
                  label={STORE_PHONE_DISPLAY}
                  ariaLabel={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
                  accentClassName="bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))]"
                />
              </div>

              {/* Desktop cart pill */}
              <div className="hidden lg:block">
                <ActionPill
                  onClick={openCart}
                  icon={ShoppingCart}
                  eyebrow="Your cart"
                  label={subtotalLabel}
                  ariaLabel={cartAriaLabel}
                  accentClassName="bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(var(--gold)))]"
                >
                  <CartBadge count={count} />
                </ActionPill>

                <span className="sr-only" aria-live="polite">
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} in cart, total ${subtotalLabel}`
                    : "Cart is empty"}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile search */}
          <div className="mt-3 md:hidden">
            <div
              className="
                rounded-full border border-black/[0.06] bg-white
                shadow-[0_10px_28px_-22px_rgba(15,23,42,0.55)]
                ring-1 ring-black/[0.025]
              "
            >
              <LiveSearch
                variant="compact"
                placeholder="Search balloons, costumes, party supplies..."
              />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-black/[0.05]"
        />
      </div>

      {/* Desktop shop navigation — single full-width bar, no inner pill */}
      <div className="relative z-40 hidden overflow-visible border-t border-black/[0.05] bg-[hsl(var(--footer-surface))] lg:block">
        <div className="w-full px-4 py-2 md:px-6">
          <GroupedShopNavBar />
        </div>
      </div>
    </header>
    </>
  );

};

export default Header;
