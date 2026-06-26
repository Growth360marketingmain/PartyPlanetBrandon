import { Phone, ShoppingBag, ShoppingCart } from "lucide-react";
import type { ReactNode } from "react";

import { useCart } from "@/lib/woo";
import MobileNav from "@/components/nav/MobileNav";

const STORE_PHONE_DISPLAY = "(813) 324-7325";
const STORE_PHONE_HREF = "tel:8133247325";

function CartBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge-red px-1 text-[10px] font-extrabold leading-none text-white shadow-[0_4px_10px_-4px_rgba(220,38,38,0.7)] ring-2 ring-background"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function tabActionClassName(isPrimary = false) {
  return [
    "group relative flex h-full w-full flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-semibold tracking-tight transition-all duration-200",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    isPrimary
      ? "text-party-green active:scale-[0.98]"
      : "text-foreground/70 hover:bg-foreground/[0.035] hover:text-foreground active:scale-[0.98] active:text-party-green",
  ].join(" ");
}

/**
 * Premium fixed bottom action bar for mobile + tablet.
 *
 * Designed for high-conversion mobile ecommerce:
 * - Browse stays easy to reach.
 * - Call is visually emphasized because local shoppers often need help fast.
 * - Cart stays visible with a clear item badge.
 * - Safe-area spacing prevents overlap with iOS home indicator.
 */
export const MobileTabBar = () => {
  const { count, open: openCart } = useCart();

  const cartAriaLabel =
    count > 0
      ? `Open cart, ${count} item${count === 1 ? "" : "s"}`
      : "Open cart, cart is empty";

  return (
    <>
      <div
        aria-hidden="true"
        className="lg:hidden"
        style={{ height: "calc(76px + env(safe-area-inset-bottom))" }}
      />

      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-header-border/60 bg-background/90 shadow-[0_-18px_40px_-24px_rgba(15,23,42,0.45)] backdrop-blur-2xl supports-[backdrop-filter]:bg-background/75 lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto max-w-[560px] px-3 pb-2 pt-2">
          <ul className="grid h-[64px] grid-cols-3 items-stretch rounded-[28px] border border-header-border/50 bg-white/80 p-1 shadow-[0_12px_28px_-22px_rgba(15,23,42,0.65),inset_0_1px_0_rgba(255,255,255,0.75)]">
            <li className="flex">
              <MobileNav trigger="tab" />
            </li>

            <li className="flex">
              <a
                href={STORE_PHONE_HREF}
                aria-label={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
                className={tabActionClassName(true)}
              >
                <span className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] text-white shadow-[0_12px_24px_-10px_rgba(15,30,60,0.55)] ring-[5px] ring-background transition-transform duration-200 group-hover:-translate-y-0.5">
                  <Phone
                    className="h-[19px] w-[19px]"
                    strokeWidth={2.35}
                    aria-hidden="true"
                  />
                </span>

                <span className="-mt-1">Call</span>
              </a>
            </li>

            <li className="flex">
              <button
                type="button"
                onClick={openCart}
                aria-label={cartAriaLabel}
                className={tabActionClassName()}
              >
                <span className="relative grid h-7 w-7 place-items-center">
                  {count > 0 ? (
                    <ShoppingBag
                      className="h-[22px] w-[22px]"
                      strokeWidth={2.15}
                      aria-hidden="true"
                    />
                  ) : (
                    <ShoppingCart
                      className="h-[22px] w-[22px]"
                      strokeWidth={2.15}
                      aria-hidden="true"
                    />
                  )}
                  <CartBadge count={count} />
                </span>

                <span>Cart</span>

                <span className="sr-only" aria-live="polite">
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} in cart`
                    : "Cart is empty"}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
};

export default MobileTabBar;
