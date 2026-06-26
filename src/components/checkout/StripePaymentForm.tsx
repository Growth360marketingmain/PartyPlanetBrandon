import { useEffect, useMemo, useState } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import { Loader2, Lock } from "lucide-react";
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
        theme: "flat",
        variables: {
          colorPrimary: "#3f513f",
          colorBackground: "#ffffff",
          colorText: "#1f231f",
          colorDanger: "#b04545",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          fontSizeBase: "14px",
          borderRadius: "10px",
          spacingUnit: "4px",
        },
        rules: {
          ".Input": {
            border: "1px solid hsl(var(--input))",
            boxShadow: "none",
            padding: "10px 12px",
          },
          ".Input:focus": {
            border: "1px solid hsl(var(--ring))",
            boxShadow: "0 0 0 2px hsl(var(--ring) / 0.25)",
          },
          ".Label": { fontWeight: "600", fontSize: "12px", color: "#1f231f" },
          ".Tab": { border: "1px solid hsl(var(--input))", padding: "10px 12px" },
          ".Tab--selected": { borderColor: "#3f513f", boxShadow: "0 0 0 1px #3f513f" },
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
      <div className="flex h-[280px] items-center justify-center rounded-[12px] bg-card ring-1 ring-header-border">
        <Loader2 className="h-5 w-5 animate-spin text-foreground/60" />
      </div>
    );
  }

  return (
    <div className="rounded-[12px] bg-card p-5 ring-1 ring-header-border">
      <Elements stripe={getStripe()} options={options}>
        <InnerForm returnUrl={returnUrl} amountDisplay={amountDisplay} />
      </Elements>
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
      <PaymentElement options={{ layout: "tabs" }} />
      {error && (
        <p className="text-[12.5px] font-medium text-badge-red">{error}</p>
      )}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sage text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-sage/90 disabled:cursor-not-allowed disabled:opacity-60"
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
      <p className="text-center text-[11px] text-foreground/55">
        Secured by Stripe · Card, Apple Pay & Google Pay accepted
      </p>
    </form>
  );
};

export default StripePaymentForm;