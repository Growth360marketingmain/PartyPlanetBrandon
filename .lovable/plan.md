## Premium PDP Redesign

The current product page reads as childish because of cartoon balloon emoji on pastel candy backgrounds, an aggressive red discount price, an AliExpress-style urgency strip, a chunky multi-color "Safe Checkout" panel, a cramped middle column, and inconsistent spacing & typography. This plan rebuilds the PDP into a calm, editorial, premium WooCommerce template that will work for every product.

### What changes (visible)

1. Real product photography
   - Replace the SVG-emoji-on-pastel placeholders with curated Unsplash product photos per category (balloons, costumes, piñatas, decorations, tableware, gifts).
   - Backgrounds become a single warm off-white. No more candy-blue / candy-pink tiles.
   - Result: the gallery and every thumbnail across the site instantly look like a real store.

2. Layout & rhythm
   - New 3-column proportions on desktop: gallery 6 / info 4 / sidebar 2 (currently 5/4/3 — sidebar is too wide and fights for attention).
   - Outer max width tightened to 1320px and a generous 64px gap between gallery and info column.
   - Consistent vertical rhythm token: every block in the info column separated by exactly 20px, with 32px before the CTA and 40px before variants. No more arbitrary 12/14/16/24 jumps.
   - Breadcrumbs get more breathing room (28px above, 36px below) and a subtle hairline divider above the main grid.

3. Info column (premium hierarchy)
   - Eyebrow line: small uppercase category link in muted foreground (e.g. "Balloons").
   - Title: Fraunces serif, 32–34px, semibold, tight tracking. One consistent display font for all product titles site-wide.
   - Rating row: small filled stars + plain "(142 reviews)" link, no underline by default.
   - Price: same Fraunces serif at 28px, in foreground color (not red). Compare-at price as muted strikethrough next to it. Replace the green "SAVE 24%" pill with a small, quiet "−24%" inline tag in muted foreground — premium stores never shout the discount.
   - Short description: 2–3 lines of Inter 14px in muted foreground, replacing the bullet list.
   - Optional highlights collapse into a small "Why you'll love it" expandable row (off by default) so the page breathes.

4. Remove the cheap social-proof strip
   - Delete the "27 items sold in last 3 hours / 50 people are viewing" UrgencyStrip from the main info column.
   - Replace with a single subtle line under the CTA: "In stock · Ships from Tampa today if ordered before 2pm" — the premium version of urgency.

5. Quiet payment & trust treatment
   - Remove the bordered "GUARANTEED SAFE CHECKOUT" card with chunky colored Visa/MC/AMEX/Bitcoin tiles.
   - Replace with a single thin row of monochrome SVG payment marks (Visa, Mastercard, Amex, Apple Pay, PayPal) at ~16px height, foreground/40 opacity, no card, no label. Sits 12px below the CTA.

6. CTAs (single primary)
   - Primary: "Add to cart" — solid sage, sentence case (not uppercase), 48px height, subtle shadow.
   - Secondary: "Buy it now" — outline / ghost style with foreground border, sentence case.
   - Quantity stepper sits to the left of the primary at the same height.

7. Sidebar (right rail) — calmer
   - Drop the sage-soft "Unbeatable Quality" promo card with the cartoon bottle SVG. Replace with a simple typographic block: small eyebrow ("Member Perk"), Fraunces line ("Free shipping on orders over $75"), thin sage underline link ("Learn more →"). No illustration.
   - Trust list: thin 1.5px-stroke line icons, no filled circles, no sage tint pills. Just icon + label, 14px, muted foreground.
   - "Recent Products": rename to "You might also like", thumbnails on warm off-white (no border), product name in Fraunces 14px, price in Inter. Limit to 3.

8. Tabs section
   - Remove the heavy white card with border around the tabs. Use a flush layout with a thin top hairline divider, sage underline on active tab, Fraunces tab labels in 16px.
   - More vertical room (72px above, 56px below).

9. Recently viewed
   - Section header: "You may also like" in Fraunces 28px, no "See All →" arrow link competing.
   - Cards on the warm off-white page background (no sage tint container, no colored cards). Use the same premium ProductCard treatment as the rest of the site.

10. Tone & color discipline
    - Remove the bright `text-badge-red` from price.
    - Reserve sage strictly for: primary CTA, active tab underline, hover/active accents. Not for icons, pills, or backgrounds in the info column.
    - Borders move from `header-border` to a new lighter `border-subtle` token (1px, ~6% black) used consistently everywhere on the PDP.

### Files to add / modify

Add
- `src/lib/woo/photos.ts` — curated Unsplash photo URLs per category (3 images each) so products look real immediately.

Modify
- `src/lib/woo/placeholder.ts` — pull image URLs from `photos.ts` instead of generating emoji SVGs. Keep all other product data unchanged.
- `src/pages/Product.tsx` — new 6/4/2 grid, new spacing rhythm, eyebrow + Fraunces title, removed UrgencyStrip + PaymentBadges card, new "ships today" line, new CTA hierarchy, restructured sidebar.
- `src/components/shop/pdp/Gallery.tsx` — warm off-white background, no inner padding, hairline border only, removed wishlist heart from gallery (moves to icon row beside the title).
- `src/components/shop/pdp/Highlights.tsx` — replace filled sage circle checkmarks with thin sage check icons; tighter type.
- `src/components/shop/pdp/PaymentBadges.tsx` — rewrite as a single inline row of monochrome SVG marks (no card wrapper, no label, no Bitcoin).
- `src/components/shop/pdp/SidebarTrustList.tsx` — line icons, no pill backgrounds.
- `src/components/shop/pdp/SidebarPromoCard.tsx` — typographic block, no illustration.
- `src/components/shop/pdp/RecentProductsWidget.tsx` — Fraunces titles, no borders on thumbs.
- `src/components/shop/pdp/ProductTabs.tsx` — flush layout, hairline divider, Fraunces tab labels.
- `src/components/shop/pdp/RecentlyViewedCard.tsx` — match the standard premium ProductCard styling.
- `src/index.css` & `tailwind.config.ts` — add `border-subtle` token, define a `--bg-warm` off-white surface for image backgrounds.

Remove from the PDP
- `UrgencyStrip` component usage (the file stays but is no longer rendered).
- The bordered "Description / Reviews" wrapper card.
- The sage-tinted "Recently viewed items" container.

### Non-goals

- Header, footer, homepage, category, and cart pages are untouched in this pass.
- Variant selector, quantity stepper, and review content remain functionally the same.
- WooCommerce data layer / hooks are not modified.

### Result

A single, consistent, premium product template that flows top-to-bottom: breadcrumb → real photo + restrained info column → quiet trust rail → flush tabs → editorial "you may also like" — with one display serif, one sans, one accent color used sparingly, and a strict spacing scale.
