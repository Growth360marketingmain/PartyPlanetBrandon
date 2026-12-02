import { Home, Search, ShoppingBag, ShoppingCart, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { useCart } from "@/lib/woo";
import MobileNav from "@/components/nav/MobileNav";
import { cn } from "@/lib/utils";

function CartBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden="true"
      key={count}
      className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge-red px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background motion-safe:animate-[tab-badge-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)]"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function TabLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10.5px] font-semibold leading-none tracking-[-0.01em]">
      {children}
    </span>
  );
}

export function tabClass(active: boolean) {
  return cn(
    "pp-tab group flex h-full w-full flex-col items-center justify-center gap-1 transition-colors duration-200 focus-visible:outline-none",
    active ? "text-primary" : "text-foreground/55 hover:text-foreground/80",
  );
}

/** Soft pill behind the icon; fills in for the active tab. */
export function TabIcon({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "pp-tab-icon relative grid h-8 w-12 place-items-center rounded-full transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-90 group-focus-visible:ring-2 group-focus-visible:ring-ring",
        active ? "bg-primary text-primary-foreground shadow-[0_6px_14px_-6px_hsl(var(--primary)/0.7)]" : "bg-transparent",
      )}
    >
      {children}
    </span>
  );
}

/**
 * Fixed 5-tab bottom navigation for mobile + tablet — feels like a native
 * shopping app: Home · Shop · Search · Cart · More. Uses safe-area inset
 * so it never collides with the iOS home indicator.
 */
export const MobileTabBar = () => {
  const { count, open: openCart } = useCart();
  const { pathname } = useLocation();

  const cartAriaLabel =
    count > 0
      ? `Open cart, ${count} item${count === 1 ? "" : "s"}`
      : "Open cart, cart is empty";

  const isHome = pathname === "/";
  const isShop = pathname === "/shop" || pathname.startsWith("/shop/");
  const isSearch = pathname === "/search";

  return (
    <>
      <div
        aria-hidden="true"
        className="lg:hidden"
        style={{ height: "calc(80px + env(safe-area-inset-bottom))" }}
      />

      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-50 px-3 lg:hidden"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)" }}
      >
        <ul className="mx-auto grid h-[64px] w-full max-w-[560px] grid-cols-5 items-stretch rounded-[22px] border border-foreground/[0.08] bg-background/90 px-1.5 shadow-[0_12px_32px_-12px_hsl(var(--foreground)/0.35),0_2px_6px_-2px_hsl(var(--foreground)/0.12)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 [@media(max-height:500px)]:h-[52px]">
          <li className="flex">
            <Link to="/" aria-label="Home" className={tabClass(isHome)}>
              <TabIcon active={isHome}><Home className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" /></TabIcon>
              <TabLabel>Home</TabLabel>
            </Link>
          </li>
          <li className="flex">
            <Link to="/shop" aria-label="Shop" className={tabClass(isShop)}>
              <TabIcon active={isShop}><ShoppingBag className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" /></TabIcon>
              <TabLabel>Shop</TabLabel>
            </Link>
          </li>
          <li className="flex">
            <Link to="/search" aria-label="Search" className={tabClass(isSearch)}>
              <TabIcon active={isSearch}><Search className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" /></TabIcon>
              <TabLabel>Search</TabLabel>
            </Link>
          </li>
          <li className="flex">
            <button
              type="button"
              onClick={openCart}
              aria-label={cartAriaLabel}
              className={tabClass(count > 0)}
            >
              <TabIcon active={count > 0}>
                <span className="relative">
                  <ShoppingCart className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
                  <CartBadge count={count} />
                </span>
              </TabIcon>
              <TabLabel>Cart</TabLabel>
              <span className="sr-only" aria-live="polite">
                {count > 0 ? `${count} item${count === 1 ? "" : "s"} in cart` : "Cart is empty"}
              </span>
            </button>
          </li>
          <li className="flex">
            <MobileNav trigger="tab" />
          </li>
        </ul>
      </nav>
    </>
  );
};

export default MobileTabBar;
