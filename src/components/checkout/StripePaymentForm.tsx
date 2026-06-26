import { useEffect, useMemo, useState } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import { Loader2, Lock, CreditCard } from "lucide-react";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  orderId: number;
  customerEmail?: string;
  returnUrl: string;
  amountDisplay: string;
}

/**
 * Fully inline Stripe PaymentElement (no iframe redirect, no Stripe-hosted page).
 * Theme is tied to the site's brand tokens.
 */
export const StripePaymentForm = ({
  orderId, customerEmail, returnUrl, amountDisplay,
}: Props) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setClientSecret(null);
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("create-payment-intent", {
          body: { orderId, customerEmail, environment: getStripeEnvironment() },
        });
        if (cancelled) return;
        if (error || !data?.clientSecret) {
          setError(error?.message || data?.error || "Could not start payment");
          return;
        }
        setClientSecret(data.clientSecret as string);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Could not start payment");
      }
    })();
    return () => { cancelled = true; };
  }, [orderId, customerEmail]);

  const options = useMemo<StripeElementsOptions | null>(() => {
    if (!clientSecret) return null;
    return {
      clientSecret,
      appearance: {
        theme: "stripe",
        variables: {
          colorPrimary: "#3f513f",
          colorBackground: "#ffffff",
          colorText: "#1f231f",
          colorTextSecondary: "#5b625b",
          colorTextPlaceholder: "#9aa19a",
          colorDanger: "#b04545",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          fontSizeBase: "15px",
          fontWeightNormal: "500",
          borderRadius: "12px",
          spacingUnit: "5px",
          spacingGridRow: "16px",
        },
        rules: {
          ".Input": {
            border: "1px solid #e3e6e3",
            boxShadow: "none",
            padding: "12px 14px",
            backgroundColor: "#ffffff",
          },
          ".Input:hover": { borderColor: "#c9ccc9" },
          ".Input:focus": {
            border: "1px solid #3f513f",
            boxShadow: "0 0 0 3px rgba(63,81,63,0.12)",
          },
          ".Input--invalid": { borderColor: "#b04545" },
          ".Label": {
            fontWeight: "600",
            fontSize: "12.5px",
            color: "#3a3f3a",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            marginBottom: "6px",
          },
          ".Error": { fontSize: "12.5px", marginTop: "6px" },
        },
      },
    };
  }, [clientSecret]);

  if (error) {
    return (
      <div className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
        <p className="text-[13px] font-medium text-badge-red">{error}</p>
      </div>
    );
  }

  if (!options) {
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
            Card details
          </span>
        </div>
        <span className="text-[11px] font-medium uppercase tracking-wider text-foreground/50">
          Debit or credit
        </span>
      </div>
      <div className="px-5 py-5">
        <Elements stripe={getStripe()} options={options}>
          <InnerForm returnUrl={returnUrl} amountDisplay={amountDisplay} />
        </Elements>
      </div>
    </div>
  );
};

const InnerForm = ({ returnUrl, amountDisplay }: { returnUrl: string; amountDisplay: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message ?? "Please review your payment details.");
      setSubmitting(false);
      return;
    }

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed. Please try a different method.");
      setSubmitting(false);
      return;
    }

    // No redirect was required — payment succeeded inline; route to confirmation.
    window.location.assign(returnUrl);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: { type: "accordion", defaultCollapsed: false, radios: false, spacedAccordionItems: false },
          fields: { billingDetails: { address: { country: "never", postalCode: "auto" } } },
          wallets: { applePay: "never", googlePay: "never" },
        }}
      />
      {error && (
        <p className="rounded-lg bg-badge-red/10 px-3 py-2 text-[12.5px] font-medium text-badge-red">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sage text-[14.5px] font-semibold tracking-tight text-sage-foreground shadow-sm transition-all hover:bg-sage/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Pay {amountDisplay}
          </>
        )}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-foreground/55">
        <Lock className="h-3 w-3" />
        Encrypted &amp; secured by Stripe · Visa, Mastercard, Amex, Discover
      </p>
    </form>
  );
};

export default StripePaymentForm;