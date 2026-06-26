import { Phone, ShoppingCart } from "lucide-react";

import { useCart } from "@/lib/woo";
import MobileNav from "@/components/nav/MobileNav";

const STORE_PHONE_DISPLAY = "(813) 324-7325";
const STORE_PHONE_HREF = "tel:8133247325";

function CartBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge-red px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function TabLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10.5px] font-semibold tracking-tight">
      {children}
    </span>
  );
}

function tabActionClassName() {
  return "flex h-full w-full flex-col items-center justify-center gap-1 rounded-md text-foreground/75 transition-colors active:text-party-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
}

/**
 * Fixed bottom action bar for mobile + tablet.
 *
 * Primary thumb-reachable actions:
 * - Browse categories
 * - Call store
 * - Open cart
 *
 * Uses safe-area inset so it does not collide with the iOS home indicator.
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
        style={{ height: "calc(64px + env(safe-area-inset-bottom))" }}
      />

      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-header-border/60 bg-background/90 shadow-[0_-12px_32px_-20px_rgba(20,30,50,0.30)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid h-16 w-full max-w-[560px] grid-cols-3 items-stretch px-2">
          <li className="flex">
            <MobileNav trigger="tab" />
          </li>

          <li className="flex">
            <a
              href={STORE_PHONE_HREF}
              aria-label={`Call Party Planet Brandon at ${STORE_PHONE_DISPLAY}`}
              className={tabActionClassName()}
            >
              <span className="-mt-4 grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(135deg,hsl(var(--sage)),hsl(var(--party-green-deep)))] text-white shadow-[0_8px_20px_-8px_rgba(15,30,60,0.45)] ring-[3px] ring-background">
                <Phone
                  className="h-[18px] w-[18px]"
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </span>

              <span className="-mt-0.5">
                <TabLabel>Call</TabLabel>
              </span>
            </a>
          </li>

          <li className="flex">
            <button
              type="button"
              onClick={openCart}
              aria-label={cartAriaLabel}
              className={tabActionClassName()}
            >
              <span className="relative">
                <ShoppingCart
                  className="h-[22px] w-[22px]"
                  strokeWidth={2.1}
                  aria-hidden="true"
                />
                <CartBadge count={count} />
              </span>

              <TabLabel>Cart</TabLabel>

              <span className="sr-only" aria-live="polite">
                {count > 0
                  ? `${count} item${count === 1 ? "" : "s"} in cart`
                  : "Cart is empty"}
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};

export default MobileTabBar;
