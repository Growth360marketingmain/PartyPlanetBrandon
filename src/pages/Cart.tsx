import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useCart, formatMoney, FREE_SHIPPING_THRESHOLD, shippingFor, taxFor } from "@/lib/cart";
import { useState } from "react";

const Cart = () => {
  useDocumentMeta({ title: "Your cart | Party Planet" });
  const { items, subtotal, updateQty, removeItem } = useCart();
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState<string | null>(null);
  const navigate = useNavigate();

  const discount = applied === "PARTY10" ? +(subtotal * 0.1).toFixed(2) : 0;
  const shipping = shippingFor(subtotal - discount);
  const tax = taxFor(subtotal - discount);
  const total = Math.max(0, subtotal - discount + shipping + tax);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (items.length === 0) {
    return (
      <SiteLayout>
        <nav aria-label="Breadcrumb" className="mb-4 text-[12px] text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> <span className="mx-1">/</span>{" "}
          <span className="text-foreground font-medium">Cart</span>
        </nav>
        <div className="mx-auto max-w-md text-center py-16">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft/40">
            <ShoppingBag className="h-7 w-7 text-sage" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">
            Once you add items, you'll be able to review, apply promo codes, and check out.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild><Link to="/">Continue shopping</Link></Button>
            <Button variant="outline" asChild>
              <Link to="/collections/bestsellers">Browse bestsellers</Link>
            </Button>
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <nav aria-label="Breadcrumb" className="mb-4 text-[12px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> <span className="mx-1">/</span>{" "}
        <span className="text-foreground font-medium">Cart</span>
      </nav>

      <div className="mb-8 flex items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl font-semibold text-foreground">
          Your cart{" "}
          <span className="text-muted-foreground font-normal text-2xl">({items.length})</span>
        </h1>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          Continue shopping →
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Items */}
        <section>
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {/* Free shipping bar */}
            <div className="border-b border-border bg-sage-soft/15 px-5 py-4">
              <div className="flex items-center gap-2 text-[13px] text-foreground">
                <Truck className="h-4 w-4 text-sage" />
                {remaining === 0 ? (
                  <span className="font-medium">
                    You've unlocked <strong className="text-sage">free shipping</strong>!
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatMoney(remaining)}</strong> more for free shipping
                  </span>
                )}
              </div>
              <Progress value={pct} className="mt-2 h-1.5" />
            </div>

            <ul className="divide-y divide-border">
              {items.map((it) => (
                <li key={it.id} className="flex flex-col sm:flex-row gap-4 p-5">
                  <Link
                    to={`/product/${it.slug}`}
                    className="h-28 w-28 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-muted"
                  >
                    {it.image && (
                      <img src={it.image} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${it.slug}`}
                          className="text-[15px] font-semibold text-foreground hover:text-sage"
                        >
                          {it.name}
                        </Link>
                        {it.variant && (
                          <p className="mt-1 text-[13px] text-muted-foreground">{it.variant}</p>
                        )}
                      </div>
                      <span className="shrink-0 text-[15px] font-semibold text-foreground">
                        {formatMoney(it.price * it.qty)}
                      </span>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-full border border-border">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(it.id, it.qty - 1)}
                          className="flex h-9 w-9 items-center justify-center hover:bg-muted rounded-l-full"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-[14px] font-medium">{it.qty}</span>
                        <button
                          aria-label="Increase quantity"
                          onClick={() => updateQty(it.id, it.qty + 1)}
                          className="flex h-9 w-9 items-center justify-center hover:bg-muted rounded-r-full"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(it.id)}
                        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Summary */}
        <aside className="lg:sticky lg:top-32 lg:self-start space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Order summary</h2>

            <div className="space-y-2 text-[14px]">
              <Row label="Subtotal" value={formatMoney(subtotal)} />
              {discount > 0 && (
                <Row label={`Discount (${applied})`} value={`-${formatMoney(discount)}`} accent />
              )}
              <Row label="Shipping" value={shipping === 0 ? "Free" : formatMoney(shipping)} />
              <Row label="Estimated tax" value={formatMoney(tax)} muted />
            </div>

            <div className="border-t border-border pt-3 flex items-baseline justify-between">
              <span className="text-base font-semibold text-foreground">Total</span>
              <span className="text-2xl font-bold text-foreground">{formatMoney(total)}</span>
            </div>

            <div>
              <label className="block text-[12px] font-semibold uppercase tracking-wider text-foreground mb-1.5">
                Promo code
              </label>
              <div className="flex gap-2">
                <Input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value.toUpperCase())}
                  placeholder="Try PARTY10"
                  className="h-10"
                />
                <Button
                  variant="outline"
                  className="h-10"
                  onClick={() => setApplied(promo === "PARTY10" ? "PARTY10" : null)}
                >
                  Apply
                </Button>
              </div>
              {promo && applied !== promo && promo !== "PARTY10" && (
                <p className="mt-1.5 text-[12px] text-destructive">Invalid promo code.</p>
              )}
              {applied === "PARTY10" && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-sage">
                  <Tag className="h-3 w-3" /> 10% off applied
                </p>
              )}
            </div>

            <Button
              className="w-full h-12 text-[15px] font-semibold"
              onClick={() => navigate("/checkout")}
            >
              Secure checkout <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-muted-foreground">
              <Lock className="h-3 w-3" /> 256-bit SSL · Visa · Mastercard · PayPal · Apple Pay
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-[13px] text-muted-foreground">
              <strong className="text-foreground">Free returns</strong> within 30 days. Need help?{" "}
              <Link to="/help" className="underline hover:text-foreground">Visit our help centre</Link>.
            </p>
          </div>
        </aside>
      </div>
    </SiteLayout>
  );
};

const Row = ({
  label,
  value,
  muted,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  accent?: boolean;
}) => (
  <div className="flex items-center justify-between">
    <span className={muted ? "text-muted-foreground" : "text-foreground"}>{label}</span>
    <span
      className={
        accent
          ? "font-semibold text-sage"
          : muted
          ? "text-muted-foreground"
          : "font-medium text-foreground"
      }
    >
      {value}
    </span>
  </div>
);

export default Cart;
