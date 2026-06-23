import { Phone, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/woo";
import MobileNav from "@/components/nav/MobileNav";

/**
 * Fixed bottom action bar for mobile + tablet (<lg).
 * Three thumb-reachable actions: Browse (mega menu), Call store, Cart.
 * Uses safe-area inset so it doesn't collide with iOS home indicator.
 */
export const MobileTabBar = () => {
  const { count, open: openCart } = useCart();

  return (
    <>
      {/* Spacer so page content isn't hidden behind the fixed bar */}
      <div
        aria-hidden
        className="lg:hidden"
        style={{ height: "calc(64px + env(safe-area-inset-bottom))" }}
      />

      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-40 lg:hidden border-t border-header-border/60 bg-background/90 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75 shadow-[0_-12px_32px_-20px_rgba(20,30,50,0.30)]"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid h-16 w-full max-w-[560px] grid-cols-3 items-stretch">
          <li className="flex">
            <MobileNav trigger="tab" />
          </li>

          <li className="flex">
            <a
              href="tel:8133247325"
              aria-label="Call 813-324-7325"
              className="flex h-full w-full flex-col items-center justify-center gap-1 text-foreground/75 transition-colors active:text-party-green"
            >
              <span
                className="grid h-11 w-11 -mt-4 place-items-center rounded-full text-white shadow-[0_8px_20px_-8px_rgba(15,30,60,0.45)] ring-[3px] ring-background"
                style={{ background: "var(--gradient-sage)" }}
              >
                <Phone className="h-[18px] w-[18px]" strokeWidth={2.25} aria-hidden />
              </span>
              <span className="text-[10.5px] font-semibold tracking-tight -mt-0.5">Call</span>
            </a>
          </li>

          <li className="flex">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="flex h-full w-full flex-col items-center justify-center gap-1 text-foreground/75 transition-colors active:text-party-green"
            >
              <span className="relative">
                <ShoppingCart className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden />
                {count > 0 && (
                  <span
                    aria-hidden
                    className="absolute -top-1.5 -right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-badge-red px-1 text-[10px] font-bold text-white ring-2 ring-background"
                  >
                    {count}
                  </span>
                )}
              </span>
              <span className="text-[10.5px] font-semibold tracking-tight">Cart</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};

export default MobileTabBar;