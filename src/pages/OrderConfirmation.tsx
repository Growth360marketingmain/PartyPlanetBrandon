import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, Package, Store, Truck, CalendarDays } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import EmptyState from "@/components/shop/EmptyState";
import { readLastOrder, type StoredOrder } from "@/lib/woo/order-confirmation";
import { useCart } from "@/lib/woo";
import { supabase } from "@/integrations/supabase/client";

const OrderConfirmation = () => {
  const [params] = useSearchParams();
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const { clear } = useCart();

  useEffect(() => {
    const lastOrder = readLastOrder();
    if (lastOrder) {
      setOrder(lastOrder);
      // Only clear cart when we actually have a completed order to show.
      clear();
      try {
        window.localStorage.removeItem("pp-checkout-form-v1");
      } catch {
        /* ignore */
      }
    }
    // Intentionally run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fire-and-forget: send customer confirmation + owner alert once per order.
  // Idempotency keys ensure the queue drops duplicates if the page re-mounts.
  useEffect(() => {
    if (!order) return;
    const wooId = params.get("woo") ?? params.get("order_id") ?? params.get("order") ?? "";
    const orderNumber = wooId || order.reference || "";
    if (!orderNumber) return;
    const sentKey = `pp-order-emails-sent-${orderNumber}`;
    try {
      if (window.sessionStorage.getItem(sentKey)) return;
      window.sessionStorage.setItem(sentKey, "1");
    } catch {
      /* ignore storage errors */
    }

    const shippingAddress = order.shipping
      ? [
          order.shipping.address1,
          order.shipping.address2,
          `${order.shipping.city}, ${order.shipping.state} ${order.shipping.postcode}`,
        ]
          .filter(Boolean)
          .join(", ")
      : undefined;

    const commonData = {
      orderNumber,
      customerName: `${order.contact.firstName} ${order.contact.lastName}`.trim(),
      fulfillment: order.fulfillment,
      pickupDate: order.pickup?.date,
      pickupTime: order.pickup?.time,
      deliveryDate: order.delivery?.date,
      deliveryTime: order.delivery?.time,
      shippingAddress,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        variantSummary: i.variantSummary,
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.fee,
      total: order.total,
    } as const;

    void supabase.functions
      .invoke("send-transactional-email", {
        body: {
          templateName: "order-confirmation",
          recipientEmail: order.contact.email,
          idempotencyKey: `order-confirm-${orderNumber}`,
          templateData: commonData,
        },
      })
      .catch((e) => console.error("customer confirmation email failed", e));

    void supabase.functions
      .invoke("send-transactional-email", {
        body: {
          templateName: "new-order-owner",
          idempotencyKey: `new-order-owner-${orderNumber}`,
          templateData: {
            ...commonData,
            customerEmail: order.contact.email,
            customerPhone: order.contact.phone,
            notes: order.notes,
          },
        },
      })
      .catch((e) => console.error("owner alert email failed", e));
  }, [order, params]);

  const ref = params.get("ref") ?? order?.reference ?? "";
  const wooOrderId = params.get("woo") ?? params.get("order_id") ?? params.get("order") ?? "";

  const isPickup = order?.fulfillment === "pickup";
  const fulfillmentLine = useMemo(() => {
    if (!order) return "";
    if (isPickup) {
      const d = order.pickup?.date;
      const t = order.pickup?.time;
      return `In-store pickup · ${d ?? ""}${t ? ` at ${t}` : ""}`.trim();
    }
    const d = order.delivery?.date;
    const t = order.delivery?.time;
    return `Local delivery · ${d ?? ""}${t ? ` · ${t}` : ""}`.trim();
  }, [order, isPickup]);

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[900px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Order confirmation" }]}
          />
          {!order ? (
            <div className="mt-8">
              <EmptyState
                emoji="🧾"
                title="No recent order found"
                description="If you just completed checkout, please check your email for confirmation."
                ctaLabel="Continue shopping"
                ctaHref="/shop"
              />
            </div>
          ) : (
            <>
              <div className="mt-3 flex flex-col items-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h1 className="mt-3 text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
                  Thank you, {order.contact.firstName}!
                </h1>
                <p className="mt-1.5 text-[14px] text-foreground/70">
                  Your order has been received. A confirmation will be sent to{" "}
                  <span className="font-semibold text-foreground">{order.contact.email}</span>.
                </p>
                <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-card px-4 py-2 ring-1 ring-header-border">
                  <span className="text-[12.5px] text-foreground/60">Order reference</span>
                  <span className="font-mono text-[13px] font-bold text-foreground">
                    {wooOrderId ? `#${wooOrderId}` : ref}
                  </span>
                </div>
              </div>

              <section className="mt-8 grid gap-4 sm:grid-cols-3">
                <NextStep
                  icon={<Mail className="h-4 w-4" />}
                  title="Check your email"
                  body="We sent a receipt and confirmation with order details."
                />
                <NextStep
                  icon={isPickup ? <Store className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                  title={isPickup ? "Pickup details" : "Delivery details"}
                  body={fulfillmentLine || "Details to follow shortly."}
                />
                <NextStep
                  icon={<Package className="h-4 w-4" />}
                  title="We're preparing your order"
                  body="You'll get a notification when it's ready."
                />
              </section>

              <section className="mt-8 rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                <h2 className="text-[15px] font-bold text-foreground">Order summary</h2>
                <ul className="mt-4 divide-y divide-header-border">
                  {order.items.map((i, idx) => (
                    <li key={idx} className="flex items-center gap-3 py-3">
                      {i.image && (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
                          <img src={i.image} alt={i.name} loading="lazy" className="h-full w-full object-contain p-1.5" />
                          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">
                            {i.quantity}
                          </span>
                        </div>
                      )}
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
                <dl className="mt-3 space-y-1.5 border-t border-header-border pt-4 text-[13.5px]">
                  <Row label="Subtotal" value={`$${order.subtotal.toFixed(2)}`} />
                  {order.discount > 0 && (
                    <Row
                      label={`Promo${order.couponCode ? ` (${order.couponCode})` : ""}`}
                      value={`-$${order.discount.toFixed(2)}`}
                      muted
                    />
                  )}
                  <Row label={isPickup ? "Pickup" : "Delivery"} value={order.fee > 0 ? `$${order.fee.toFixed(2)}` : "Free"} />
                </dl>
                <div className="mt-3 flex items-baseline justify-between border-t border-header-border pt-3">
                  <span className="text-[14px] font-semibold text-foreground/80">Total</span>
                  <span className="text-[20px] font-bold tabular-nums">${order.total.toFixed(2)}</span>
                </div>

                {isPickup ? (
                  <p className="mt-4 flex items-center gap-2 text-[12.5px] text-foreground/65">
                    <CalendarDays className="h-3.5 w-3.5 text-sage" /> Pickup at Party Planet — Tampa, FL
                  </p>
                ) : (
                  order.shipping && (
                    <p className="mt-4 text-[12.5px] text-foreground/65">
                      Delivering to {order.shipping.address1}
                      {order.shipping.address2 ? `, ${order.shipping.address2}` : ""},{" "}
                      {order.shipping.city}, {order.shipping.state} {order.shipping.postcode}
                    </p>
                  )
                )}
              </section>

              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/shop"
                  className="flex h-11 items-center justify-center rounded-full bg-sage px-6 text-[13.5px] font-semibold text-sage-foreground hover:bg-sage/90"
                >
                  Keep shopping
                </Link>
                <Link
                  to="/contact"
                  className="text-[13px] font-medium text-foreground/70 underline-offset-2 hover:text-foreground hover:underline"
                >
                  Need help with this order?
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const NextStep = ({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) => (
  <div className="rounded-[12px] bg-card p-4 ring-1 ring-header-border">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-soft text-sage">{icon}</span>
    <h3 className="mt-2 text-[13.5px] font-bold text-foreground">{title}</h3>
    <p className="mt-0.5 text-[12.5px] text-foreground/65">{body}</p>
  </div>
);

const Row = ({ label, value, muted }: { label: string; value: string; muted?: boolean }) => (
  <div className="flex justify-between">
    <dt className="text-foreground/70">{label}</dt>
    <dd className={`tabular-nums ${muted ? "text-sage" : ""}`}>{value}</dd>
  </div>
);

export default OrderConfirmation;