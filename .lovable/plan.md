# WoodMart-style CSS + CollapsibleContent + simple ProductCard

You pasted three things you want added:

1. A global CSS file with WoodMart-style tokens and component classes (`pp-*`).
2. A `CollapsibleContent` React component with a fade-out and Read more / Show less toggle.
3. A simple `ProductCard` that uses the new `pp-product-card` classes (hover lift, image zoom, button-on-hover).

The project already has a more elaborate `ProductCardPremium` and a `ProductCategorySection` card used across the site. Replacing those would regress the polished PLP/category UI from earlier phases. So this plan **adds the new pieces alongside** the existing ones — they'll be available to use anywhere you opt in, without changing current pages by default.

## What gets created / changed

### 1. New stylesheet — `src/styles/partyplanet-woodmart.css`
- Paste the full CSS you provided as-is (root tokens, `.pp-header*`, `.pp-product-card`, `.pp-promo-banner`, `.pp-swatches`, `.pp-checkout-card`, `.pp-input`, `.pp-button`, etc.).
- Imported once globally in `src/main.tsx` so the `pp-*` classes are available everywhere:
  ```ts
  import "./styles/partyplanet-woodmart.css";
  ```
- Loaded after `index.css` so Tailwind's reset doesn't clobber it. No existing class names overlap (everything is namespaced `pp-`), so this is additive only.

### 2. New component — `src/components/CollapsibleContent.tsx`
Exactly the API you specified:
```tsx
<CollapsibleContent maxHeight={220}>
  ...long description...
</CollapsibleContent>
```
- `useState` for `open`.
- Wrapper `div` with `overflow-hidden`, animated `max-height` (uses inline style; `none` when open, `${maxHeight}px` when closed).
- White gradient fade overlay at the bottom when collapsed (`bg-gradient-to-b from-transparent to-white`, `pointer-events-none`).
- Toggle button below: "Read more" / "Show less", styled with `text-primary` + hover underline (matches your snippet).
- Small a11y additions: `aria-expanded` on the button and `aria-hidden` on the fade.

### 3. New component — `src/components/ProductCard.tsx`
A second, simpler product card built on the new CSS:
- Props: `{ name, image, priceRange, href? }` — exactly the `ProductCardProps` you provided.
- Markup uses `pp-product-card`, `pp-product-image-wrap`, `pp-product-image`, `pp-wishlist`, `pp-product-body`, `pp-product-title`, `pp-stars`, `pp-price`, `pp-product-action`.
- Hover behaviors come from the CSS file: card lift, image zoom-in, "Select options" button fades up on hover.

This **does not replace** `ProductCardPremium` (used by the PLP/grid) or the inline card inside `ProductCategorySection`. Those continue to drive the live homepage and category pages so the existing premium look is preserved. You can switch any specific section over to the new `ProductCard` later by importing it explicitly.

## Files

- create `src/styles/partyplanet-woodmart.css`
- create `src/components/CollapsibleContent.tsx`
- create `src/components/ProductCard.tsx`
- edit `src/main.tsx` — add the stylesheet import

## Out of scope (intentionally)

- Not swapping `ProductCardPremium` or `ProductCategorySection` cards over to `pp-*` classes. The two visual systems (premium Tailwind cards vs WoodMart `pp-*` cards) would clash on the same grid; mixing them should be a deliberate per-page choice.
- Not adding a demo/usage page for `CollapsibleContent` or `ProductCard`. They'll be importable from `@/components/CollapsibleContent` and `@/components/ProductCard` whenever you want to drop them in.

If you'd rather I **also** convert the homepage category sections (Latex Balloons / Costumes / Piñatas) to use the new `ProductCard`, say the word and I'll add that to the plan.
