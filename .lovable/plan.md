## Goal
On every mylar/foil PDP, require the shopper to explicitly choose **Non-inflated** or **Inflated** before they can add the item to cart. No silent default that auto-ships uninflated balloons.

## Behavior

- New PDP loads (mylar): neither option pre-selected.
- Add-to-cart (desktop CTA + mobile sticky CTA) is **disabled** until a choice is made. Button label reads **"Choose inflation option"**.
- The Inflation selector card gets a subtle attention treatment while no choice is made (sage ring + small "Required" tag) so users see what's blocking checkout.
- The "Ships or pickup / Local pickup only" helper line under the variant selector is hidden until a choice exists (no premature claim about shipping).
- Once chosen, everything behaves exactly as today (price recalcs, fulfillment forces pickup when Inflated, cart line shows the chosen tag).
- Non-mylar products are unaffected — no new gating.

## Memory update
Update the Mylar/Foil core memory rule from "Non-inflated default" to "Inflation choice required (no default) — Add-to-cart disabled until chosen".

## Technical notes

- `src/pages/Product.tsx`
  - `inflation` state becomes `InflationChoice | null` (default `null`).
  - Add `inflationChoiceMissing = isMylar && inflation === null` to the existing `ctaDisabled` chain (used by both the desktop and mobile sticky buttons).
  - CTA label priority: variations missing → bouquet incomplete → **inflation missing** → normal price label.
  - Skip the `useEffect` that forces pickup until a choice is made (only runs when `inflation === "inflated"` already, so just keep guard).
  - Hide the in-stock helper paragraph (lines 700–721 branch) when `inflation === null` for mylar.
- `src/components/shop/pdp/InflationSelector.tsx`
  - Accept `value: InflationChoice | null`. When `null`: show neither option as selected, render a small "Required" pill in the header, and apply a sage ring around the option grid.
  - Helper card below: when `null`, show neutral copy ("Pick how you'd like it — choice required to add to cart").
- Memory: rewrite `mem://categories/mylar-balloons.md` and the index Core line to reflect the required-choice rule.

No changes to fee tiers, fulfillment logic, cart store, or non-mylar PDPs.