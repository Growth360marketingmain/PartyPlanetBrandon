import { type FormEvent, useMemo, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2, CreditCard, AlertCircle } from "lucide-react";
import { getStripe } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";
import type { StripeEnv } from "@/lib/stripe";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

interface Props {
  clientSecret: string;
  amountDisplay: string;
  returnUrl: string;
  orderId: number;
  environment: StripeEnv;
}

const StripeCardForm = ({
  clientSecret,
  amountDisplay,
  returnUrl,
  orderId,
  environment,
}: {
  clientSecret: string;
  amountDisplay: string;
  returnUrl: string;
  orderId: number;
  environment: StripeEnv;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalizeWooPayment = async (paymentIntentId: string) => {
    let lastError: unknown;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      const { error: confirmErr } = await supabase.functions.invoke("confirm-order-payment", {
        body: {
          orderId,
          paymentIntentId,
          environment,
        },
      });
      if (!confirmErr) return;
      lastError = confirmErr;
      console.error(`[checkout] confirm-order-payment failed attempt ${attempt}`, confirmErr);
      if (attempt < 3) await wait(attempt * 900);
    }
    throw lastError instanceof Error ? lastError : new Error("Order payment finalization failed");
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements || processing) return;

    setProcessing(true);
    setError(null);

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: { return_url: returnUrl },
      redirect: "if_required",
    });

    // ACH (`us_bank_account`) settles asynchronously — Stripe returns
    // `processing` on a successful confirmation. Treat that as a success so
    // the shopper gets a confirmation instead of a false "payment failed".
    const okStatuses = new Set(["succeeded", "processing", "requires_capture"]);
    if (confirmError || !paymentIntent || !okStatuses.has(paymentIntent.status)) {
      const failedPaymentIntentId = paymentIntent?.id
        ?? (confirmError as { payment_intent?: { id?: string } } | undefined)?.payment_intent?.id;
      if (failedPaymentIntentId?.startsWith("pi_")) {
        try {
          await finalizeWooPayment(failedPaymentIntentId);
        } catch (e) {
          console.error("[checkout] failed-payment finalization threw", e);
        }
      }
      setError(confirmError?.message ?? "Payment failed. Please try another method.");
      setProcessing(false);
      return;
    }

    // For instant methods (card), mark the Woo order paid before redirecting.
    // For ACH (`processing`), Stripe will finalize via webhook when the debit
    // clears — we still send the shopper to the confirmation page so they
    // get an email and a summary.
    if (paymentIntent.status === "succeeded") {
      try {
        await finalizeWooPayment(paymentIntent.id);
      } catch (e) {
        console.error("[checkout] confirm-order-payment threw", e);
        setError(
          "Your card was charged, but we couldn't finish marking the order paid. Please call the store before trying again.",
        );
        setProcessing(false);
        return;
      }
    }

    window.location.assign(returnUrl);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: { type: "tabs", defaultCollapsed: false },
          fields: { billingDetails: "auto" },
        }}
      />
      {error && (
        <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || !elements || processing}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-[14px] font-bold text-background shadow-sm transition hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        {processing ? "Processing payment…" : `Pay ${amountDisplay}`}
      </button>
      {environment === "sandbox" && (
        <p className="text-center text-[11.5px] text-foreground/70">
          Test mode: use 4242 4242 4242 4242, any future date, and any CVC.
        </p>
      )}
    </form>
  );
};

export const StripePaymentForm = ({ clientSecret, amountDisplay, returnUrl, orderId, environment }: Props) => {
  const options = useMemo(() => {
    return {
      clientSecret,
      appearance: { theme: "stripe" as const },
    };
  }, [clientSecret]);

  if (!clientSecret) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-2xl bg-card ring-1 ring-header-border">
        <Loader2 className="h-5 w-5 animate-spin text-foreground/60" />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-header-border">
      <div className="flex items-center justify-between border-b border-header-border/70 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-foreground/70" />
          <span className="text-[13px] font-semibold tracking-tight text-foreground">
            Secure payment
          </span>
        </div>
        <span className="text-[11px] font-medium uppercase tracking-wider text-foreground/50">
          {amountDisplay}
        </span>
      </div>
      <div className="px-5 py-5">
        <Elements stripe={getStripe()} options={options}>
          <StripeCardForm
            clientSecret={clientSecret}
            amountDisplay={amountDisplay}
            returnUrl={returnUrl}
            orderId={orderId}
            environment={environment}
          />
        </Elements>
      </div>
    </div>
  );
};

export default StripePaymentForm;