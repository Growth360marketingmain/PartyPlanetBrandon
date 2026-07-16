
## 1. Helium clarity for latex bag products

**Banner** — a slim sage/amber strip that appears on:
- The latex category/shop pages (any route with category = `latex`)
- Every latex-bag PDP

Copy:
> **Bags ship flat — helium not included.** Need them inflated for pickup? **Shop Balloon Bouquets →**

Clicking the link navigates to `/shop/bouquets`. Dismissible per-session so it doesn't nag repeat visitors.

**Description note** — appended automatically (not stored in Woo) to the rendered description of every latex-bag / bulk professional-grade latex product on the PDP:

> Helium not included. Latex balloons ship flat in the bag. For inflated balloons ready for pickup, shop our Balloon Bouquets.

Detection reuses the existing `getProductProfile` / balloon-kind helpers already used in `ProductTabs.tsx` so we don't hand-list SKUs.

## 2. Hide the "Party City" Google review

The middle review is pulled live from your Google Business Profile via the `google-reviews` edge function — we can't edit the actual Google review from the site. What we'll do:

- Add a text-based blocklist filter in `supabase/functions/google-reviews/index.ts` and the `useGoogleReviews` hook that drops any review whose text matches `party city` (case-insensitive).
- The next review in the queue slides up into the middle slot automatically.
- Clear the client cache key (`pp-google-reviews-v2`) by bumping it to `v3` so users see the fix immediately.

Recommended follow-up (outside this plan): reply to the review on Google and politely ask them to correct the store name.

## 3. "Weights sold separately" note on helium latex products

Append the following line to the rendered PDP description of every helium-inflated latex product (single balloon, half-dozen, dozen deals, and any other pre-inflated latex SKU):

> Balloon weights are sold separately.

Detection: latex product + inflated/helium-filled indicator (same profile helpers used elsewhere for the "inflated = pickup only" logic). No Woo edits needed — appended at render time so future Woo syncs won't overwrite it.

---

### Technical notes

- **New component**: `src/components/shop/HeliumNotIncludedBanner.tsx` — dismissible strip using existing sage tokens, `sessionStorage` for dismissal. Mounted in `Shop.tsx` (when the active category is latex) and in `Product.tsx` (when the product is a latex bag).
- **PDP description append**: extend `ProductTabs.tsx` description block with two conditional lines derived from `getProductProfile(product)` — no new data model.
- **Review filter**: single `BLOCKED_PATTERNS = [/party city/i]` array applied in both the edge function response builder and the client hook (defense in depth against stale caches). Bump `CACHE_KEY` in `useGoogleReviews.ts`.
- **No backend schema, cart, checkout, pricing, or Woo sync changes.** Purely presentational.
