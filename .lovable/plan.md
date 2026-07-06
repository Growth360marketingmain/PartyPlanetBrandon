## Goal
Connect the WooCommerce App connector so edge functions (`woo-products`, `woo-sync`, `woo-checkout-url`, etc.) can call your live store through the Lovable gateway using `LOVABLE_API_KEY` + `WOOCOMMERCE_API_KEY`.

## Steps
1. Trigger the connector dialog via `standard_connectors--connect` with `connector_id: woocommerce`. You'll be prompted to either pick an existing WooCommerce connection or create a new one.
2. If creating new, you'll enter:
   - Store URL (e.g. `https://backend.partyplanetbrandon.com` or your live store URL)
   - Consumer Key (`ck_...`)
   - Consumer Secret (`cs_...`)
   You can generate these in WordPress under **WooCommerce → Settings → Advanced → REST API → Add key** (Read/Write permissions).
3. After linking, the `WOOCOMMERCE_API_KEY` env var becomes available to edge functions automatically — no code changes required; `supabase/functions/_shared/woo.ts` already reads it.
4. Verify by hitting `/admin/debug` sync controls or invoking `woo-products` to confirm live data flows through the gateway.

## Notes
- No file edits are needed for the connection itself.
- If you want to switch which WordPress site the gateway points at later, disconnect and reconnect with new credentials.
