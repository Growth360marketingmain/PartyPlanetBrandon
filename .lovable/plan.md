## XStore-style WooCommerce single product template

Rebuild `/product/:slug` to closely match the attached XStore product-page reference. Frontend-only — keeps using the existing Woo data layer (`useProduct`, `useRelatedProducts`, `useCart`, `buildWooCheckoutUrl`) so it maps 1:1 to real WooCommerce REST data when the live API is wired in. No backend work.

### Layout

```text
┌───────────────────────────────────────────────────────────────────────┐
│ [Header — already exists]                                             │
│ Breadcrumbs:  Home › Shop › {category} › {product.name}              │
├───────────────────────────────────────────────────────────────────────┤
│  LEFT (5/12)         CENTER (4/12)              RIGHT (3/12)         │
│  ┌──────────────┐   ┌────────────────────┐   ┌────────────────────┐ │
│  │  Big white   │   │ Title              │   │  Trust list        │ │
│  │  product     │   │ ★★★★★ (1 review)   │   │  • Free delivery   │ │
│  │  image card  │   │ SKU | Brand | Ret. │   │  • Secure payments │ │
│  │  ♡           │   │ $15.49             │   │  • Satisfaction    │ │
│  │              │   │ ✓ bullets          │   │  • Top-notch       │ │
│  │  thumbs ▢▢▢  │   │ 🔥 12 sold / 3 hr  │   │ ┌──────────────┐   │ │
│  └──────────────┘   │ 👁 34 viewing       │   │ │ Promo card   │   │ │
│                     │ ── SAFE CHECKOUT ── │   │ └──────────────┘   │ │
│                     │ [visa][mc][pp]…    │   │  Recent products   │ │
│                     │                    │   │  ▢ name $          │ │
│                     │ Qty [-1+] [Add]    │   │  ▢ name $          │ │
│                     └────────────────────┘   └────────────────────┘ │
├───────────────────────────────────────────────────────────────────────┤
│  Tabs:  Description | Reviews (n)                                    │
│  ┌─ Specification ──────────────┐  ┌─ Spec table ──────────────────┐ │
│  │  Long description prose       │  │ Item Number      46860        │ │
│  │  Key Benefits                 │  │ Weight           15 lb        │ │
│  │  • bullet                     │  │ Brand            …            │ │
│  │  • bullet                     │  │ Stock            In stock     │ │
│  └───────────────────────────────┘  └───────────────────────────────┘ │
├───────────────────────────────────────────────────────────────────────┤
│  Recently viewed items (or Related)   See All →                      │
│  [card][card][card][card][card]   each w/ image, badge, title,       │
│                                   rating, price, sold/avail bar      │
├───────────────────────────────────────────────────────────────────────┤
│ [Footer — already exists]                                             │
└───────────────────────────────────────────────────────────────────────┘
```

### Sections to build

1. **Breadcrumbs row** (already have component) — kept above the product area.

2. **3-column main area** — `lg:grid-cols-12` with `5 / 4 / 3` split. Falls back to single column on mobile, 2-col on `md`.

3. **LEFT — Gallery card**
   - White card, `rounded-2xl`, light gray ring, generous padding
   - Wishlist heart button absolute top-right inside card
   - Reuses existing `Gallery` component (main image + thumbnail strip)

4. **CENTER — Product info**
   - Title (bold, 24–32px)
   - Star rating + `(N customer reviews)` link to reviews tab
   - Meta row: `SKU: …  |  Brand: …  |  Return: 30 days` (light dividers)
   - Price (big sage green, sale crossed-out + save badge if `salePrice`)
   - **Highlights bullets** — sage check icons; sourced from `product.shortDescription` (split on newline, with sensible defaults if single line)
   - **Urgency strip** — flame icon "X items sold in last 3 hours" + eye icon "X people viewing now" (deterministic per-product so it's stable, not random per render)
   - **Guaranteed Safe Checkout** divider + payment-icon row (Visa, Mastercard, PayPal, Amex, Bitcoin) — inline SVGs, no new deps
   - Quantity stepper + sage **Add to Cart** button (full width). Buy-now button below.

5. **RIGHT — Sidebar**
   - **Trust list** card (vertical): Free Delivery Across the US · Secure Payments · 100% Satisfaction Guarantee · Top-Notch Support — each with a small sage icon
   - **Promo card** — sage-soft background, "Buy 1 Get 1 Free / Unbeatable Quality" + Shop Now link (links to `/shop`)
   - **Recent products** widget — pulls 3 products from `useProducts()` (excluding the current one), small horizontal rows: thumb · name · stars · price

6. **Tabs section** — `Tabs` from shadcn
   - **Description** tab: two-column — left = prose (`product.description` + Key Benefits bullets) · right = spec table (Item Number, Weight, Brand, Category, Stock, SKU)
   - **Reviews** tab: existing `ReviewsSection`

7. **Recently viewed / Related rail** — horizontal grid, 5 cards on desktop. New compact `RecentlyViewedCard` showing image, sale badge, title, mini-rating, price, and a thin **stock progress bar** (`Available: X · Sold: Y`) — uses deterministic numbers from product id so it doesn't reshuffle.
   - Data: `useRelatedProducts(product, 5)`; falls back to top products if related is short.

8. **Mobile sticky add-to-cart bar** — keep existing.

### New / changed files

- **edit** `src/pages/Product.tsx` — full rebuild around the 3-column structure and new sub-components
- **new** `src/components/shop/pdp/MetaRow.tsx` — SKU · Brand · Return strip
- **new** `src/components/shop/pdp/Highlights.tsx` — sage check bullets from short description
- **new** `src/components/shop/pdp/UrgencyStrip.tsx` — sold/viewing lines (deterministic numbers from product id)
- **new** `src/components/shop/pdp/PaymentBadges.tsx` — inline SVG payment icons + "Guaranteed Safe Checkout" divider
- **new** `src/components/shop/pdp/SidebarTrustList.tsx` — vertical green trust bullets
- **new** `src/components/shop/pdp/SidebarPromoCard.tsx` — "Buy 1 Get 1 Free" sage promo card
- **new** `src/components/shop/pdp/RecentProductsWidget.tsx` — small stacked product list for sidebar
- **new** `src/components/shop/pdp/SpecTable.tsx` — two-column spec key/values
- **new** `src/components/shop/pdp/RecentlyViewedCard.tsx` — compact card with stock/sold progress
- **new** `src/components/shop/pdp/ProductTabs.tsx` — Description / Reviews tab shell

### Technical notes

- All product fields come from existing `Product` type. Fields the screenshot shows that aren't on `Product` yet (SKU, brand, item number, weight, etc.) are derived deterministically from `product.id` so the template is stable and ready for real Woo fields — when the REST integration lands, only `placeholder.ts` / the type needs to extend with `sku`, `brand`, `attributes`, etc.
- Colors: sage green (`--sage`) drives accents to match the XStore green; white cards on `--background` cream; light gray rings via `--header-border`.
- Responsiveness: 1-col `< md`, 2-col `md` (sidebar drops below center), 3-col `lg+`.
- No new dependencies. Payment-method marks are inline SVGs.
- `Header`, `Footer`, breadcrumbs, gallery, reviews, sticky mobile bar are all reused as-is.