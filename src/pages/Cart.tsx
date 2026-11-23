import { cartLineKey } from "@/lib/woo/cart-store";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2, Minus, Plus, AlertCircle, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import EmptyState from "@/components/shop/EmptyState";
import {
  useCart,
  useFulfillment,
  useLiveStock,
  useUpsellProducts,
  bouquetNeedsCustomization,
  mylarNeedsInflationChoice,
} from "@/lib/woo";
import StockBadge from "@/components/shop/StockBadge";
import { ProductImage } from "@/components/shop/ProductImage";
import FulfillmentPicker from "@/components/cart/FulfillmentPicker";
import CartUpsell from "@/components/cart/CartUpsell";
import { supabase } from "@/integrations/supabase/client";

const Cart = () => {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeItem, count } = useCart();
  const { method, zip, deliveryEligible } = useFulfillment();
  // Realtime stock is limited to PDPs; cart uses cached stock values.
  const live = useLiveStock([]);
  const upsells = useUpsellProducts(items, 8);
  const fee = 0; // Exact address-based delivery fee is quoted at checkout.

  // Tax estimate from Woo — Cart uses store default (FL) or the ZIP the shopper entered.
  const [taxEstimate, setTaxEstimate] = useState(0);
  useEffect(() => {
    if (items.length === 0) { setTaxEstimate(0); return; }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const { data } = await supabase.functions.invoke("woo-tax-preview", {
          body: {
            subtotal,
            shipping: fee,
            destination: { country: "US", state: "FL", postcode: zip || "" },
          },
        });
        if (!cancelled) setTaxEstimate(Number((data as any)?.taxAmount) || 0);
      } catch {
        if (!cancelled) setTaxEstimate(0);
      }
    }, 300);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [subtotal, fee, zip, items.length]);

  const total = subtotal + fee + taxEstimate;
  const unconfiguredBouquets = items.filter(bouquetNeedsCustomization);
  const unsetMylars = items.filter(mylarNeedsInflationChoice);
  const hasUnconfigured = unconfiguredBouquets.length > 0 || unsetMylars.length > 0;
  const canCheckout =
    items.length > 0 &&
    !hasUnconfigured &&
    (method === "pickup" ||
      method === "shipping" ||
      (method === "delivery" && deliveryEligible));

  const goCheckout = () => {
    if (!canCheckout) return;
    navigate("/checkout");
  };

  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1240px] px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <h1 className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-foreground sm:text-[30px]">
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
            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              {/* Items */}
              <section className="min-w-0 rounded-xl border border-border-subtle bg-background">
                <header className="hidden sm:grid grid-cols-[minmax(0,1fr)_80px_120px_80px] items-center gap-4 border-b border-border-subtle px-5 py-3 text-[13px] font-medium text-muted-foreground">
                  <span>Product</span>
                  <span className="text-center">Price</span>
                  <span className="text-center">Qty</span>
                  <span className="text-right">Total</span>
                </header>
                <ul>
                  {items.map((item) => (
                    <li
                      key={`${cartLineKey(item)}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_80px_120px_80px] items-center gap-4 border-b border-border-subtle px-5 py-5 last:border-b-0"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary sm:h-24 sm:w-24"
                        >
                          <ProductImage src={item.image} alt={item.name} width={200} height={200} sizes="96px" className="absolute inset-0" imgClassName="h-full w-full object-contain p-2 mix-blend-multiply" />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground decoration-foreground/30 underline-offset-4 hover:underline"
                          >
                            {item.name}
                          </Link>
                          {item.variantSummary && (
                            <p className="mt-0.5 text-[13px] text-muted-foreground">{item.variantSummary}</p>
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
                            <ul className="mt-1 space-y-0.5 text-[12.5px] text-muted-foreground">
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
                            onClick={() => removeItem(cartLineKey(item))}
                            className="mt-2 inline-flex items-center gap-1 text-[13px] text-muted-foreground underline-offset-4 hover:text-badge-red hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                      <span className="hidden sm:block text-center text-[14px] tabular-nums text-muted-foreground">
                        ${item.price.toFixed(2)}
                      </span>
                      <div className="flex justify-center sm:justify-self-center">
                        <div className="inline-flex h-10 items-center rounded-full border border-border-subtle bg-background">
                          <button
                            type="button"
                            onClick={() => updateQuantity(cartLineKey(item), item.quantity - 1)}
                            className="flex h-10 w-10 items-center justify-center rounded-l-full hover:bg-secondary"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-[14px] font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(cartLineKey(item), item.quantity + 1)}
                            disabled={(() => {
                              const s = live[Number(item.productId)]?.stockQuantity ?? item.maxStock ?? null;
                              return typeof s === "number" && item.quantity >= s;
                            })()}
                            className="flex h-10 w-10 items-center justify-center rounded-r-full hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="col-start-2 sm:col-start-auto text-right text-[15px] font-semibold tabular-nums text-foreground">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {upsells.length > 0 && (
                <section className="min-w-0 xl:col-start-1 xl:row-start-2">
                  <CartUpsell products={upsells} title="Complete your order" />
                </section>
              )}

              {/* Summary */}
              <aside className="min-w-0 xl:sticky xl:top-28 xl:self-start xl:row-span-2">
                <div className="rounded-xl border border-border-subtle bg-background p-5 sm:p-6">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">Order summary</h2>
                  <div className="mt-4">
                    <FulfillmentPicker />
                  </div>
                  <dl className="mt-5 space-y-3 text-[14.5px]">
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
                            ? "Quoted at checkout"
                            : "Enter ZIP"
                          : "Free"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/70">
                        Tax <span className="text-[11.5px] text-foreground/50">(est.)</span>
                      </dt>
                      <dd className="tabular-nums text-foreground/80">
                        {taxEstimate > 0 ? `$${taxEstimate.toFixed(2)}` : "Calculated at checkout"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex items-baseline justify-between border-t border-border-subtle pt-5">
                    <span className="text-[15px] font-medium text-foreground">Total</span>
                    <span className="text-[22px] font-semibold tracking-[-0.01em] text-foreground tabular-nums">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={goCheckout}
                    disabled={!canCheckout}
                    className="mt-5 btn-base btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Continue to checkout <ArrowRight className="h-4 w-4" />
                  </button>
                  {hasUnconfigured && (
                    <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                      <p className="flex items-start gap-2 font-semibold">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        Finish setting up your items before checkout
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {unconfiguredBouquets.map((it) => (
                          <li key={`${cartLineKey(it)}`}>
                            <Link
                              to={`/product/${it.slug}`}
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
                              className="inline-flex items-center gap-1 font-semibold text-amber-900 underline"
                            >
                              <Settings2 className="h-3 w-3" /> Choose Inflated or Non-inflated for "{it.name}"
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <Link
                    to="/shop"
                    className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-medium text-muted-foreground transition-colors hover:text-foreground"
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