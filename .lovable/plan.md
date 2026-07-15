## Plan: reset checkout so customers pay on the Lovable frontend

We should not switch customers to the WooCommerce backend checkout. WooCommerce can remain the inventory/order system, while the frontend creates the Woo order in the background and collects payment on `partyplanetbrandon.com`.

### What I will reset

1. **Remove the current fragile payment loop**
   - Stop relying on the current nested/custom Stripe flow that creates a pending order first, then exposes a separate card form that can loop or fail unclearly.
   - Keep customers on `/checkout` and never forward them to `backend.partyplanetbrandon.com` for payment.

2. **Use Stripe’s hosted on-page Embedded Checkout instead of the custom card form**
   - This still appears directly on your Lovable frontend.
   - It is more reliable than our custom `PaymentElement` handling because Stripe owns the full payment UI, validation, bank verification, wallet support, and retry behavior inside the page.
   - The customer stays on `partyplanetbrandon.com`; no backend Woo checkout redirect.

3. **Make one clean checkout session function**
   - Create or replace the payment setup function so it:
     - validates the cart,
     - creates the pending WooCommerce order for inventory/order tracking,
     - creates a Stripe Embedded Checkout session for the exact Woo order total,
     - returns a `clientSecret` to the frontend.
   - Store `woo_order_id`, order number, fulfillment method, and customer/order metadata on the Stripe session/payment so webhooks and order finalization can reliably match payment to Woo.

4. **Keep WooCommerce as the backend inventory/order source**
   - Woo still handles product IDs, variations, stock checks, coupons, tax/order totals, and final order status.
   - The customer never sees Woo’s checkout domain.

5. **Finalize orders through the existing backend worker/webhook safety net**
   - When payment succeeds, the customer lands on the Lovable order confirmation page.
   - The existing finalization worker/webhook updates the Woo order to paid/processing.
   - If Woo is slow, the customer still gets a clear confirmation while backend retries finish the Woo update.

6. **Improve customer-facing error handling**
   - Replace generic payment errors with clear messages:
     - payment setup failed,
     - card declined,
     - payment incomplete,
     - Woo order could not be created,
     - payment completed but order sync is pending.
   - Add a visible order number/reference whenever one exists so the store can help the customer quickly.

7. **Verify the actual flow before calling it done**
   - Run a browser test through cart → checkout → embedded payment render.
   - Confirm there is no navigation to `backend.partyplanetbrandon.com`.
   - Confirm the payment UI loads on the Lovable frontend and the return URL points to `/order-confirmation`.

### Technical notes

- Replace custom `StripePaymentForm` usage with Stripe Embedded Checkout: `EmbeddedCheckoutProvider` + `EmbeddedCheckout`.
- Keep using the managed Stripe gateway utility in backend functions; do not add direct Stripe secret keys.
- Update `create-pending-order` or introduce a cleaner replacement function if needed, but keep the Woo order creation and Stripe checkout session setup in one server-side call.
- Ensure payment-related function config keeps `verify_jwt = false` so checkout works for guest customers and CORS preflight does not block payment.
- Leave product browsing and inventory sync untouched.