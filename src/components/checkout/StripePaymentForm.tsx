import { useCallback, useMemo } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Loader2, CreditCard } from "lucide-react";
import { getStripe } from "@/lib/stripe";
import type { StripeEnv } from "@/lib/stripe";

interface Props {
  clientSecret: string;
  amountDisplay: string;
  returnUrl: string;
  orderId: number;
  environment: StripeEnv;
}

export const StripePaymentForm = ({ clientSecret, amountDisplay, returnUrl, orderId, environment }: Props) => {
  const fetchClientSecret = useCallback(async () => clientSecret, [clientSecret]);
  const options = useMemo(() => {
    return { fetchClientSecret };
  }, [fetchClientSecret]);

  if (!clientSecret) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-xl border border-border-subtle bg-background">
        <Loader2 className="h-5 w-5 animate-spin text-foreground/60" />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle bg-background">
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
        <EmbeddedCheckoutProvider key={clientSecret} stripe={getStripe()} options={options}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
        <p className="mt-3 text-center text-[11.5px] text-foreground/60">
          Order #{orderId} will return here after payment. If this screen does not change after a completed bank check,
          use the secure return link shown by the payment form.
        </p>
        {environment === "sandbox" && (
          <p className="mt-2 text-center text-[11.5px] text-foreground/70">
            Test mode: use 4242 4242 4242 4242, any future date, and any CVC.
          </p>
        )}
      </div>
    </div>
  );
};

export default StripePaymentForm;