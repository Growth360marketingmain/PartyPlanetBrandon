## Goal

Build the four core e-commerce pages (Shop, Product, Cart Drawer, Search) using the existing homepage's visual language exactly — same Header, Footer, cream background, sage accents, rounded white cards with the signature shadow, and the same section rhythm. Wire the data layer for **WooCommerce REST API / Store API** (per this request) with realistic placeholder data for now, and external Woo checkout handoff.

> Note: A previous turn chose WPGraphQL + WooGraphQL, but only `src/lib/woo/config.ts` actually exists. This request explicitly asks for REST + external checkout, so the data layer will be (re)scaffolded for REST. The leftover GraphQL config will be replaced.

## Pages & routes

```text
/                 Home (unchanged)
/shop             Collection / PLP            (also /collections/:slug)
/product/:slug    Product detail (PDP)
/search           Search results
404               existing
```

Cart is a **slide-out drawer** triggered from the Header cart button — not a route.

## Data layer (`src/lib/woo/`)

REST-first, swappable later. All hooks return placeholder data when no endpoint is configured so the UI is fully browsable today.

```text
src/lib/woo/
  config.ts          REST base URL + consumer key/secret env vars + isWooConfigured()
  types.ts           Product, Variation, Category, CartItem, Cart
  rest-client.ts     fetch wrapper, basic auth header, error normalization
  endpoints.ts       wc/v3 (products, categories) + wc/store/v1 (cart) URL builders
  placeholder.ts     ~24 realistic products across 6 categories (balloons, costumes, piñatas, decor, tableware, gifts), with images from /placeholder.svg + emoji, sale prices, ratings
  hooks.ts           useProducts({category,search,sort,minPrice,maxPrice,page})
                     useProduct(slug), useCategories(), useRelatedProducts(id)
                     useSearch(query)
  cart-store.ts      Zustand-style store (using existing React state + context) for the local cart: items, add, update qty, remove, subtotal, freeShippingProgress
  checkout.ts        buildWooCheckoutUrl(cartItems) — produces external Woo /checkout?add-to-cart=… handoff URL
  index.ts           barrel
```

Env vars (documented, not required to render):
`VITE_WOO_REST_URL`, `VITE_WOO_CONSUMER_KEY`, `VITE_WOO_CONSUMER_SECRET`, `VITE_WOO_CHECKOUT_URL`.

## Shared UI components (new, all matching homepage styling)

```text
src/components/shop/
  ProductCard.tsx           Reused white rounded card w/ ring + shadow, sage price, "Quick add" button on hover, sale badge (badge-red), star rating
  ProductGrid.tsx           grid-cols-2 lg:grid-cols-4 gap-, same as homepage rails
  Breadcrumbs.tsx           Home / Shop / Category — small muted text
  SaleBadge.tsx             absolute top-left red pill
  Stars.tsx                 reusable rating
  EmptyState.tsx            illustration + heading + CTA, sage background panel
  TrustBadges.tsx           Free delivery / Secure / Returns row (mirrors footer trust row style)
src/components/shop/filters/
  FilterSidebar.tsx         desktop sticky filters (categories, price range, on-sale toggle)
  FilterDrawer.tsx          mobile Sheet wrapper around FilterSidebar
  PriceRangeSlider.tsx      uses existing ui/slider
  SortDropdown.tsx          uses ui/select (Featured, Price ↑, Price ↓, Newest, Rating)
  ActiveFilterChips.tsx     removable chips above grid
src/components/shop/pdp/
  Gallery.tsx               main image + thumbnails, mobile swipe (embla via existing carousel)
  VariantSelector.tsx       size/color swatches; falls back to <select> for many options
  QuantityStepper.tsx       –/+ with input
  StickyAddToCart.tsx       sticky bottom bar on mobile, sticky right column on desktop
  InfoAccordion.tsx         shipping/returns using ui/accordion
  ReviewsSection.tsx        average + recent reviews list
src/components/cart/
  CartDrawer.tsx            ui/sheet from right; line items, qty controls, remove
  CartLineItem.tsx
  FreeShippingBar.tsx       progress to $50 (configurable), uses ui/progress, sage fill
  CartUpsell.tsx            single recommended product card
src/components/search/
  SearchInput.tsx           large rounded-full input matching header search style
  SuggestedCategories.tsx   chip row
```

## Page composition

**`/shop` — `src/pages/Shop.tsx`**
Header → cream banner with title + breadcrumbs → 12-column layout: `FilterSidebar` (desktop) + main column with `SortDropdown` + result count + `ActiveFilterChips` + `ProductGrid` + pagination → Footer. Mobile: "Filters" button opens `FilterDrawer`. Empty state when no products match. Sale badges + Quick Add appear on card hover.

**`/product/:slug` — `src/pages/Product.tsx`**
Header → breadcrumbs → 2-col grid (Gallery left, info right): title, star rating, price (with strikethrough sale price), short description, `VariantSelector`, `QuantityStepper`, sticky `Add to Cart` (sage) + `Buy Now` (foreground/black, redirects to Woo checkout), `TrustBadges`, `InfoAccordion` for Description / Shipping / Returns / Care → `ReviewsSection` → "You may also like" using `ProductCategorySection` styling → Footer.

**Cart Drawer**
Triggered by Header cart button (wire the existing button). Slides from right via `ui/sheet`. Header "Your Cart (n)" → `FreeShippingBar` → list of `CartLineItem` → `CartUpsell` → subtotal row → "Checkout" button (sage) that calls `buildWooCheckoutUrl()` and opens external Woo checkout → "View Cart Details" secondary link (also routes to checkout handoff). Empty state inside drawer with "Continue shopping" CTA.

**`/search` — `src/pages/Search.tsx`**
Big `SearchInput` at top (autofocus, syncs to `?q=`) → if `q` empty: `SuggestedCategories` + popular products rail. If `q` set: result count + `ProductGrid`. No-results state with 4 suggested categories + recent/popular fallback rail.

## Header / cart wiring

`Header.tsx`: connect the existing cart button to open `CartDrawer`. Replace search placeholder with a real button that routes to `/search` (or opens an inline overlay; routing is simpler and ships first). Mobile search input gets the same behavior. Cart count reads from `cart-store`.

## Visual consistency rules (enforced across all new components)

- Outer container: `mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6`
- Section vertical rhythm: `py-6 sm:py-8 md:py-10`
- Cards: `rounded-[12px] bg-white ring-1 ring-black/[0.06]` + the signature double-shadow used on `ProductCategorySection` and `PopularCategories`
- Primary CTA color: `bg-sage text-sage-foreground hover:bg-sage/90`
- Secondary CTA: white pill with `text-foreground` (matches Hero "Shop Now")
- Sale badge: `bg-badge-red text-white`
- Section headings: `text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight`
- Same Header + Footer on every page

## Routing changes

`src/App.tsx` adds `/shop`, `/product/:slug`, `/search` above the catch-all. Wrap app in a `CartProvider` so the drawer + Header can share state.

## Out of scope (intentional)

- No internal `/cart` or `/checkout` page — checkout is an external handoff to WooCommerce as requested.
- No account/auth pages.
- No real Woo API calls until env vars are provided; placeholder data drives everything in dev.

## Approve to build

I'll then create the data layer, shared components, three new pages, wire the cart drawer into the Header, and add the routes. Homepage stays untouched.