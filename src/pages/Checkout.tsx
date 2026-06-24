import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import EmptyState from "@/components/shop/EmptyState";
import { useCart, useFulfillment, useUpsellProducts, buildWooCheckoutUrl } from "@/lib/woo";
import CartUpsell from "@/components/cart/CartUpsell";

/**
 * Checkout handoff page. Displays an order review and forwards the visitor to
 * WooCommerce's hosted checkout (set VITE_WOO_CHECKOUT_URL).
 */
const Checkout = () => {
  const { items, subtotal, count } = useCart();
  const { method, zip, deliveryEligible } = useFulfillment();
  const upsells = useUpsellProducts(items, 6);
  const fee = method === "delivery" && deliveryEligible ? 12 : 0;
  const total = subtotal + fee;

  useEffect(() => {
    if (items.length === 0) return;
    const t = setTimeout(() => {
      window.location.href = buildWooCheckoutUrl(items, { fulfillment: method, zip });
    }, 1400);
    return () => clearTimeout(t);
  }, [items, method, zip]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1100px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-12">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
          />
          <h1 className="mt-3 text-[26px] sm:text-[30px] md:text-[36px] font-bold tracking-tight text-foreground">
            Checkout
          </h1>

          {items.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                emoji="🧾"
                title="There's nothing to check out"
                description="Your cart is empty. Add a few items first."
                ctaLabel="Continue shopping"
                ctaHref="/shop"
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
              <section className="rounded-[12px] bg-card p-6 ring-1 ring-header-border">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-soft text-sage">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </span>
                  <div>
                    <h2 className="text-[16px] font-bold text-foreground">
                      Redirecting you to secure checkout…
                    </h2>
                    <p className="text-[13px] text-foreground/65">
                      You'll complete payment on our secure WooCommerce checkout.
                    </p>
                  </div>
                </div>

                <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { icon: ShieldCheck, label: "Secure SSL checkout" },
                    { icon: Truck, label: "Fast tracked delivery" },
                    { icon: RotateCcw, label: "30-day easy returns" },
                  ].map((b) => (
                    <li
                      key={b.label}
                      className="flex items-center gap-2.5 rounded-md bg-sage-soft/40 px-3 py-2.5 text-[13px] font-medium text-foreground/80"
                    >
                      <b.icon className="h-4 w-4 text-sage" />
                      {b.label}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => (window.location.href = buildWooCheckoutUrl(items, { fulfillment: method, zip }))}
                  className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sage px-6 text-[14px] font-semibold text-sage-foreground hover:bg-sage/90"
                >
                  Continue to checkout <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/cart"
                  className="ml-3 inline-flex h-11 items-center justify-center rounded-full px-4 text-[13px] font-medium text-foreground/70 hover:text-foreground"
                >
                  Back to cart
                </Link>
              </section>

              {upsells.length > 0 && (
                <section className="lg:col-start-1 lg:row-start-2">
                  <CartUpsell products={upsells} title="Last chance — add before you go" />
                </section>
              )}

              <aside>
                <div className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <h2 className="text-[16px] font-bold text-foreground">Order summary</h2>
                  <ul className="mt-4 space-y-3">
                    {items.map((i) => (
                      <li key={`${i.productId}-${i.variantSummary ?? ""}`} className="flex items-center gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
                          <img src={i.image} alt={i.name} className="h-full w-full object-contain p-1.5" />
                          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">
                            {i.quantity}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[13px] font-semibold text-foreground">{i.name}</p>
                          {i.variantSummary && (
                            <p className="text-[11px] text-foreground/60">{i.variantSummary}</p>
                          )}
                        </div>
                        <span className="text-[13px] font-semibold tabular-nums">
                          ${(i.price * i.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-baseline justify-between border-t border-header-border pt-4">
                    <span className="text-[14px] text-foreground/70">
                      {method === "delivery" ? `Delivery to ${zip || "—"}` : "In-store pickup"} · {count} items
                    </span>
                    <span className="text-[18px] font-bold tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;