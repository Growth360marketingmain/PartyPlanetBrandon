import { ShoppingBag, X, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useCart, useUpsellProduct, useLiveStock, buildWooCheckoutUrl } from "@/lib/woo";
import CartLineItem from "./CartLineItem";
import CartUpsell from "./CartUpsell";
import FreeShippingBar from "./FreeShippingBar";

export const CartDrawer = () => {
  const { isOpen, close, items, subtotal, freeShippingThreshold, count } = useCart();
  // Subscribe to realtime stock for every product currently in the cart.
  const live = useLiveStock(items.map((i) => Number(i.productId)).filter(Number.isFinite));
  const upsell = useUpsellProduct(items.map((i) => i.productId));

  const handleCheckout = () => {
    const url = buildWooCheckoutUrl(items);
    window.location.href = url;
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent
        side="right"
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
              <FreeShippingBar subtotal={subtotal} threshold={freeShippingThreshold} />
              <ul className="mt-4 space-y-4">
                {items.map((item) => (
                  <CartLineItem
                    key={`${item.productId}-${item.variantSummary ?? ""}`}
                    item={item}
                    liveStock={live[Number(item.productId)]?.stockQuantity ?? null}
                  />
                ))}
              </ul>
              {upsell && (
                <div className="mt-4">
                  <CartUpsell product={upsell} />
                </div>
              )}
            </div>

            <footer className="border-t border-header-border bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center gap-2 rounded-full bg-sage-soft/70 px-3 py-1.5 ring-1 ring-sage/15">
                <Truck className="h-3.5 w-3.5 text-sage" aria-hidden />
                <span className="text-[12px] font-semibold text-foreground/80">
                  Local delivery starting at $30 across Tampa Bay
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
              <button
                type="button"
                onClick={handleCheckout}
                className="flex h-12 w-full items-center justify-center rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90"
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