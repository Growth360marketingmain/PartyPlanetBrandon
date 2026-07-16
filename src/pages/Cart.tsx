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
import FulfillmentPicker from "@/components/cart/FulfillmentPicker";
import CartUpsell from "@/components/cart/CartUpsell";
import { supabase } from "@/integrations/supabase/client";

const DELIVERY_FEE = 12;

const Cart = () => {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeItem, count } = useCart();
  const { method, zip, deliveryEligible } = useFulfillment();
  // Realtime stock is limited to PDPs; cart uses cached stock values.
  const live = useLiveStock([]);
  const upsells = useUpsellProducts(items, 8);
  const fee = method === "delivery" && deliveryEligible ? DELIVERY_FEE : 0;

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
    <div className="min-h-dvh w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1380px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <h1 className="mt-3 text-[22px] sm:text-[26px] md:text-[30px] font-bold tracking-tight text-foreground">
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
              <section className="min-w-0 rounded-[12px] bg-card ring-1 ring-header-border">
                <header className="hidden sm:grid grid-cols-[minmax(0,1fr)_70px_104px_70px] items-center gap-3 border-b border-header-border px-4 py-3 text-[11.5px] font-bold uppercase tracking-wide text-foreground/70">
                  <span>Product</span>
                  <span className="text-center">Price</span>
                  <span className="text-center">Qty</span>
                  <span className="text-right">Total</span>
                </header>
                <ul>
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantSummary ?? ""}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_70px_104px_70px] items-center gap-3 border-b border-header-border px-4 py-4 last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border"
                        >
                          <img src={item.image} alt={item.name} className="h-full w-full object-contain p-1.5" />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-product-title line-clamp-2 text-[14px] font-semibold tracking-[-0.01em] text-foreground hover:underline"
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
                            className="mt-1 inline-flex items-center gap-1 text-[12px] text-foreground/70 hover:text-badge-red"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                      <span className="hidden sm:block text-center text-[13.5px] font-medium tabular-nums text-foreground/80">
                        ${item.price.toFixed(2)}
                      </span>
                      <div className="flex justify-center sm:justify-self-center">
                        <div className="inline-flex h-9 items-center rounded-md border border-header-border bg-card">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity - 1)}
                            className="flex h-9 w-7 items-center justify-center rounded-l-md hover:bg-sage-soft"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-[13px] font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity + 1)}
                            disabled={(() => {
                              const s = live[Number(item.productId)]?.stockQuantity ?? item.maxStock ?? null;
                              return typeof s === "number" && item.quantity >= s;
                            })()}
                            className="flex h-9 w-7 items-center justify-center rounded-r-md hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="col-start-2 sm:col-start-auto text-right text-[14px] font-bold tabular-nums text-foreground">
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
                    <div className="flex items-center justify-between">
                      <dt className="text-foreground/70">
                        Tax <span className="text-[11.5px] text-foreground/50">(est.)</span>
                      </dt>
                      <dd className="tabular-nums text-foreground/80">
                        {taxEstimate > 0 ? `$${taxEstimate.toFixed(2)}` : "Calculated at checkout"}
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
                  {hasUnconfigured && (
                    <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                      <p className="flex items-start gap-2 font-semibold">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        Finish setting up your items before checkout
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {unconfiguredBouquets.map((it) => (
                          <li key={`${it.productId}-${it.variantSummary ?? ""}`}>
                            <Link
                              to={`/product/${it.slug}`}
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