import { type FormEvent, useMemo, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2, CreditCard, AlertCircle, RefreshCw } from "lucide-react";
import { getStripe } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";
import type { StripeEnv } from "@/lib/stripe";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const FUNCTIONS_BASE = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1` : "";
const FUNCTIONS_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
// Real card auth (esp. 3D Secure) commonly takes 15–25s. 10s was too
// aggressive and produced false "couldn't reach payment network" errors
// on perfectly good cards. 30s covers virtually all successful auths
// while still preventing an infinite spinner.
const CARD_CONFIRM_TIMEOUT_MS = 30_000;
const TIMEOUT_RECONCILE_DELAY_SECONDS = 30;

// Race a promise against a timeout so a hung network/gateway call can't
// leave the "Processing payment…" spinner up forever. Rejects with a
// distinctive Error so callers can classify it as a network/timeout
// failure instead of a generic Stripe error.
class PaymentTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentTimeoutError";
  }
}
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new PaymentTimeoutError(`${label} timed out after ${Math.round(ms / 1000)}s`)),
      ms,
    );
    promise.then(
      (value) => { window.clearTimeout(timer); resolve(value); },
      (err) => { window.clearTimeout(timer); reject(err); },
    );
  });
}

function paymentIntentIdFromClientSecret(clientSecret: string): string | undefined {
  const [id] = clientSecret.split("_secret_", 1);
  return id?.startsWith("pi_") ? id : undefined;
}

type FailureCategory =
  | "card_declined"
  | "insufficient_funds"
  | "expired_card"
  | "incorrect_cvc"
  | "processing_error"
  | "authentication_required"
  | "authentication_failure"
  | "network_error"
  | "amount_mismatch"
  | "not_finalized"
  | "unknown";

interface ClassifiedError {
  category: FailureCategory;
  headline: string;
  detail: string;
  retryable: boolean;
}

const FRIENDLY: Record<FailureCategory, { headline: string; detail: string; retryable: boolean }> = {
  card_declined: {
    headline: "Your card was declined",
    detail: "Your bank turned down this charge. Try a different card, or contact your bank to approve it and retry.",
    retryable: true,
  },
  insufficient_funds: {
    headline: "Not enough funds on the card",
    detail: "This card doesn't have enough available balance to cover the order. Try another payment method.",
    retryable: true,
  },
  expired_card: {
    headline: "Card expired",
    detail: "The card you entered has expired. Please use a different card.",
    retryable: true,
  },
  incorrect_cvc: {
    headline: "Security code didn't match",
    detail: "Double-check the CVC on the back of your card and try again.",
    retryable: true,
  },
  processing_error: {
    headline: "Payment processor error",
    detail: "Something went wrong on the payment network. Please try again in a moment.",
    retryable: true,
  },
  authentication_required: {
    headline: "Extra verification needed",
    detail: "Your bank asked for extra verification. Please complete the check and retry.",
    retryable: true,
  },
  authentication_failure: {
    headline: "3D Secure check didn't complete",
    detail: "The bank's identity check didn't finish. Try again, or use a different card.",
    retryable: true,
  },
  network_error: {
    headline: "Couldn't reach the payment network",
    detail: "Check your internet connection and try again.",
    retryable: true,
  },
  amount_mismatch: {
    headline: "Order total changed",
    detail: "Your card was charged, but the order total changed while paying. Please call the store before retrying.",
    retryable: false,
  },
  not_finalized: {
    headline: "Payment couldn't be finalized",
    detail: "Your card was charged, but we couldn't finish marking the order paid. Please contact the store before trying again.",
    retryable: false,
  },
  unknown: {
    headline: "Payment couldn't be completed",
    detail: "Something went wrong processing your payment. Please try again.",
    retryable: true,
  },
};

function classifyStripeError(err: any): ClassifiedError {
  const code: string | undefined = err?.code ?? err?.decline_code;
  const declineCode: string | undefined = err?.decline_code;
  let category: FailureCategory = "unknown";
  if (declineCode === "insufficient_funds" || code === "insufficient_funds") category = "insufficient_funds";
  else if (code === "expired_card" || declineCode === "expired_card") category = "expired_card";
  else if (code === "incorrect_cvc" || code === "invalid_cvc") category = "incorrect_cvc";
  else if (code === "processing_error") category = "processing_error";
  else if (code === "authentication_required") category = "authentication_required";
  else if (code === "payment_intent_authentication_failure") category = "authentication_failure";
  else if (code === "api_connection_error" || code === "api_error") category = "network_error";
  else if (code === "card_declined" || err?.type === "card_error") category = "card_declined";
  const friendly = FRIENDLY[category];
  return { category, ...friendly, detail: err?.message ? `${friendly.detail}` : friendly.detail };
}

async function reportFailure(payload: {
  orderId: number;
  paymentIntentId?: string;
  category: FailureCategory;
  stripeCode?: string;
  declineCode?: string;
  message?: string;
}) {
  try {
    await supabase.functions.invoke("log-checkout-failure", {
      body: {
        orderId: payload.orderId,
        paymentIntentId: payload.paymentIntentId,
        category: payload.category,
        stripeCode: payload.stripeCode,
        declineCode: payload.declineCode,
        message: payload.message,
      },
    });
  } catch (e) {
    console.error("[checkout] log-checkout-failure failed", e);
  }
}

function finalizeOrderInBackground(payload: {
  orderId: number;
  paymentIntentId: string;
  environment: StripeEnv;
  retryAfterSeconds?: number;
}) {
  try {
    if (!FUNCTIONS_BASE || !FUNCTIONS_KEY) return;
    window.fetch(`${FUNCTIONS_BASE}/confirm-order-payment`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: FUNCTIONS_KEY,
        Authorization: `Bearer ${FUNCTIONS_KEY}`,
      },
      body: JSON.stringify(payload),
    }).catch((e) => console.error("[checkout] background order finalization failed", e));
  } catch (e) {
    console.error("[checkout] background order finalization could not start", e);
  }
}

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
  onRetry,
}: {
  clientSecret: string;
  amountDisplay: string;
  returnUrl: string;
  orderId: number;
  environment: StripeEnv;
  onRetry: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<ClassifiedError | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements || processing) return;

    setProcessing(true);
    setError(null);

    let confirmError: any;
    let paymentIntent: any;
    try {
      // Cap the Stripe call so a hung network / stuck 3DS iframe
      // can't leave the shopper staring at a spinner indefinitely.
      const result = await withTimeout(
        stripe.confirmPayment({
          elements,
          clientSecret,
          confirmParams: { return_url: returnUrl },
          redirect: "if_required",
        }),
        CARD_CONFIRM_TIMEOUT_MS,
        "Payment confirmation",
      );
      confirmError = result.error;
      paymentIntent = result.paymentIntent;
    } catch (e) {
      console.error("[checkout] stripe.confirmPayment threw", e);
      const isTimeout = e instanceof PaymentTimeoutError;
      const timeoutPaymentIntentId = isTimeout ? paymentIntentIdFromClientSecret(clientSecret) : undefined;
      if (timeoutPaymentIntentId) {
        finalizeOrderInBackground({
          orderId,
          paymentIntentId: timeoutPaymentIntentId,
          environment,
          retryAfterSeconds: TIMEOUT_RECONCILE_DELAY_SECONDS,
        });
      }
      const classified: ClassifiedError = {
        category: "network_error",
        ...FRIENDLY.network_error,
        detail: isTimeout
          ? "The bank or payment network took too long to answer. We stopped this screen so it would not keep spinning. If your banking app or card account shows a charge, call the store with this order number before retrying."
          : FRIENDLY.network_error.detail,
      };
      setError(classified);
      setProcessing(false);
      void reportFailure({
        orderId,
        paymentIntentId: timeoutPaymentIntentId,
        category: "network_error",
        message: e instanceof Error ? e.message : String(e),
      });
      return;
    }

    // ACH (`us_bank_account`) settles asynchronously — Stripe returns
    // `processing` on a successful confirmation. Treat that as a success so
    // the shopper gets a confirmation instead of a false "payment failed".
    const okStatuses = new Set(["succeeded", "processing", "requires_capture"]);
    if (confirmError || !paymentIntent || !okStatuses.has(paymentIntent.status)) {
      const failedPaymentIntentId = paymentIntent?.id
        ?? (confirmError as { payment_intent?: { id?: string } } | undefined)?.payment_intent?.id;
      if (failedPaymentIntentId?.startsWith("pi_")) {
        finalizeOrderInBackground({ orderId, paymentIntentId: failedPaymentIntentId, environment });
      }
      const classified = classifyStripeError(confirmError ?? {});
      setError(classified);
      setProcessing(false);
      void reportFailure({
        orderId,
        paymentIntentId: failedPaymentIntentId,
        category: classified.category,
        stripeCode: (confirmError as any)?.code,
        declineCode: (confirmError as any)?.decline_code,
        message: confirmError?.message,
      });
      return;
    }

    // For instant card payments, do not keep the shopper waiting on the
    // WooCommerce/order-sync round trip. Stripe has already confirmed the
    // charge; the webhook is the source of truth, and this best-effort
    // background call gives the order an extra fast sync path.
    if (paymentIntent.status === "succeeded") {
      finalizeOrderInBackground({ orderId, paymentIntentId: paymentIntent.id, environment });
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
        <div
          role="alert"
          data-testid="checkout-error"
          data-error-category={error.category}
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-[12.5px] text-red-700"
        >
          <div className="flex gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-1">
              <div className="font-semibold">{error.headline}</div>
              <div className="text-red-700/90">{error.detail}</div>
              {!error.retryable && (
                <div className="mt-1 text-red-800">Please call the store at (813) 689-5522 with order #{orderId}.</div>
              )}
            </div>
          </div>
          {error.retryable && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                onRetry();
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw className="h-3 w-3" />
              Retry payment
            </button>
          )}
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || !elements || processing}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-[14px] font-bold text-background shadow-sm transition hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        {processing ? "Confirming…" : `Pay ${amountDisplay}`}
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
  const [retryCount, setRetryCount] = useState(0);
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
        <Elements key={retryCount} stripe={getStripe()} options={options}>
          <StripeCardForm
            clientSecret={clientSecret}
            amountDisplay={amountDisplay}
            returnUrl={returnUrl}
            orderId={orderId}
            environment={environment}
            onRetry={() => setRetryCount((n) => n + 1)}
          />
        </Elements>
      </div>
    </div>
  );
};

export default StripePaymentForm;