## What's happening

The site's viewport meta tag is set correctly, but a few things combine on real phones to make it look/feel "zoomed in" and force pinch-to-fit:

1. **Form inputs trigger iOS auto-zoom.** When Safari on iPhone focuses any `<input>` / `<textarea>` / `<select>` with a computed font-size under 16px, it automatically zooms the page in — and doesn't zoom back out when you're done. Several of our inputs (search bar, quantity stepper, checkout fields, contact form) use 12–14px on mobile, so tapping any of them permanently zooms the page.
2. **A few pages overflow horizontally.** At 375px mobile width the product page body is 450px wide (~75px overflow), the balloon-menu hero is 383px, and About/Contact have off-canvas decorative blobs extending ~150px past the right edge. Even though `html/body` have `overflow-x: hidden`, the overflow can still cause Safari's shrink-to-fit and a "content is bigger than the screen" feel.
3. **No global text-size-adjust safeguard for non-WebKit** and no `overflow-x: clip` (stronger than `hidden`) at the root, so decorative absolutes still stretch the layout.

## Fix plan

1. **Stop iOS auto-zoom on form inputs (root cause of "zoomed in and stuck")**
   - In `src/index.css`, add a mobile-only rule so every `input`, `select`, and `textarea` has a minimum `font-size: 16px` at widths ≤ 640px. Visual sizing (padding/height) stays the same — only the text size floor changes, which is enough to stop Safari from zooming.
   - Keep `-webkit-text-size-adjust: 100%` and add the unprefixed `text-size-adjust: 100%` so Chrome/Firefox mobile behave the same.

2. **Harden the page against horizontal overflow globally**
   - In `src/index.css`, upgrade `html, body` from `overflow-x: hidden` to `overflow-x: clip` (stronger — decorative absolutes can no longer create a scrollable area) and add `max-width: 100vw` to `body` and `#root`.
   - Confirm the viewport meta in `index.html` is untouched (`width=device-width, initial-scale=1, viewport-fit=cover`) and that `src/components/SEO.tsx` isn't overriding it via Helmet.

3. **Clip the pages that actually overflow at 375px**
   - `src/pages/Product.tsx`: wrap the tabbed content / spec table area with `min-w-0 overflow-x-clip` so long titles or wide tables can't push the body past the viewport.
   - `src/pages/BalloonMenu.tsx`: add `overflow-hidden` to the hero section that contains the `-inset-6` decorative blur.
   - `src/pages/About.tsx` and `src/pages/Contact.tsx`: add `overflow-hidden` to the sections whose absolutely-positioned decorative gradient/blur blobs extend past the right edge.

4. **Verify with real phone widths**
   - Drive Playwright at 320px, 375px, 414px, and 440px CSS widths across Home, Shop, a category page, a product page, Cart, About, Contact, Balloon Menu, Checkout, and Search. Assert `document.body.scrollWidth === document.documentElement.clientWidth` on each and that tapping the header search input on iOS emulation doesn't change `visualViewport.scale`.

## Out of scope

- No layout / design changes. Text sizing, spacing, and content stay the same — only the invisible mobile safeguards change.
- Not disabling pinch-zoom (`user-scalable=no`), because that hurts accessibility.

### Technical notes

- The 16px input floor is applied only at `@media (max-width: 640px)` so desktop typography is unaffected.
- `overflow-x: clip` has ~96% mobile browser support (all iOS Safari 16+, all modern Chrome/Firefox). Older Safari falls back to the existing `overflow-x: hidden` if we keep both declarations, which we will.
- No component API changes; every edit is CSS or a wrapper class.
