import { cartLineKey } from "@/lib/woo/cart-store";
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
import { supabase } from "@/integrations/supabase/client";

export const CartDrawer = () => {
  const navigate = useNavigate();
  const { isOpen, close, items, subtotal, count } = useCart();
  // Realtime stock is limited to PDPs to keep Cloud Realtime usage down;
  // the cart drawer relies on cached values and the PDP hard-stop.
  const live = useLiveStock([]);
  const upsells = useUpsellProducts(items, 6);
  const unconfiguredBouquets = items.filter(bouquetNeedsCustomization);
  const unsetMylars = items.filter(mylarNeedsInflationChoice);
  const hasUnconfigured = unconfiguredBouquets.length > 0 || unsetMylars.length > 0;

  // Warm the Checkout chunk as soon as the cart is opened so the
  // subsequent tap on "Checkout" navigates instantly.
  useEffect(() => {
    if (!isOpen) return;
    import("@/pages/Checkout.tsx").catch(() => {/* best-effort */});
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
        <header className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
            Your cart {count > 0 && <span className="font-normal text-muted-foreground">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-foreground/70">
              <ShoppingBag className="h-7 w-7" />
            </span>
            <h3 className="text-[19px] font-semibold tracking-[-0.01em] text-foreground">Your cart is empty</h3>
            <p className="text-[14.5px] text-muted-foreground">
              Looks like you haven't added anything yet — let's fix that.
            </p>
            <Link
              to="/shop"
              onClick={close}
              className="btn-base btn-primary mt-2 inline-flex h-12 items-center justify-center rounded-[10px] px-7 text-[15px] font-semibold"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <ul className="space-y-5">
                {items.map((item) => (
                  <CartLineItem
                    key={`${cartLineKey(item)}`}
                    item={item}
                    liveStock={live[Number(item.productId)]?.stockQuantity ?? null}
                  />
                ))}
              </ul>
              {upsells.length > 0 && (
                <div className="mt-6">
                  <CartUpsell products={upsells} title="You might also like" />
                </div>
              )}
            </div>

            <footer className="border-t border-border-subtle bg-background px-5 py-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-[15px] font-medium text-foreground">Subtotal</span>
                <span className="text-[19px] font-semibold tracking-[-0.01em] text-foreground tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <p className="mb-4 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden />
                Shipping, delivery and tax are calculated at checkout.
              </p>
              {hasUnconfigured && (
                <div className="mb-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                  <p className="flex items-start gap-2 font-semibold">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    Finish setting up your items before checkout
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {unconfiguredBouquets.map((it) => (
                      <li key={`${cartLineKey(it)}`}>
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
                      <li key={`mylar-${cartLineKey(it)}`}>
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
                className="btn-base btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                Checkout
              </button>
              <Link
                to="/cart"
                onClick={close}
                className="btn-base btn-secondary mt-2 flex h-12 w-full items-center justify-center rounded-[10px] text-[15px] font-medium"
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