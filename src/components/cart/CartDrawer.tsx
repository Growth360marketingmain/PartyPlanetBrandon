import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useCart, formatMoney, FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import CartUpsells from "@/components/cart/CartUpsells";

const CartDrawer = () => {
  const { items, isOpen, closeCart, subtotal, updateQty, removeItem, count } = useCart();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const qualifies = subtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <Sheet open={isOpen} onOpenChange={(v) => (v ? null : closeCart())}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 bg-background flex flex-col gap-0 [&>button]:hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-foreground" />
            <h2 className="text-base font-semibold text-foreground">
              Your cart {count > 0 && <span className="text-muted-foreground font-normal">({count})</span>}
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-border px-5 py-4 bg-sage-soft/15">
          <div className="flex items-center gap-2 text-[12.5px] text-foreground">
            <Truck className="h-4 w-4 text-sage" />
            {qualifies ? (
              <span className="font-medium">You've unlocked <strong className="text-sage">free shipping</strong>!</span>
            ) : (
              <span>
                You're <strong className="text-foreground">{formatMoney(remaining)}</strong> away from free shipping
              </span>
            )}
          </div>
          <Progress value={pct} className="mt-2 h-1.5" />
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-base font-semibold text-foreground">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a few favourites to get started.
              </p>
              <Button className="mt-5" onClick={closeCart} asChild>
                <Link to="/">Continue shopping</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3 px-5 py-4">
                  <Link
                    to={`/product/${it.slug}`}
                    onClick={closeCart}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted"
                  >
                    {it.image && (
                      <img src={it.image} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to={`/product/${it.slug}`}
                      onClick={closeCart}
                      className="line-clamp-2 text-[14px] font-medium text-foreground hover:text-sage"
                    >
                      {it.name}
                    </Link>
                    {it.variant && (
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{it.variant}</p>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-border">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(it.id, it.qty - 1)}
                          className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-muted rounded-l-full"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-[13px] font-medium">{it.qty}</span>
                        <button
                          aria-label="Increase quantity"
                          onClick={() => updateQty(it.id, it.qty + 1)}
                          className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-muted rounded-r-full"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[14px] font-semibold text-foreground">
                          {formatMoney(it.price * it.qty)}
                        </span>
                        <button
                          aria-label="Remove item"
                          onClick={() => removeItem(it.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <div className="border-t border-border px-5 py-4">
              <CartUpsells />
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-background px-5 py-4 space-y-3 shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.1)]">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold text-foreground">{formatMoney(subtotal)}</span>
            </div>
            <p className="text-[11.5px] text-muted-foreground">
              Shipping & taxes calculated at checkout.
            </p>
            <Button className="w-full h-11 text-[14px] font-semibold" asChild>
              <Link to="/checkout" onClick={closeCart}>
                Checkout · {formatMoney(subtotal)}
              </Link>
            </Button>
            <Button variant="outline" className="w-full h-10" asChild>
              <Link to="/cart" onClick={closeCart}>View full cart</Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
