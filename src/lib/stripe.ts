import { loadStripe } from "@stripe/stripe-js/pure";
import type { Stripe } from "@stripe/stripe-js";

export type StripeEnv = "sandbox" | "live";

// Owner policy: real payments only, everywhere (preview included). Publishable key is safe to ship.
const LIVE_TOKEN = "pk_live_51TqGxrEFcjIq9F5yfaJKRC5luQjxy7SVNXPIHnX823xLJpkJ9uwe6NJEvGEuX1ED0DuIY5v4A36KW17Co5PoAWyD0070pCZ5Hl";
const envToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;
const clientToken = envToken?.startsWith("pk_live_") ? envToken : LIVE_TOKEN;

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) stripePromise = loadStripe(clientToken);
  return stripePromise;
}

export function getStripeEnvironment(): StripeEnv {
  return "live";
}

export function isPaymentsConfigured(): boolean {
  return true;
}
