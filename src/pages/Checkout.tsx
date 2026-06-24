import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  CreditCard,
  Store,
  Truck,
  CalendarDays,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import EmptyState from "@/components/shop/EmptyState";
import {
  useCart,
  useFulfillment,
  useUpsellProducts,
  buildWooCheckoutUrl,
} from "@/lib/woo";
import CartUpsell from "@/components/cart/CartUpsell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DELIVERY_FEE = 12;

const PICKUP_TIMES = [
  "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM",
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];

const todayISO = () => new Date().toISOString().slice(0, 10);

const baseContact = z.object({
  firstName: z.string().trim().min(1, "First name required").max(60),
  lastName: z.string().trim().min(1, "Last name required").max(60),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone")
    .max(20)
    .regex(/^[0-9+\-().\s]+$/, "Numbers and -+() only"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

const shippingSchema = baseContact.extend({
  address1: z.string().trim().min(1, "Address required").max(120),
  address2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City required").max(60),
  state: z.string().trim().min(2, "State required").max(40),
  postcode: z.string().trim().regex(/^\d{5}$/, "5-digit ZIP"),
});

const pickupSchema = baseContact.extend({
  pickupDate: z.string().min(1, "Pick a date"),
  pickupTime: z.string().min(1, "Pick a time"),
});

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  pickupDate: string;
  pickupTime: string;
};

const initialForm = (zip: string): FormState => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  notes: "",
  address1: "",
  address2: "",
  city: "",
  state: "FL",
  postcode: zip || "",
  pickupDate: todayISO(),
  pickupTime: "",
});

const Checkout = () => {
  const { items, subtotal, count } = useCart();
  const { method, zip, deliveryEligible } = useFulfillment();
  const upsells = useUpsellProducts(items, 6);
  const fee = method === "delivery" && deliveryEligible ? DELIVERY_FEE : 0;
  const total = subtotal + fee;
  const isPickup = method === "pickup";

  const [form, setForm] = useState<FormState>(() => initialForm(zip));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const schema = isPickup ? pickupSchema : shippingSchema;
    const result = schema.safeParse(form);
    if (!result.success) {
      const next: Partial<Record<keyof FormState, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormState;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setSubmitting(true);
    window.location.href = buildWooCheckoutUrl(items, {
      fulfillment: method,
      zip,
      contact: {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
      },
      shipping: isPickup
        ? undefined
        : {
            address1: form.address1,
            address2: form.address2 || undefined,
            city: form.city,
            state: form.state,
            postcode: form.postcode,
          },
      pickup: isPickup
        ? { date: form.pickupDate, time: form.pickupTime }
        : undefined,
      notes: form.notes || undefined,
    });
  };

  const minDate = useMemo(() => todayISO(), []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <div className="mx-auto w-full max-w-[1200px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
          />
          <h1 className="mt-3 text-[26px] sm:text-[30px] md:text-[36px] font-bold tracking-tight text-foreground">
            Checkout
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-foreground/65">
            <Lock className="h-3.5 w-3.5" /> Secure checkout — payment completes on our protected payment page.
          </p>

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
            <form
              onSubmit={onSubmit}
              className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]"
              noValidate
            >
              <div className="space-y-6">
                {/* Fulfillment summary */}
                <section className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-sage">
                        {isPickup ? <Store className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                      </span>
                      <div>
                        <h2 className="text-[15px] font-bold text-foreground">
                          {isPickup ? "In-store pickup" : "Local delivery"}
                        </h2>
                        <p className="text-[12.5px] text-foreground/65">
                          {isPickup
                            ? "Party Planet — Tampa, FL"
                            : `Delivery to ${zip || "—"} · $${DELIVERY_FEE.toFixed(2)} flat fee`}
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/cart"
                      className="text-[12px] font-medium text-foreground/60 underline-offset-2 hover:text-foreground hover:underline"
                    >
                      Change
                    </Link>
                  </div>
                </section>

                {/* Contact */}
                <section className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <h2 className="text-[15px] font-bold text-foreground">Contact information</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="First name" error={errors.firstName}>
                      <Input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" maxLength={60} />
                    </Field>
                    <Field label="Last name" error={errors.lastName}>
                      <Input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" maxLength={60} />
                    </Field>
                    <Field label="Email" error={errors.email}>
                      <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" maxLength={255} />
                    </Field>
                    <Field label="Phone" error={errors.phone}>
                      <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" maxLength={20} />
                    </Field>
                  </div>
                </section>

                {/* Shipping or Pickup */}
                {isPickup ? (
                  <section className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                    <h2 className="flex items-center gap-2 text-[15px] font-bold text-foreground">
                      <CalendarDays className="h-4 w-4 text-sage" /> Pickup date & time
                    </h2>
                    <p className="mt-1 text-[12.5px] text-foreground/60">
                      We'll have your order ready at the selected time.
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <Field label="Pickup date" error={errors.pickupDate}>
                        <Input
                          type="date"
                          min={minDate}
                          value={form.pickupDate}
                          onChange={(e) => set("pickupDate", e.target.value)}
                        />
                      </Field>
                      <Field label="Pickup time" error={errors.pickupTime}>
                        <select
                          value={form.pickupTime}
                          onChange={(e) => set("pickupTime", e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="">Select a time…</option>
                          {PICKUP_TIMES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </section>
                ) : (
                  <section className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                    <h2 className="text-[15px] font-bold text-foreground">Shipping address</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <Field label="Address" error={errors.address1} className="sm:col-span-2">
                        <Input value={form.address1} onChange={(e) => set("address1", e.target.value)} autoComplete="address-line1" maxLength={120} />
                      </Field>
                      <Field label="Apt, suite (optional)" error={errors.address2} className="sm:col-span-2">
                        <Input value={form.address2} onChange={(e) => set("address2", e.target.value)} autoComplete="address-line2" maxLength={120} />
                      </Field>
                      <Field label="City" error={errors.city}>
                        <Input value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" maxLength={60} />
                      </Field>
                      <Field label="State" error={errors.state}>
                        <Input value={form.state} onChange={(e) => set("state", e.target.value)} autoComplete="address-level1" maxLength={40} />
                      </Field>
                      <Field label="ZIP" error={errors.postcode}>
                        <Input
                          inputMode="numeric"
                          value={form.postcode}
                          onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 5))}
                          autoComplete="postal-code"
                          maxLength={5}
                        />
                      </Field>
                    </div>
                  </section>
                )}

                {/* Notes */}
                <section className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <h2 className="text-[15px] font-bold text-foreground">Order notes / gift message</h2>
                  <p className="mt-1 text-[12.5px] text-foreground/60">Optional — special instructions, gift note, etc.</p>
                  <textarea
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    rows={3}
                    maxLength={500}
                    className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder="e.g. Happy birthday Sara! Please ring the doorbell."
                  />
                </section>

                {upsells.length > 0 && (
                  <CartUpsell products={upsells} title="Last chance — add before you go" />
                )}
              </div>

              <aside className="lg:sticky lg:top-28 lg:self-start space-y-4">
                <div className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
                  <h2 className="text-[16px] font-bold text-foreground">Order summary</h2>
                  <ul className="mt-4 space-y-3 max-h-[320px] overflow-y-auto pr-1">
                    {items.map((i) => (
                      <li key={`${i.productId}-${i.variantSummary ?? ""}`} className="flex items-center gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-header-border">
                          <img src={i.image} alt={i.name} loading="lazy" className="h-full w-full object-contain p-1.5" />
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

                  <dl className="mt-4 space-y-2 border-t border-header-border pt-4 text-[13.5px]">
                    <div className="flex justify-between">
                      <dt className="text-foreground/70">Subtotal ({count})</dt>
                      <dd className="tabular-nums">${subtotal.toFixed(2)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-foreground/70">{isPickup ? "Pickup" : "Delivery"}</dt>
                      <dd className="tabular-nums text-foreground/80">
                        {isPickup ? "Free" : `$${fee.toFixed(2)}`}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex items-baseline justify-between border-t border-header-border pt-3">
                    <span className="text-[14px] font-semibold text-foreground/80">Total</span>
                    <span className="text-[20px] font-bold tabular-nums">${total.toFixed(2)}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Redirecting…" : "Continue to payment"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/cart"
                    className="mt-2 flex h-10 w-full items-center justify-center rounded-full text-[12.5px] font-medium text-foreground/65 hover:text-foreground"
                  >
                    Back to cart
                  </Link>

                  <ul className="mt-4 grid gap-1.5 text-[11.5px] text-foreground/60">
                    <li className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-sage" /> Secure SSL checkout</li>
                    <li className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-sage" /> Card, Apple Pay & Google Pay accepted</li>
                  </ul>
                </div>
              </aside>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Field = ({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={className}>
    <Label className="mb-1.5 block text-[12px] font-semibold text-foreground/75">{label}</Label>
    {children}
    {error && <p className="mt-1 text-[11.5px] font-medium text-badge-red">{error}</p>}
  </div>
);

export default Checkout;