import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronLeft, CreditCard, Lock, MapPin, ShieldCheck, Truck } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useCart, formatMoney, shippingFor, taxFor } from "@/lib/cart";

type StepId = "contact" | "shipping" | "payment" | "review";

const steps: { id: StepId; label: string; icon: typeof MapPin }[] = [
  { id: "contact", label: "Contact", icon: MapPin },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: ShieldCheck },
];

const Checkout = () => {
  useDocumentMeta({ title: "Checkout | Party Planet" });
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [stepIdx, setStepIdx] = useState(0);
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("card");

  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
    cardNumber: "",
    cardExp: "",
    cardCvc: "",
    cardName: "",
  });

  const setField = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const shippingCost = useMemo(() => {
    if (shippingMethod === "express") return 14.99;
    if (shippingMethod === "pickup") return 0;
    return shippingFor(subtotal);
  }, [shippingMethod, subtotal]);
  const tax = taxFor(subtotal);
  const total = subtotal + shippingCost + tax;

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md text-center py-16">
          <h1 className="text-2xl font-semibold text-foreground">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">Add a few items before checking out.</p>
          <Button asChild className="mt-6"><Link to="/">Continue shopping</Link></Button>
        </div>
      </SiteLayout>
    );
  }

  const currentStep = steps[stepIdx].id;
  const isLast = stepIdx === steps.length - 1;

  const next = () => setStepIdx((i) => Math.min(i + 1, steps.length - 1));
  const prev = () => setStepIdx((i) => Math.max(i - 1, 0));

  const placeOrder = () => {
    const orderId = `PP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    clear();
    navigate(`/checkout/success/${orderId}`);
  };

  return (
    <SiteLayout>
      <nav aria-label="Breadcrumb" className="mb-4 text-[12px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link> <span className="mx-1">/</span>{" "}
        <Link to="/cart" className="hover:text-foreground">Cart</Link> <span className="mx-1">/</span>{" "}
        <span className="text-foreground font-medium">Checkout</span>
      </nav>

      <h1 className="text-3xl sm:text-4xl font-semibold text-foreground mb-6">Checkout</h1>

      {/* Stepper */}
      <ol className="mb-8 flex items-center gap-2 sm:gap-4 overflow-x-auto pb-2">
        {steps.map((s, i) => {
          const done = i < stepIdx;
          const active = i === stepIdx;
          const Icon = s.icon;
          return (
            <li key={s.id} className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={i > stepIdx}
                onClick={() => i < stepIdx && setStepIdx(i)}
                className={[
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : done
                    ? "border-sage bg-sage-soft/40 text-foreground hover:bg-sage-soft/60"
                    : "border-border bg-background text-muted-foreground",
                ].join(" ")}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
                <span>{i + 1}. {s.label}</span>
              </button>
              {i < steps.length - 1 && (
                <span className={`hidden sm:block h-px w-8 ${done ? "bg-sage" : "bg-border"}`} />
              )}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Step content */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6">
          {currentStep === "contact" && (
            <>
              <header>
                <h2 className="text-xl font-semibold text-foreground">Contact information</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  We'll send your order confirmation here.
                </p>
              </header>
              <div className="grid gap-4">
                <Field id="email" label="Email" type="email" value={form.email} onChange={setField("email")} placeholder="you@example.com" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="firstName" label="First name" value={form.firstName} onChange={setField("firstName")} />
                  <Field id="lastName" label="Last name" value={form.lastName} onChange={setField("lastName")} />
                </div>
              </div>
            </>
          )}

          {currentStep === "shipping" && (
            <>
              <header>
                <h2 className="text-xl font-semibold text-foreground">Shipping address</h2>
                <p className="text-sm text-muted-foreground mt-1">Where should we send your order?</p>
              </header>
              <div className="grid gap-4">
                <Field id="address" label="Street address" value={form.address} onChange={setField("address")} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field id="city" label="City" value={form.city} onChange={setField("city")} />
                  <Field id="state" label="State" value={form.state} onChange={setField("state")} />
                  <Field id="zip" label="ZIP" value={form.zip} onChange={setField("zip")} />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Delivery method</h3>
                <RadioGroup value={shippingMethod} onValueChange={setShippingMethod} className="space-y-2">
                  <ShippingOption value="standard" title="Standard" desc="3–5 business days" price={shippingFor(subtotal)} />
                  <ShippingOption value="express" title="Express" desc="1–2 business days" price={14.99} />
                  <ShippingOption value="pickup" title="Store pickup" desc="Ready in 2 hours · 12 locations" price={0} />
                </RadioGroup>
              </div>
            </>
          )}

          {currentStep === "payment" && (
            <>
              <header>
                <h2 className="text-xl font-semibold text-foreground">Payment</h2>
                <p className="text-sm text-muted-foreground mt-1">All transactions are secure and encrypted.</p>
              </header>

              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid gap-2 sm:grid-cols-3">
                {[
                  { v: "card", l: "Credit card" },
                  { v: "paypal", l: "PayPal" },
                  { v: "apple", l: "Apple Pay" },
                ].map((p) => (
                  <Label
                    key={p.v}
                    htmlFor={`pay-${p.v}`}
                    className={[
                      "flex items-center gap-2 rounded-xl border px-3 py-3 cursor-pointer transition-colors",
                      paymentMethod === p.v
                        ? "border-foreground bg-sage-soft/15"
                        : "border-border hover:bg-muted/40",
                    ].join(" ")}
                  >
                    <RadioGroupItem value={p.v} id={`pay-${p.v}`} />
                    <span className="text-sm font-medium">{p.l}</span>
                  </Label>
                ))}
              </RadioGroup>

              {paymentMethod === "card" && (
                <div className="grid gap-4">
                  <Field id="cardName" label="Name on card" value={form.cardName} onChange={setField("cardName")} />
                  <Field id="cardNumber" label="Card number" value={form.cardNumber} onChange={setField("cardNumber")} placeholder="1234 5678 9012 3456" />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="cardExp" label="Expiry (MM/YY)" value={form.cardExp} onChange={setField("cardExp")} />
                    <Field id="cardCvc" label="CVC" value={form.cardCvc} onChange={setField("cardCvc")} />
                  </div>
                </div>
              )}
              {paymentMethod !== "card" && (
                <p className="rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                  You'll be redirected to {paymentMethod === "paypal" ? "PayPal" : "Apple Pay"} to complete your purchase securely.
                </p>
              )}
            </>
          )}

          {currentStep === "review" && (
            <>
              <header>
                <h2 className="text-xl font-semibold text-foreground">Review your order</h2>
                <p className="text-sm text-muted-foreground mt-1">Everything look right? Place your order below.</p>
              </header>

              <ReviewBlock title="Contact" onEdit={() => setStepIdx(0)}>
                <p className="text-sm text-foreground">{form.email || "—"}</p>
              </ReviewBlock>
              <ReviewBlock title="Shipping" onEdit={() => setStepIdx(1)}>
                <p className="text-sm text-foreground">
                  {form.firstName} {form.lastName}<br />
                  {form.address}<br />
                  {form.city}, {form.state} {form.zip}<br />
                  {form.country}
                </p>
                <p className="mt-2 text-[13px] text-muted-foreground">
                  Method: <strong className="text-foreground capitalize">{shippingMethod}</strong>
                </p>
              </ReviewBlock>
              <ReviewBlock title="Payment" onEdit={() => setStepIdx(2)}>
                <p className="text-sm text-foreground capitalize">
                  {paymentMethod === "card"
                    ? `Card ending ${form.cardNumber.slice(-4) || "••••"}`
                    : paymentMethod}
                </p>
              </ReviewBlock>
            </>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
            <Button
              variant="ghost"
              onClick={stepIdx === 0 ? () => navigate("/cart") : prev}
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              {stepIdx === 0 ? "Back to cart" : "Back"}
            </Button>
            <Button
              onClick={isLast ? placeOrder : next}
              className="h-11 px-6 font-semibold"
            >
              {isLast ? (
                <>
                  <Lock className="h-4 w-4 mr-1.5" /> Place order · {formatMoney(total)}
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </section>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-32 lg:self-start space-y-4">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-base font-semibold text-foreground">Order summary</h2>
            </div>
            <ul className="divide-y divide-border max-h-[280px] overflow-y-auto">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3 px-5 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {it.image && <img src={it.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">
                      {it.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13px] font-medium text-foreground">{it.name}</p>
                    {it.variant && <p className="text-[12px] text-muted-foreground">{it.variant}</p>}
                  </div>
                  <span className="text-[13px] font-semibold text-foreground">{formatMoney(it.price * it.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="px-5 py-4 space-y-2 text-[13.5px] border-t border-border">
              <SumRow label="Subtotal" value={formatMoney(subtotal)} />
              <SumRow label="Shipping" value={shippingCost === 0 ? "Free" : formatMoney(shippingCost)} />
              <SumRow label="Tax" value={formatMoney(tax)} muted />
              <div className="border-t border-border pt-2 flex items-baseline justify-between">
                <span className="text-base font-semibold text-foreground">Total</span>
                <span className="text-xl font-bold text-foreground">{formatMoney(total)}</span>
              </div>
            </div>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-muted-foreground">
            <Lock className="h-3 w-3" /> Secure SSL · 30-day returns
          </p>
        </aside>
      </div>
    </SiteLayout>
  );
};

const Field = ({
  id, label, value, onChange, type = "text", placeholder,
}: {
  id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string; placeholder?: string;
}) => (
  <div>
    <Label htmlFor={id} className="text-[12.5px] font-medium text-foreground">{label}</Label>
    <Input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} className="mt-1.5 h-11" />
  </div>
);

const ShippingOption = ({
  value, title, desc, price,
}: { value: string; title: string; desc: string; price: number }) => (
  <Label
    htmlFor={`ship-${value}`}
    className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 cursor-pointer hover:bg-muted/40 transition-colors data-[state=checked]:border-foreground"
  >
    <RadioGroupItem value={value} id={`ship-${value}`} />
    <div className="flex-1">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="text-[12.5px] text-muted-foreground">{desc}</p>
    </div>
    <span className="text-sm font-semibold text-foreground">
      {price === 0 ? "Free" : formatMoney(price)}
    </span>
  </Label>
);

const ReviewBlock = ({
  title, onEdit, children,
}: { title: string; onEdit: () => void; children: React.ReactNode }) => (
  <div className="rounded-xl border border-border bg-background p-4">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <button onClick={onEdit} className="text-[12px] font-medium text-sage hover:underline">Edit</button>
    </div>
    {children}
  </div>
);

const SumRow = ({ label, value, muted }: { label: string; value: string; muted?: boolean }) => (
  <div className="flex items-center justify-between">
    <span className={muted ? "text-muted-foreground" : "text-foreground"}>{label}</span>
    <span className={muted ? "text-muted-foreground" : "font-medium text-foreground"}>{value}</span>
  </div>
);

export default Checkout;
