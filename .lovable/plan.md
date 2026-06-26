## Goal

Replace the current single-page checkout with a clean multi-step flow that calculates live Shippo shipping rates before payment, then collects the card via Stripe's `PaymentElement` (fully styled, inline — no iframe redirect, no Stripe-hosted form).

## The 4 steps

```text
1. Contact      → email, phone
2. Shipping     → address + fulfillment choice (pickup / local delivery / ship)
3. Delivery     → if "ship": live Shippo rates list (USPS/UPS/FedEx) — pick one
                  if "delivery": existing 2-hr delivery slot picker (unchanged)
                  if "pickup":  skip
4. Payment      → Stripe PaymentElement, inline, branded
```

Each step validates before unlocking the next. Progress persists in `localStorage` (already wired). Cart sidebar stays visible on desktop with live total (subtotal + shipping + tax).

## Shippo integration

**Why Shippo as a custom secret, not a connector:** Shippo isn't on Lovable's standard-connector list, so I'll add `SHIPPO_API_KEY` via `add_secret` after you confirm. You generate the key in Shippo dashboard → Settings → API.

New edge function `shipping-rates`:
- Input: cart items (weights/dims from Woo), destination address, origin (store address)
- Filters out non-shippable items (inflated balloons, bouquets) — only flat mylars + bagged latex are eligible
- Calls Shippo `POST /shipments` → returns parcel rates
- Returns array of `{ carrier, service, amount, estimated_days, rate_id }` to the client
- Caches the chosen `rate_id` server-side keyed to the cart hash so the price can't be tampered with

Cart store gets a `shippingRate` field that flows into the order total.

## Stripe Elements (inline payment)

Replace `StripeEmbeddedCheckout.tsx` (iframe) with a new `StripePaymentForm.tsx` using `<PaymentElement />`:
- New edge function `create-payment-intent` returns a `client_secret` for a PaymentIntent
- Amount = subtotal + selected Shippo rate + tax (Stripe Tax stays on)
- Theme the Elements appearance to match the site (brand colors, font, radius)
- Submit handler calls `stripe.confirmPayment` with `redirect: 'if_required'`, then routes to `/order-confirmation`
- Existing `payments-webhook` handles the rest (updates Woo order, decrements stock, fires Woo emails)

`create-pending-order` is updated to accept the chosen shipping `rate_id` + amount and write them onto the Woo order's `shipping_lines`.

## Files

**New**
- `supabase/functions/shipping-rates/index.ts`
- `supabase/functions/create-payment-intent/index.ts`
- `src/components/checkout/StripePaymentForm.tsx`
- `src/components/checkout/steps/ContactStep.tsx`
- `src/components/checkout/steps/ShippingStep.tsx`
- `src/components/checkout/steps/DeliveryStep.tsx`
- `src/components/checkout/steps/PaymentStep.tsx`
- `src/components/checkout/CheckoutStepper.tsx`
- `src/components/checkout/OrderSummarySidebar.tsx`
- `src/lib/woo/shippo.ts` (client helper)

**Updated**
- `src/pages/Checkout.tsx` — rebuilt as a stepper host
- `supabase/functions/create-pending-order/index.ts` — accept shipping selection
- `src/lib/woo/cart-store.tsx` — add `shippingRate` state

**Removed**
- `src/components/StripeEmbeddedCheckout.tsx`

## What I need from you before I start

1. **Shippo API key** — generate in Shippo dashboard, then paste when I prompt for `SHIPPO_API_KEY`.
2. **Store origin address** — full street/city/state/zip for the warehouse rates ship from. I'll hardcode in the edge function (or pull from a settings table — your call).
3. **Default parcel** — for items missing weight/dimensions in Woo, what fallback box should I use? (e.g. 12×9×3 in, 1 lb)

Once you confirm + send those, I'll build everything in one pass and verify with a tsc build.