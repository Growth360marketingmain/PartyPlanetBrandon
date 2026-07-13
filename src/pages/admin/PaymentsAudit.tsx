import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PaymentEvent {
  id: string;
  woo_order_id: number | null;
  stripe_event_id: string | null;
  event_type: string;
  payment_intent_id: string | null;
  from_status: string | null;
  to_status: string | null;
  amount_cents: number | null;
  reason: string | null;
  created_at: string;
}

interface CheckoutFailure {
  id: string;
  order_id: number | null;
  payment_intent_id: string | null;
  category: string;
  stripe_code: string | null;
  message: string | null;
  created_at: string;
}

export default function PaymentsAudit() {
  const [events, setEvents] = useState<PaymentEvent[]>([]);
  const [failures, setFailures] = useState<CheckoutFailure[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let evQ = supabase
        .from("payment_events_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (orderFilter && /^\d+$/.test(orderFilter)) {
        evQ = evQ.eq("woo_order_id", Number(orderFilter));
      }
      const [{ data: ev }, { data: fl }] = await Promise.all([
        evQ,
        supabase
          .from("checkout_failure_log")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      if (cancelled) return;
      setEvents((ev ?? []) as PaymentEvent[]);
      setFailures((fl ?? []) as CheckoutFailure[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [orderFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <header>
        <h1 className="text-2xl font-semibold">Payments audit</h1>
        <p className="text-sm text-muted-foreground">
          Every Stripe-driven order status change, plus checkout errors reported from the browser.
        </p>
      </header>

      <section className="rounded-2xl border p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Order status changes ({events.length})</h2>
          <input
            className="h-9 w-48 rounded-md border px-3 text-sm"
            placeholder="Filter by order #"
            value={orderFilter}
            onChange={(e) => setOrderFilter(e.target.value)}
          />
        </div>
        {loading ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        ) : events.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No events found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-2 py-2">When</th>
                  <th className="px-2 py-2">Order</th>
                  <th className="px-2 py-2">Event</th>
                  <th className="px-2 py-2">Transition</th>
                  <th className="px-2 py-2">Amount</th>
                  <th className="px-2 py-2">Reason</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id} className="border-t">
                    <td className="px-2 py-2 text-xs">{new Date(ev.created_at).toLocaleString()}</td>
                    <td className="px-2 py-2 font-mono">{ev.woo_order_id ?? "—"}</td>
                    <td className="px-2 py-2">{ev.event_type}</td>
                    <td className="px-2 py-2">{ev.from_status ?? "—"} → {ev.to_status ?? "—"}</td>
                    <td className="px-2 py-2">{ev.amount_cents != null ? `$${(ev.amount_cents / 100).toFixed(2)}` : "—"}</td>
                    <td className="px-2 py-2 text-xs">{ev.reason ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border p-5">
        <h2 className="text-lg font-semibold">Recent checkout failures ({failures.length})</h2>
        {failures.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No failures reported.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-2 py-2">When</th>
                  <th className="px-2 py-2">Order</th>
                  <th className="px-2 py-2">Category</th>
                  <th className="px-2 py-2">Stripe code</th>
                  <th className="px-2 py-2">Message</th>
                </tr>
              </thead>
              <tbody>
                {failures.map((f) => (
                  <tr key={f.id} className="border-t">
                    <td className="px-2 py-2 text-xs">{new Date(f.created_at).toLocaleString()}</td>
                    <td className="px-2 py-2 font-mono">{f.order_id ?? "—"}</td>
                    <td className="px-2 py-2">{f.category}</td>
                    <td className="px-2 py-2 text-xs">{f.stripe_code ?? "—"}</td>
                    <td className="px-2 py-2 text-xs">{f.message ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}