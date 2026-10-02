# Fix: helium inflation fee not being charged on mylar orders

## What actually happened
The inflation choice did show and work. Both recent Spider-Man orders (#102174 and #102175, "29in Spiderman Shape Balloon") were placed as **Inflated (Jumbo) — local pickup only**. The site did not show every balloon as inflated.

The real problem: the customer was charged **$8.99 + tax ($9.66)**, not $13.99 + tax. The **$5.00 Jumbo inflation fee was left off**. Every inflated mylar order is losing its helium fee.

## Why
- Checkout sends the order to the store using each product's catalog price. The store recalculates the total, and that total has no inflation fee.
- An earlier security fix stops the shopper's browser from raising the charge, except to cover missing sales tax. That check also blocks the inflation fee. So the order and the card charge both come out at the base price.

## Fix
1. **Work out the inflation fee on the server.** At checkout, for every mylar line marked "Inflated", look up the product's real categories and name in our database. Work out its tier (Standard $1.50, Super $3.50, Jumbo $5.00, Jumbo Plus $7.00, Air Walker/AirLoonz $5.00, Number $3.50, Cube/Diamond/Orb $3.00) using the same rules the product page uses. Never trust a price sent by the browser.
2. **Add it to the order as a clear fee line**, e.g. "Helium inflation — 29in Spiderman Shape Balloon (Jumbo) x1 — $5.00". It is taxed like the balloon. Staff can see it in WooCommerce, and the card is charged the same amount.
3. **Check the total matches what the shopper saw.** If the server's fee differs from the cart's fee, the server's amount wins and the difference is logged.
4. **Every mylar balloon has to get a choice before it goes in the cart.** The product page already blocks Add to Cart until the shopper picks "Flat (uninflated)" or "Inflated". I'll close the gaps around it:
   - Quick "Add to cart" buttons on product cards, Halloween quick-shop, recommended items and cart add-ons won't add a mylar balloon directly. They'll open its product page so the shopper picks first.
   - I'll check every mylar/foil product in the catalog so each one is recognized as mylar and shows the choice. Any that are missed get fixed.
   - Checkout refuses any mylar line with no choice, as a backup.
5. **Test:** place a test inflated Jumbo order and a non-inflated order. Confirm the totals, the store order and the card charge all match. Also confirm a mylar balloon can't be added from a product card without choosing.

## Existing affected orders
#102174 and #102175 (and any earlier inflated orders) were each $5.00 short. I'll list every past inflated order and how much was missed so you can decide whether to collect it at pickup. I won't change charges that are already made.

## Technical details
- `supabase/functions/create-pending-order/index.ts`: after reading `body.items`, query `products` for the woo_ids that carry an `inflation` customization with value matching /inflated/ and not /non-?inflated/. Compute the tier with a shared helper ported to `supabase/functions/_shared/mylarTierRules.ts` (mirror of `inflationTierForSize` in `src/lib/woo/mylar.ts`). Add `fee_lines` (taxable) to `orderPayload` before the POST, so Woo's total includes the fees and the existing adjustment guard stays intact.
- Read-only audit query over `orders.meta->'line_items'` for Inflation meta, to list underbilled orders.
