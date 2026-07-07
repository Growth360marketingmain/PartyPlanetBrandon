import { useEffect } from "react";
import { ShoppingBag, X, Truck, AlertCircle, Settings2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  useCart,
  useUpsellProducts,
  useLiveStock,
  bouquetNeedsCustomization,
  mylarNeedsInflationChoice,
} from "@/lib/woo";
import CartLineItem from "./CartLineItem";
import CartUpsell from "./CartUpsell";
import { getStripe, isPaymentsConfigured } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

export const CartDrawer = () => {
  const navigate = useNavigate();
  const { isOpen, close, items, subtotal, count } = useCart();
  // Subscribe to realtime stock for every product currently in the cart.
  const live = useLiveStock(items.map((i) => Number(i.productId)).filter(Number.isFinite));
  const upsells = useUpsellProducts(items, 6);
  const unconfiguredBouquets = items.filter(bouquetNeedsCustomization);
  const unsetMylars = items.filter(mylarNeedsInflationChoice);
  const hasUnconfigured = unconfiguredBouquets.length > 0 || unsetMylars.length > 0;

  // Warm the Checkout chunk as soon as the cart is opened so the
  // subsequent tap on "Checkout" navigates instantly.
  useEffect(() => {
    if (!isOpen) return;
    import("@/pages/Checkout.tsx").catch(() => {/* best-effort */});
    // Warm Stripe.js so the payment form mounts instantly on the
    // payment step.
    if (isPaymentsConfigured()) {
      getStripe().catch(() => {/* best-effort */});
    }
    // Warm the tax preview edge function (cold start ~800ms).
    supabase.functions
      .invoke("woo-tax-preview", {
        body: {
          subtotal: 0,
          discount: 0,
          shipping: 0,
          destination: { country: "US", state: "FL", postcode: "33511", city: "Brandon" },
        },
      })
      .catch(() => {/* best-effort warm-up */});
  }, [isOpen]);

  const handleCheckout = () => {
    if (hasUnconfigured) return;
    close();
    navigate("/checkout");
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent
        side="right"
        hideClose
        className="flex w-full max-w-md flex-col gap-0 bg-background p-0 sm:max-w-md"
      >
        <header className="flex items-center justify-between border-b border-header-border px-5 py-4">
          <h2 className="text-[18px] font-bold tracking-tight text-foreground">
            Your cart {count > 0 && <span className="text-foreground/60">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/60 hover:bg-sage-soft hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage">
              <ShoppingBag className="h-7 w-7" />
            </span>
            <h3 className="text-[18px] font-bold text-foreground">Your cart is empty</h3>
            <p className="text-[14px] text-foreground/65">
              Looks like you haven't added anything yet — let's fix that.
            </p>
            <Link
              to="/shop"
              onClick={close}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-sage px-6 py-2.5 text-[14px] font-semibold text-sage-foreground hover:bg-sage/90"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-4">
                {items.map((item) => (
                  <CartLineItem
                    key={`${item.productId}-${item.variantSummary ?? ""}`}
                    item={item}
                    liveStock={live[Number(item.productId)]?.stockQuantity ?? null}
                  />
                ))}
              </ul>
              {upsells.length > 0 && (
                <div className="mt-4">
                  <CartUpsell products={upsells} title="You might also like" />
                </div>
              )}
            </div>

            <footer className="border-t border-header-border bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center gap-2 rounded-full bg-sage-soft/70 px-3 py-1.5 ring-1 ring-sage/15">
                <Truck className="h-3.5 w-3.5 text-sage" aria-hidden />
                <span className="text-[12px] font-semibold text-foreground/80">
                  Local delivery available on balloon bouquets across Tampa Bay
                </span>
              </div>
              <div className="mb-3 flex items-center justify-between text-[14px]">
                <span className="text-foreground/70">Subtotal</span>
                <span className="text-[16px] font-bold text-foreground tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <p className="mb-3 text-[12px] text-foreground/60">
                Shipping & taxes calculated at checkout.
              </p>
              {hasUnconfigured && (
                <div className="mb-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                  <p className="flex items-start gap-2 font-semibold">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    Finish setting up your items before checkout
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {unconfiguredBouquets.map((it) => (
                      <li key={`${it.productId}-${it.variantSummary ?? ""}`}>
                        <Link
                          to={`/product/${it.slug}`}
                          onClick={close}
                          className="inline-flex items-center gap-1 font-semibold text-amber-900 underline"
                        >
                          <Settings2 className="h-3 w-3" /> Customize "{it.name}"
                        </Link>
                      </li>
                    ))}
                    {unsetMylars.map((it) => (
                      <li key={`mylar-${it.productId}-${it.variantSummary ?? ""}`}>
                        <Link
                          to={`/product/${it.slug}`}
                          onClick={close}
                          className="inline-flex items-center gap-1 font-semibold text-amber-900 underline"
                        >
                          <Settings2 className="h-3 w-3" /> Choose Inflated or Non-inflated for "{it.name}"
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={hasUnconfigured}
                className="flex h-12 w-full items-center justify-center rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Checkout
              </button>
              <Link
                to="/cart"
                onClick={close}
                className="mt-2 flex h-11 w-full items-center justify-center rounded-full border border-header-border bg-card text-[13px] font-semibold text-foreground hover:bg-sage-soft"
              >
                View cart
              </Link>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;