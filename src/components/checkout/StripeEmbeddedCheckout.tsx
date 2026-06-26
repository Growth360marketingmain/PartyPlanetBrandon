import { useMemo } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  orderId: number;
  customerEmail?: string;
  returnUrl: string;
}

export function StripeEmbeddedCheckoutPanel({ orderId, customerEmail, returnUrl }: Props) {
  const options = useMemo(() => ({
    fetchClientSecret: async (): Promise<string> => {
      const { data, error } = await supabase.functions.invoke("create-stripe-session", {
        body: { orderId, customerEmail, returnUrl, environment: getStripeEnvironment() },
      });
      if (error || !data?.clientSecret) {
        throw new Error(error?.message || data?.error || "Could not start payment");
      }
      return data.clientSecret as string;
    },
  }), [orderId, customerEmail, returnUrl]);

  return (
    <div id="checkout" className="rounded-[12px] bg-card p-2 ring-1 ring-header-border">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={options}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}

export default StripeEmbeddedCheckoutPanel;