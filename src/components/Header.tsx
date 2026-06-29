import {
  HelpCircle,
  Info,
  Palette,
  Phone,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

import { useCart } from "@/lib/woo";
import LiveSearch from "@/components/search/LiveSearch";
import BrandLogo from "@/components/brand/BrandLogo";
import GroupedShopNavBar from "@/components/nav/GroupedShopNavBar";

type UtilityLink = {
  label: string;
  href: string;
  Icon: LucideIcon;
};

const utilityLinks: UtilityLink[] = [
  { label: "Color Chart", href: "/color-chart", Icon: Palette },
  { label: "Contact",     href: "/contact",     Icon: Phone },
  { label: "FAQs",        href: "/faqs",        Icon: HelpCircle },
  { label: "About",       href: "/about",       Icon: Info },
];

// Stable formatter — created once, not on every render.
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
      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-badge-red px-1 text-[10px] font-extrabold leading-none text-white shadow-[0_2px_6px_-1px_rgba(220,38,38,0.45)] ring-2 ring-white"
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
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-header-border bg-white text-foreground/80 shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <ShoppingCart
        className="h-[18px] w-[18px]"
        aria-hidden="true"
        strokeWidth={2.1}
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
  const className =
    "group inline-flex items-center gap-3 rounded-full border border-header-border bg-white py-1.5 pl-1.5 pr-4 text-left shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-10px_rgba(15,30,60,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  const content = (
    <>
      <span
        className={`relative grid h-9 w-9 place-items-center rounded-full text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)] ${accentClassName}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" strokeWidth={2.25} />
        {children}
      </span>

      <span className="leading-[1.05]">
        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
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

  const subtotalLabel = formatCurrency(subtotal);

  const cartAriaLabel =
    count > 0
      ? `Open cart, ${count} item${count === 1 ? "" : "s"}, total ${subtotalLabel}`
      : "Open cart, cart is empty";

  return (
    <header
      className="sticky top-0 z-40 w-full bg-header text-foreground shadow-[0_8px_24px_-18px_rgba(20,30,50,0.18)] backdrop-blur supports-[backdrop-filter]:bg-header/95"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Utility bar */}
      <div className="hidden border-b border-[hsl(215_22%_90%)] bg-[hsl(210_40%_98%)] lg:block">
        <div className="mx-auto flex h-10 w-full max-w-[1450px] items-center justify-between px-6 md:px-8">
          <div className="flex items-center gap-4 text-xs font-medium text-foreground/60">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[hsl(358_90%_52%)]"
                aria-hidden="true"
              />
              Tampa, FL
            </span>

            <span className="h-3 w-px bg-foreground/10" aria-hidden="true" />

            <span>Same-day balloon delivery across Tampa Bay</span>
          </div>

          <nav aria-label="Helpful links" className="flex items-center gap-5">
            {utilityLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="text-xs font-medium text-foreground/60 transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Main header */}
      <div className="relative bg-header">
        <div className="mx-auto w-full max-w-[1450px] px-4 py-3 sm:px-5 md:px-6 md:py-4 lg:py-5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
            <a
              href="/"
              aria-label="Party Planet Brandon home"
              className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <BrandLogo size="default" />
            </a>

            <div className="hidden max-w-3xl flex-1 md:block">
              <div className="rounded-full shadow-[0_6px_20px_-14px_rgba(15,30,60,0.22)]">
                <LiveSearch />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Mobile/tablet call button */}
              <a
                href={STORE_PHONE_HREF}
                aria-label={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-header-border bg-white text-foreground/80 shadow-[0_4px_14px_-8px_rgba(15,30,60,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
              >
                <Phone
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                  strokeWidth={2.1}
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
          <div className="mt-2.5 md:hidden">
            <LiveSearch
              variant="compact"
              placeholder="Search balloons, party rentals, and gifts…"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-header-border"
        />
      </div>

      {/* Desktop shop navigation */}
      <div className="hidden border-t border-black/[0.04] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 lg:block">
        <div className="relative z-40 mx-auto w-full max-w-[1450px] px-4 py-3 md:px-6">
          <div
            className="
              group relative rounded-[1.15rem] border border-black/[0.06]
              bg-white shadow-[0_14px_45px_-34px_rgba(15,23,42,0.6)]
              ring-1 ring-black/[0.025]
              transition-all duration-300
            "
          >
            <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-sage/20 to-transparent" />
            <div
              className="
                rounded-[1.15rem] bg-gradient-to-b from-white via-white to-sage-soft/15
                px-3 py-2
              "
            >
              <GroupedShopNavBar />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
