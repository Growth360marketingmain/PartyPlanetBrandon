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
      className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge-red px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function TabLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold tracking-tight">
      {children}
    </span>
  );
}

function tabClass(active: boolean) {
  return cn(
    "flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    active ? "text-sage" : "text-foreground/65 active:text-foreground",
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
        style={{ height: "calc(64px + env(safe-area-inset-bottom))" }}
      />

      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-header-border/60 bg-background/90 shadow-[0_-12px_32px_-20px_rgba(20,30,50,0.30)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid h-16 w-full max-w-[560px] grid-cols-5 items-stretch">
          <li className="flex">
            <Link to="/" aria-label="Home" className={tabClass(isHome)}>
              <Home className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
              <TabLabel>Home</TabLabel>
            </Link>
          </li>
          <li className="flex">
            <Link to="/shop" aria-label="Shop" className={tabClass(isShop)}>
              <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
              <TabLabel>Shop</TabLabel>
            </Link>
          </li>
          <li className="flex">
            <Link to="/search" aria-label="Search" className={tabClass(isSearch)}>
              <Search className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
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
              <span className="relative">
                <ShoppingCart className="h-[20px] w-[20px]" strokeWidth={2.1} aria-hidden="true" />
                <CartBadge count={count} />
              </span>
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
