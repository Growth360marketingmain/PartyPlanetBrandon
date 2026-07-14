## Goal
Make the payment button never sit on “Processing payment…” for 30+ seconds. If Stripe/bank confirmation is fast, redirect immediately. If it is slow or stuck, stop the spinner by 10 seconds and show a clear retry/help message.

## What I found
- The current button can wait up to **45 seconds** during `stripe.confirmPayment`, which matches the screenshot behavior.
- WooCommerce order finalization has already been moved into a background queue, so the visible spinner is now most likely the Stripe/bank confirmation step itself, not Woo order sync.
- The backend health looks good: low memory, low connection usage, no obvious Cloud compute bottleneck.

## Plan
1. **Lower the payment-confirm timeout from 45s to 10s**
   - After 10 seconds, the UI will stop spinning and show a safe message instead of trapping the customer.
   - This does not cancel a payment that the bank/Stripe may still be resolving; it prevents the customer experience from hanging.

2. **Improve stuck-payment recovery**
   - If a timeout happens and a payment intent can be identified from the client secret, trigger the existing background finalization path so the backend can still reconcile the order if Stripe later confirms it.
   - Keep the “do not retry if you may have been charged” warning for timeout cases.

3. **Make the button state feel faster and clearer**
   - Change the button copy to a short “Confirming…” state and ensure it always returns control within 10 seconds on client/network hangs.
   - Keep retry available only when safe.

4. **Check deployment hooks for the background worker**
   - Verify the payment finalization worker is registered/deployed so successful payments can be marked paid after redirect.
   - If needed, include the worker function in backend config so it can be invoked reliably.

5. **Validate the flow**
   - Run focused checks on the checkout payment component behavior.
   - Test the relevant edge functions/logs after changes and confirm no function is waiting on Woo before redirect.

## Expected result
Customers should either be redirected after successful card confirmation or see a clear retry/help message within **10 seconds**, instead of losing confidence on an endless spinner.