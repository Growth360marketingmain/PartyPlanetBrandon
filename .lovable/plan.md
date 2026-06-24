# Finish the Balloon Bouquet Builder

The bouquet builder already exists with stepped UX (Topper → Latex → Weight → Bag → Treatment), per-bouquet rules in `bouquet_rules`, and an admin page. We'll finish it in 4 phases, starting on the storefront so you can feel the customer experience first.

## Phase 1 — Storefront builder polish (start here)

Goal: every balloon bouquet PDP feels finished, easy to complete on mobile, and the live price/preview reflects every pick.

- **Empty/loading states** — friendly skeletons instead of "Loading balloons…" text; clear "this bouquet isn't set up yet" fallback if the rule is missing.
- **Sticky progress + price bar** on mobile: "Step 3 of 6 · $XX.XX · Add to cart" pinned to bottom so the customer always sees progress and total.
- **Live bouquet preview** — small visual cluster of chosen items above the steps that updates as picks are made (we already have `BouquetPreview`; wire it into the stepped flow, not just visual builder).
- **Inline color filter chip row** in the latex step (not buried in the modal) so picking "pink + gold" feels natural.
- **Pick modal upgrades** — bigger thumbs, price chip, "tap to add" feedback, prevent body scroll, X close on swipe-down on mobile.
- **Two new add-on steps** (after Treatment, before review):
  - **Ribbon color** — single pick from a small swatch grid (sourced from a `ribbons` category in Woo or hand-curated list per bouquet). Free unless rule sets a price.
  - **Greeting card** — optional. Pick card design + 200-char message textarea. Price from rule.
- **Review step** — clean summary card with thumbnails, prices, edit-link per step, then Add to Cart.
- **Fulfillment surface** — show "Always inflated · Pickup or local delivery available at checkout" callout near price so the inflation/fulfillment story is obvious.
- **Cart line item** — items list shows the topper thumbnail + "5 latex (3 pink, 2 gold) · Hi-Float · Ribbon: Gold · Card: Birthday" instead of opaque metadata.

## Phase 2 — Per-bouquet admin upgrades

Goal: setting up a new bouquet takes 2 minutes and pulls from the live Woo catalog.

- **One-screen editor** — pick a bouquet on the left, edit everything (counts, curated woo_ids, treatment pricing, ribbon/card config, description) on the right with autosave.
- **Searchable Woo picker** with thumbnails + filter by category/balloon_type, replacing today's long lists.
- **"Copy from another bouquet"** button — clones a working rule as the starting point.
- **Validation banner** — flags missing pieces ("no toppers curated", "latex count 5 but pool has 2") before the bouquet goes live.
- **Enable/disable + preview link** so you can ship a bouquet only when it's ready.
- **Ribbon + Card config blocks** added to the rule (which products/colors are offered for this specific bouquet, price overrides).

## Phase 3 — Real Woo data sourcing

Goal: stop hand-curating where you don't have to. Curated lists still win when set.

- **Auto-pool fallbacks** by Woo category and tag (already partly there) — surface the resolved pool inside the admin so you can see what the customer sees without curation.
- **Ribbons + cards** sourced from dedicated Woo categories (`ribbons`, `greeting-cards`) with an admin override per bouquet.
- **Daily resync hook** so newly added Woo balloons show up in builder pools automatically.

## Phase 4 — Checkout + delivery hookup

Goal: the bouquet checkout flow respects "always inflated · pickup or delivery."

- Force fulfillment picker to pickup/delivery only (no shipping) for bouquet line items.
- Pass the full customization (topper, latex breakdown by style, weight, ribbon, card text) to Woo as line-item meta so your team can fulfill from the order screen.
- Add-on prices (treatment, ribbon, card) flow into the Woo line total correctly.

## Technical notes (for me)

- **No DB migration needed for Phase 1.** Ribbon/card surfaces in Phase 1 will read from rule fields we already have or temporary client constants; Phase 2 will add the columns (`ribbon_woo_ids`, `ribbon_unit_price`, `card_woo_ids`, `card_max_message_length`, `card_unit_price`) and update `SteppedSelection` + cart meta.
- Storefront work is contained to: `src/components/shop/pdp/SteppedBouquetBuilder.tsx`, `SlotPickerModal.tsx`, `BouquetPreview.tsx`, `src/pages/Product.tsx`, and `src/components/cart/CartDrawer.tsx` for line-item display.
- Admin work (Phase 2) is contained to `src/pages/admin/Bouquets.tsx` with a likely split into smaller subcomponents.
- No changes to delivery edge functions — Phase 4 is just wiring existing pieces.

## What I need from you to start

Just approve the plan. I'll start on Phase 1 immediately and ship it in iterations you can review as I go. If you want a different starting phase, say which one.
