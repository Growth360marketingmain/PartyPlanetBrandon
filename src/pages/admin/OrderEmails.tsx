import { useState } from "react";
import { Loader2, Search, Send, CheckCircle2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

type OrderRow = {
  id: string;
  woo_order_id: number | null;
  order_number: string | null;
  email: string | null;
  customer_name: string | null;
  fulfillment: string | null;
  status: string | null;
  total: number | null;
};

type TemplateOption = {
  templateName: string;
  label: string;
  description: string;
  buildData: (order: OrderRow, extra: ExtraFields) => Record<string, unknown>;
  needs?: Array<keyof ExtraFields>;
};

type ExtraFields = {
  deliveryWindow: string;
  driverNote: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  estimatedDelivery: string;
  cancelReason: string;
  refundAmount: string;
  refundMethod: string;
  refundPartial: string;
  refundReason: string;
};

const firstName = (name: string | null | undefined) =>
  (name ?? "").split(" ")[0] || undefined;

const OPTIONS: TemplateOption[] = [
  {
    templateName: "pickup-ready",
    label: "Pickup ready",
    description: "Tell the customer their order is packed and waiting.",
    buildData: (o) => ({
      orderNumber: o.order_number,
      customerName: firstName(o.customer_name),
    }),
  },
  {
    templateName: "out-for-delivery",
    label: "Out for delivery",
    description: "Send when the driver leaves the shop.",
    needs: ["deliveryWindow", "driverNote"],
    buildData: (o, e) => ({
      orderNumber: o.order_number,
      customerName: firstName(o.customer_name),
      deliveryWindow: e.deliveryWindow || undefined,
      driverNote: e.driverNote || undefined,
    }),
  },
  {
    templateName: "order-shipped",
    label: "Shipped",
    description: "Send with tracking # once the package ships.",
    needs: ["carrier", "trackingNumber", "trackingUrl", "estimatedDelivery"],
    buildData: (o, e) => ({
      orderNumber: o.order_number,
      customerName: firstName(o.customer_name),
      carrier: e.carrier || undefined,
      trackingNumber: e.trackingNumber || undefined,
      trackingUrl: e.trackingUrl || undefined,
      estimatedDelivery: e.estimatedDelivery || undefined,
    }),
  },
  {
    templateName: "order-completed",
    label: "Order completed",
    description: "Wrap-up email with a review link.",
    buildData: (o) => ({
      orderNumber: o.order_number,
      customerName: firstName(o.customer_name),
    }),
  },
  {
    templateName: "order-cancelled",
    label: "Order cancelled (customer)",
    description: "Let the customer know their order has been cancelled.",
    needs: ["cancelReason", "refundAmount", "refundMethod"],
    buildData: (o, e) => {
      const amt = parseFloat(e.refundAmount);
      return {
        orderNumber: o.order_number,
        customerName: firstName(o.customer_name),
        reason: e.cancelReason || undefined,
        refundExpected: Number.isFinite(amt) && amt > 0,
        refundAmount: Number.isFinite(amt) && amt > 0 ? amt : undefined,
        refundMethod: e.refundMethod || undefined,
      };
    },
  },
  {
    templateName: "order-cancelled-owner",
    label: "Order cancelled (owner alert)",
    description: "Notify the business inbox that an order was cancelled.",
    needs: ["cancelReason"],
    buildData: (o, e) => ({
      orderNumber: o.order_number,
      customerName: o.customer_name || undefined,
      customerEmail: o.email || undefined,
      fulfillment: o.fulfillment || undefined,
      total: o.total ?? undefined,
      reason: e.cancelReason || undefined,
      cancelledBy: "admin",
    }),
  },
  {
    templateName: "refund-issued",
    label: "Refund issued (customer)",
    description: "Confirm a refund was sent to the customer.",
    needs: ["refundAmount", "refundMethod", "refundPartial", "refundReason"],
    buildData: (o, e) => {
      const amt = parseFloat(e.refundAmount);
      return {
        orderNumber: o.order_number,
        customerName: firstName(o.customer_name),
        refundAmount: Number.isFinite(amt) ? amt : undefined,
        refundMethod: e.refundMethod || undefined,
        partial: e.refundPartial === "yes",
        reason: e.refundReason || undefined,
      };
    },
  },
  {
    templateName: "refund-issued-owner",
    label: "Refund issued (owner alert)",
    description: "Record a refund in the business inbox.",
    needs: ["refundAmount", "refundMethod", "refundPartial", "refundReason"],
    buildData: (o, e) => {
      const amt = parseFloat(e.refundAmount);
      return {
        orderNumber: o.order_number,
        customerName: o.customer_name || undefined,
        customerEmail: o.email || undefined,
        refundAmount: Number.isFinite(amt) ? amt : undefined,
        refundMethod: e.refundMethod || undefined,
        partial: e.refundPartial === "yes",
        reason: e.refundReason || undefined,
        issuedBy: "admin",
      };
    },
  },
];

const OrderEmails = () => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [extra, setExtra] = useState<ExtraFields>({
    deliveryWindow: "",
    driverNote: "",
    carrier: "",
    trackingNumber: "",
    trackingUrl: "",
    estimatedDelivery: "",
    cancelReason: "",
    refundAmount: "",
    refundMethod: "",
    refundPartial: "no",
    refundReason: "",
  });

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setOrder(null);
    setSent({});
    try {
      const asNumber = Number(q.replace(/[^0-9]/g, ""));
      let builder = supabase.from("orders").select("*").limit(1);
      if (Number.isFinite(asNumber) && asNumber > 0) {
        builder = builder.or(`woo_order_id.eq.${asNumber},order_number.eq.${asNumber}`);
      } else {
        builder = builder.eq("order_number", q);
      }
      const { data, error } = await builder.maybeSingle();
      if (error) throw error;
      if (!data) {
        toast.error("No order found for that number.");
        return;
      }
      setOrder(data as OrderRow);
    } catch (err) {
      console.error(err);
      toast.error("Lookup failed. Check the number and try again.");
    } finally {
      setLoading(false);
    }
  };

  const send = async (opt: TemplateOption) => {
    if (!order?.email) {
      // Owner-alert templates use a fixed `to:` on the template itself, so
      // recipientEmail is only a formal requirement of the send function.
      const isOwnerAlert = opt.templateName.endsWith("-owner");
      if (!isOwnerAlert) {
        toast.error("Order has no email on file.");
        return;
      }
    }
    setSending(opt.templateName);
    try {
      const { error } = await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: opt.templateName,
          recipientEmail: order.email || "owner@internal.local",
          idempotencyKey: `${opt.templateName}-${order.order_number ?? order.id}-${Date.now()}`,
          templateData: opt.buildData(order, extra),
        },
      });
      if (error) throw error;
      toast.success(
        opt.templateName.endsWith("-owner")
          ? `${opt.label} sent to business inbox`
          : `${opt.label} email queued for ${order.email}`,
      );
      setSent((s) => ({ ...s, [opt.templateName]: true }));
    } catch (err) {
      console.error(err);
      toast.error(`Failed to send ${opt.label} email.`);
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
        <h1 className="font-serif italic text-3xl text-foreground sm:text-4xl">Order emails</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Look up an order by number, then send a status email to the customer.
        </p>

        <form onSubmit={lookup} className="mt-6 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order number (e.g. 10248)"
            className="h-11 flex-1 rounded-xl border border-foreground/15 bg-background px-3.5 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Look up
          </button>
        </form>

        {order && (
          <section className="mt-8 rounded-2xl border border-foreground/10 bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Order #{order.order_number ?? order.woo_order_id}
                </p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {order.customer_name || "—"}
                </p>
                <p className="text-sm text-muted-foreground">{order.email}</p>
              </div>
              <div className="text-right text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <p>{order.fulfillment}</p>
                <p>Status: {order.status}</p>
                {order.total != null && <p>Total: ${Number(order.total).toFixed(2)}</p>}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {OPTIONS.map((opt) => {
                const needs = opt.needs ?? [];
                return (
                  <div key={opt.templateName} className="rounded-xl border border-foreground/10 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => send(opt)}
                        disabled={sending !== null}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.14em] text-background disabled:opacity-60"
                      >
                        {sending === opt.templateName ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : sent[opt.templateName] ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {sent[opt.templateName] ? "Sent" : "Send"}
                      </button>
                    </div>
                    {needs.length > 0 && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {needs.map((field) => (
                          <input
                            key={field}
                            placeholder={fieldPlaceholder(field)}
                            value={extra[field]}
                            onChange={(e) => setExtra({ ...extra, [field]: e.target.value })}
                            className="h-9 rounded-lg border border-foreground/15 bg-background px-3 text-[13px] text-foreground focus:border-foreground/40 focus:outline-none"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

const fieldPlaceholder = (field: keyof ExtraFields): string => {
  switch (field) {
    case "deliveryWindow":
      return "Delivery window (e.g. Today, 2–4 PM)";
    case "driverNote":
      return "Note from driver (optional)";
    case "carrier":
      return "Carrier (e.g. USPS)";
    case "trackingNumber":
      return "Tracking number";
    case "trackingUrl":
      return "Tracking URL";
    case "estimatedDelivery":
      return "Estimated delivery (e.g. Tue, Jul 15)";
    case "cancelReason":
      return "Cancellation reason (e.g. Out of stock)";
    case "refundAmount":
      return "Refund amount (e.g. 48.15)";
    case "refundMethod":
      return "Refund method (e.g. original card)";
    case "refundPartial":
      return "Partial refund? yes / no";
    case "refundReason":
      return "Refund reason (optional)";
  }
};

export default OrderEmails;