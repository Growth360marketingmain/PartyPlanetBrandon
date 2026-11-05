import { useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type OrderStatus = {
  woo_order_id: number;
  order_number: string | null;
  status: string;
  fulfillment: string | null;
  total: number;
  currency: string;
  shipping_carrier: string | null;
  shipping_tracking: string | null;
  tracking_url: string | null;
  date_paid: string | null;
  created_at: string;
};

const STATUS_COPY: Record<string, string> = {
  pending: "Waiting for payment",
  processing: "Paid — we're preparing your order",
  "on-hold": "On hold — we'll contact you",
  completed: "Completed",
  cancelled: "Cancelled",
  refunded: "Refunded",
  failed: "Payment failed — you can place the order again",
};

export default function TrackOrder() {
  const [order, setOrder] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OrderStatus | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setResult(null);
    const { data, error } = await supabase.functions.invoke("order-status", { body: { order, email } });
    setLoading(false);
    if (error) {
      let msg = "Something went wrong. Please try again.";
      if (error instanceof FunctionsHttpError) {
        try { msg = (await error.context.json()).error ?? msg; } catch { /* keep default */ }
      }
      setError(msg);
      return;
    }
    setResult(data.order);
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-[28px] font-bold tracking-tight text-foreground">Track your order</h1>
      <p className="mt-2 text-[14px] text-foreground/70">
        Enter the order number from your confirmation email and the email you used at checkout.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="order">Order number</Label>
          <Input id="order" inputMode="numeric" required value={order} onChange={(e) => setOrder(e.target.value)} placeholder="106169" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button type="submit" disabled={loading} className="w-full">{loading ? "Looking up…" : "Find my order"}</Button>
      </form>
      {error && <p role="alert" className="mt-4 text-[14px] text-destructive">{error}</p>}
      {result && (
        <section aria-live="polite" className="mt-6 rounded-[12px] bg-card p-5 ring-1 ring-header-border">
          <h2 className="text-[16px] font-bold">Order #{result.order_number ?? result.woo_order_id}</h2>
          <p className="mt-1 text-[14px]">{STATUS_COPY[result.status] ?? result.status}</p>
          <p className="mt-1 text-[13px] text-foreground/70">
            {result.fulfillment === "shipping" ? "Shipping" : result.fulfillment === "delivery" ? "Local delivery" : "Store pickup at 939 Oakfield Dr, Brandon, FL"}
            {" · "}{new Intl.NumberFormat("en-US", { style: "currency", currency: result.currency || "USD" }).format(result.total)}
          </p>
          {result.shipping_tracking && (
            <p className="mt-3 text-[14px]">
              {result.shipping_carrier ?? "Tracking"}:{" "}
              {result.tracking_url ? <a className="underline" href={result.tracking_url} target="_blank" rel="noreferrer">{result.shipping_tracking}</a> : result.shipping_tracking}
            </p>
          )}
          <p className="mt-3 text-[13px] text-foreground/60">Questions? Call (813) 324-7325.</p>
        </section>
      )}
    </main>
  );
}
