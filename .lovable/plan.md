# Fortune-500 eCommerce Upgrade Plan

The site today has a strong header/mega menu, a homepage, a category page, and one product page. To support 13,000 real WooCommerce products and feel like a Fortune-500 storefront, we need to add the missing **page types**, the **commerce primitives** (PDP, cart, checkout, account), the **content quality layer** (rich descriptions, imagery, reviews, SEO), and the **WooCommerce integration layer**.

Below is a phased plan. Each phase is independently shippable so we can stop, review, and iterate.

---

## Phase 1 — Information Architecture & Missing Pages

Currently routed: `/`, `/category/:slug`, `/product/balloon-bouquet`. A real storefront needs:

**Catalog**
- `/product/:slug` — universal Product Detail Page (replaces the single hardcoded one)
- `/category/:slug` already exists, upgrade it (Phase 3)
- `/search?q=` — search results page with filters + sorting
- `/brands` and `/brand/:slug` — brand index + brand storefront
- `/collections/:slug` — curated/seasonal collections (Mother's Day, Bestsellers, New Arrivals, Sale)

**Commerce flow**
- `/cart` — cart drawer + full cart page
- `/checkout` — multi-step checkout (address → shipping → payment → review)
- `/checkout/success/:orderId`

**Account**
- `/login`, `/register`, `/forgot-password`
- `/account` (dashboard), `/account/orders`, `/account/orders/:id`, `/account/addresses`, `/account/wishlist`, `/account/profile`

**Content / trust**
- `/about`, `/contact`, `/stores` (store locator), `/blog`, `/blog/:slug`
- `/help` (FAQ hub), `/shipping`, `/returns`, `/size-guide`, `/care-guide`
- `/privacy`, `/terms`, `/accessibility`

**System**
- Improved `/404`, plus `/500` and offline page

---

## Phase 2 — Product Detail Page (PDP)

A Fortune-500 PDP includes:

- Image gallery: zoom, thumbnails, video, 360° support, alt text
- Title, breadcrumb, SKU, brand, rating summary
- Price block: current, compare-at, % off, "from" pricing for variants
- Variant pickers: size, color (swatches), material, scent, etc. — with availability per variant
- Quantity stepper, Add to cart, Buy now, Add to wishlist, Share
- Stock status, low-stock urgency, back-in-stock notify
- Shipping & returns module (zip-code ETA, free-shipping threshold)
- Trust badges (secure checkout, returns, guarantee)
- Tabbed long-form content: Description, Specifications, Care, Shipping, Reviews, Q&A
- Reviews: rating distribution, verified badge, photo reviews, helpful votes, sort/filter
- Q&A section
- Cross-sell strips: "Frequently bought together", "Complete the look", "You may also like", "Recently viewed"
- Sticky add-to-cart on scroll (desktop + mobile)
- Rich JSON-LD `Product` + `Offer` + `AggregateRating` schema

---

## Phase 3 — Category / Listing Page (PLP) Upgrades

For 13K products this page is the workhorse:

- Hero band per category (image, copy, sub-category chips)
- Faceted filter sidebar: price range slider, brand, color, size, material, rating, in-stock, on-sale, gender, season, occasion
- Active-filter chips with "clear all"
- Sort: relevance, newest, price ↑/↓, best selling, top rated
- View toggle (grid 2/3/4-up, list)
- Pagination + infinite-scroll hybrid; "load more" with URL-synced page
- Quick-view modal, hover-swap second image, color swatch on card
- Wishlist + "add to cart" directly on card
- SEO copy block at bottom (long-tail keywords)
- Skeleton loaders, empty state, "no results — try…" suggestions

---

## Phase 4 — Search & Discovery

- Header search with **predictive/instant search**: products, categories, brands, blog
- Recent searches + trending searches
- Typo tolerance and synonyms
- Search results page mirroring PLP (filters, sort, facets)
- "Did you mean…" and zero-result recovery
- Visual: small thumbnail in suggestions, price, in-stock badge

---

## Phase 5 — Cart, Checkout, Account

**Cart**
- Slide-over mini-cart on add
- Full cart page: line items, qty editor, remove, save-for-later, gift-message, promo code, order summary, shipping estimator, upsell strip

**Checkout**
- Express options (Apple Pay, Google Pay, PayPal placeholders)
- Guest checkout + account creation upsell
- Address autocomplete, saved addresses
- Shipping methods, delivery date estimate
- Payment (Stripe/Adyen placeholder)
- Review + place order, order confirmation page with tracking

**Account**
- Dashboard, order history with reorder, tracking, invoices
- Wishlist with move-to-cart
- Saved addresses, payment methods
- Profile + email/SMS preferences
- Loyalty points placeholder

---

## Phase 6 — Content, Trust & Brand

- Homepage upgrades: editorial hero rotator, story tiles, "Shop the Look", brand video, press logos, Instagram/UGC grid, testimonials, blog teasers
- Blog/Editorial: article template with related products embed
- About / Sustainability / Craftsmanship pages with rich imagery
- Store locator with map and store detail pages
- Contact page with form (routed via edge function) + live chat placeholder
- Newsletter signup with incentive modal (exit-intent + delayed)
- Cookie consent banner, accessibility statement

---

## Phase 7 — Performance, SEO, Analytics, Trust

- Per-route SEO: title, description, canonical, Open Graph, Twitter card
- JSON-LD: Organization, BreadcrumbList, Product, Article, FAQPage, LocalBusiness
- Sitemap.xml + robots.txt generation (edge function or build step)
- Image strategy: responsive `<img srcset>`, AVIF/WebP, lazy-loading, blur placeholder, CDN
- Route-level code splitting, prefetch on hover for PLP→PDP
- Web Vitals monitoring
- Analytics layer (GA4/Plausible) with eCom events: view_item, add_to_cart, begin_checkout, purchase
- Internationalization scaffold: currency + locale switcher
- Accessibility pass: keyboard nav, focus rings, aria-labels, color contrast, prefers-reduced-motion

---

## Phase 8 — WooCommerce Integration Layer

This is what makes the site real once you connect WordPress/WooCommerce.

**Approach**: keep the WooCommerce REST API server-side (never expose consumer key/secret in the browser). Use Lovable Cloud edge functions as a thin proxy + cache.

- Edge function `woo-products`: list with filters/sort/pagination, single product, variations
- Edge function `woo-categories`: tree + counts, used to auto-build the mega menu
- Edge function `woo-search`: proxy to WooCommerce (or a dedicated search index later)
- Edge function `woo-cart`: server-side cart using WooCommerce Store API + cart token
- Edge function `woo-checkout`: create order, payment intent
- Edge function `woo-account`: customer, orders, addresses
- Webhooks from WooCommerce → edge function to invalidate cache (product updated, stock changed, order placed)
- Data normalization layer: map Woo fields → typed `Product`, `Variant`, `Category` interfaces the UI already expects, so we can swap mock data for live data without touching components
- `react-query` keys + SWR caching, with optimistic updates for cart/wishlist
- Image proxy/transform for Woo media (resize, format)
- Optional: nightly sync into a Postgres mirror (in Lovable Cloud) for fast facets/filters across 13K products — Woo's own filtering struggles at this scale

**Secrets needed (added later, not now):**
`WOOCOMMERCE_STORE_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`.

---

## Phase 9 — Optional but high-impact

- AI product description enhancer (Lovable AI) to enrich thin Woo descriptions
- AI-powered "shop by occasion / mood" assistant
- AI alt-text generator for accessibility on 13K images
- Visual similarity / "more like this"
- Personalized homepage rails based on browse history
- Email capture + transactional emails (Resend connector)
- Reviews import (e.g., from Woo or Judge.me)

---

## Recommended build order

1. **Phase 1 routing skeleton** (stub all pages so nav works end-to-end)
2. **Phase 2 PDP** + **Phase 3 PLP upgrades** (the two highest-traffic templates)
3. **Phase 4 search**
4. **Phase 5 cart → checkout → account**
5. **Phase 6 content/trust pages**
6. **Phase 7 SEO/perf/analytics pass**
7. **Phase 8 WooCommerce integration** (when you're ready to share API keys)
8. **Phase 9 AI/personalization polish**

---

## What I need from you to start

Pick where to begin. A good first slice is **Phase 1 (route skeleton) + Phase 2 (real PDP template)** in one pass — that gives you a clickable end-to-end shell you can demo, then we layer quality phase by phase.

Tell me which phase(s) to tackle first and I'll switch to build mode and execute.
