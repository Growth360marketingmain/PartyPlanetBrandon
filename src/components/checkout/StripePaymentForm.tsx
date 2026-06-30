import { useMemo } from "react";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { Loader2, CreditCard } from "lucide-react";
import { getStripe } from "@/lib/stripe";

interface Props {
  clientSecret: string;
  amountDisplay: string;
}

export const StripePaymentForm = ({ clientSecret, amountDisplay }: Props) => {
  const options = useMemo(() => {
    return { fetchClientSecret: async () => clientSecret };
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
        <EmbeddedCheckoutProvider stripe={getStripe()} options={options}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
};

export default StripePaymentForm;