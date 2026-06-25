import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2, Minus, Plus } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import EmptyState from "@/components/shop/EmptyState";
import { useCart, useFulfillment, useLiveStock, useUpsellProducts, resolveWooCheckoutUrl } from "@/lib/woo";
import StockBadge from "@/components/shop/StockBadge";
import FulfillmentPicker from "@/components/cart/FulfillmentPicker";
import CartUpsell from "@/components/cart/CartUpsell";

const DELIVERY_FEE = 12;

const Cart = () => {
  const { items, subtotal, updateQuantity, removeItem, count } = useCart();
  const { method, zip, deliveryEligible } = useFulfillment();
  const live = useLiveStock(items.map((i) => Number(i.productId)).filter(Number.isFinite));
  const upsells = useUpsellProducts(items, 8);
  const fee = method === "delivery" && deliveryEligible ? DELIVERY_FEE : 0;
  const total = subtotal + fee;
  const canCheckout =
    items.length > 0 && (method === "pickup" || (method === "delivery" && deliveryEligible));

  const goCheckout = async () => {
    if (!canCheckout) return;
    const url = await resolveWooCheckoutUrl(items, { fulfillment: method, zip });
    window.location.href = url;
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <h1 className="mt-3 text-[26px] sm:text-[30px] md:text-[36px] font-bold tracking-tight text-foreground">
            Your cart
          </h1>

          {items.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                emoji="🛒"
                title="Your cart is empty"
                description="Browse the shop and start adding party essentials."
                ctaLabel="Continue shopping"
                ctaHref="/shop"
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
              {/* Items */}
              <section className="rounded-[12px] bg-card ring-1 ring-header-border">
                <header className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-header-border px-5 py-3 text-[12px] font-bold uppercase tracking-wide text-foreground/55">
                  <span>Product</span>
                  <span className="hidden sm:block w-24 text-center">Price</span>
                  <span className="w-32 text-center">Quantity</span>
                  <span className="w-20 text-right">Total</span>
                </header>
                <ul>
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantSummary ?? ""}`}
                      className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-header-border px-5 py-4 last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border"
                        >
                          <img src={item.image} alt={item.name} className="h-full w-full object-contain p-1.5" />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-product-title line-clamp-2 text-[15px] font-semibold tracking-[-0.01em] text-foreground hover:underline"
                          >
                            {item.name}
                          </Link>
                          {item.variantSummary && (
                            <p className="text-[12px] text-foreground/60">{item.variantSummary}</p>
                          )}
                          {(() => {
                            const stock =
                              live[Number(item.productId)]?.stockQuantity ?? item.maxStock ?? null;
                            return (
                              <StockBadge
                                quantity={stock ?? undefined}
                                manageStock={stock != null}
                                size="sm"
                                className="mt-1"
                              />
                            );
                          })()}
                          {item.customizations && item.customizations.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-[11.5px] text-foreground/60">
                              {item.customizations.map((c, i) => (
                                <li key={i}>
                                  <span className="font-semibold text-foreground/75">{c.label}:</span>{" "}
                                  {c.value}
                                </li>
                              ))}
                            </ul>
                          )}
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.variantSummary)}
                            className="mt-1 inline-flex items-center gap-1 text-[12px] text-foreground/55 hover:text-badge-red"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                      <span className="hidden sm:block w-24 text-center text-[14px] font-medium tabular-nums text-foreground/80">
                        ${item.price.toFixed(2)}
                      </span>
                      <div className="w-32 flex justify-center">
                        <div className="inline-flex h-9 items-center rounded-md border border-header-border bg-card">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity - 1)}
                            className="flex h-9 w-8 items-center justify-center rounded-l-md hover:bg-sage-soft"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-[13px] font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity + 1)}
                            disabled={(() => {
                              const s = live[Number(item.productId)]?.stockQuantity ?? item.maxStock ?? null;
                              return typeof s === "number" && item.quantity >= s;
                            })()}
                            className="flex h-9 w-8 items-center justify-center rounded-r-md hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="w-20 text-right text-[14px] font-bold tabular-nums text-foreground">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {upsells.length > 0 && (
                <section className="lg:col-start-1 lg:row-start-2">
                  <CartUpsell products={upsells} title="Complete your order" />
                </section>
              )}

              {/* Summary */}
              <aside className="lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <h2 className="text-[16px] font-bold text-foreground">Order summary</h2>
                  <div className="mt-4">
                    <FulfillmentPicker deliveryFee={DELIVERY_FEE} />
                  </div>
                  <dl className="mt-5 space-y-2.5 text-[14px]">
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/70">Items ({count})</dt>
                      <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/70">
                        {method === "delivery" ? "Delivery" : "Pickup"}
                      </dt>
                      <dd className="tabular-nums text-foreground/80">
                        {method === "delivery"
                          ? deliveryEligible
                            ? `$${fee.toFixed(2)}`
                            : "Enter ZIP"
                          : "Free"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex items-baseline justify-between border-t border-header-border pt-4">
                    <span className="text-[14px] font-semibold text-foreground/80">Total</span>
                    <span className="text-[20px] font-bold text-foreground tabular-nums">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={goCheckout}
                    disabled={!canCheckout}
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Checkout <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/shop"
                    className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-medium text-foreground/70 hover:text-foreground"
                  >
                    <ShoppingBag className="h-4 w-4" /> Continue shopping
                  </Link>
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

export default Cart;