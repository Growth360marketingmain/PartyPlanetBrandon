# Project Architecture Rules

- Normalize image imports through Picture's shared helper before reading metadata; previews may return plain URLs while production returns responsive image objects, so both paths must retain photos without crashing.

- Bouquet latex aliases and equivalent-option deduplication stay in the frontend-only bouquet-latex-options helper, preserving product IDs and retail catalog rows so bouquet presentation never changes bag sales.

- BrandLogo sizes square seasonal artwork separately from wide regular artwork, preserving its native aspect ratio without negative margins so the complete logo fits the header.

- Footer seasonal styling is scoped to `.pp-footer-seasonal` and reuses the storefront surface tokens; keep decoration out of separate transition components so it stays consistent across pages.
- Homepage video media uses CDN asset pointers and a compressed, silent playback copy with a matching poster; preserve visibility-based loading, reduced-motion and data-saver handling to keep shopping fast.
- Seasonal bouquet card photography uses a separate portrait image with object-contain and a reserved text column, without hover zoom, so the whole bouquet remains visible at every breakpoint.

- Product-page Halloween Add to Cart is HalloweenCartButton: native orange button, label, slime and bag in CSS/SVG, with only the pumpkin and ghosts as small transparent PNGs; it takes the full container width (max 420px, min 56px tall) and space is reserved so the decorations never get cut off.
- Woo webhooks ingest the delivered payload directly and defer variation/category reconciliation to background work, so store edits reach the storefront in well under a second.
- Desktop shop nav styling lives in GroupedShopNavBar.css as scoped tokens (.pp-shop-nav vars); keep the TSX markup class-based so restyles stay in one file.
- Normalize saved bouquet rules and all locked bouquet factories to local fulfillment modes; shared normalization prevents stale per-product settings from hiding bouquet delivery or allowing shipping.
- Delivery ZIP checks validate input only; shared delivery rules and full-address driving quotes determine eligibility and prices, never ZIP prefixes or placeholder fees.
- Checkout payment mode is decided server-side and is always live (owner forbids test payments), delivery quote tokens are bound to the quoted address, and order creation is idempotent per checkout attempt; this blocks test-mode payments, quote reuse, and duplicate orders.
- Cart lines are identified by cartLineKey (product, variation, variant summary and all customizations); bouquet bag/treatment fees are priced server-side in _shared/bouquetFees.ts; delivery holds expire unless linked to an order and are confirmed by payment finalization; the confirmation page clears the cart and reports purchases only after verified payment. This keeps designs, totals and delivery capacity accurate.
- Filter value cleanup (tiers vs exact sizes, theme synonyms) lives in src/lib/shop/facet-normalize.ts canonicalFacetValue; backend facets stay raw so selections expand back to raw values.
- Plan my party uses the party-planner edge function: it gathers real in-stock products from storefront_products, Lovable AI curates the basket, and every pick is validated against that pool (no invented items/prices). Items needing choices (variable, mylar, bouquets) are shown as 'Choose options' links, never added directly, so cart rules stay enforced.
- Category landing SEO copy/FAQs live in src/config/category-seo.ts (rendered + FAQPage schema in Shop.tsx); product brand detection and store entity schema live in src/lib/seo/brand.ts so Product schema and feeds name real manufacturers.
- Google Merchant Center reads the public google-merchant-feed edge function (RSS 2.0 from storefront_products, in-stock with photo and price, cached hours) so listings track the storefront without Woo calls.
- Christmas Add to Cart lives in src/components/christmas/ChristmasCartButton(.tsx/.css): the PDP button (with Packed state) and the `xm-atc` card content are pure CSS/SVG and take priority over the Halloween versions while useChristmasSeason is active.
- Shared button/input surfaces live in index.css as .btn-base/.btn-primary/.btn-secondary/.btn-tertiary/.field-base; Button variants map to them so motion and depth stay consistent site-wide.
- Values the browser echoes back to checkout (shipping rates, delivery holds, order access) carry HMAC tokens from _shared/signedTokens.ts, and paid public endpoints use _shared/rateLimit.ts; the server never trusts unsigned client prices or IDs.
- Public read-only storefront lookups go through src/lib/net/public-fetch.ts publicGet (no custom headers, so browsers skip the extra preflight call) and skip unwanted crawlers; this halves backend function usage.
- Public lookup responses are browser-cacheable (errors and refresh=1 are no-store); invalidateProductCaches bumps publicGet's freshness marker so realtime store updates bypass those copies. Bot lists in public-fetch.ts and _shared/crawlers.ts must stay identical (test enforces), with allowed search/social bots checked first.
- Product-page prefetch happens only on desktop hover/focus intent (useProductHoverPrefetch), never on touch, mount or bulk lists, so backend calls follow real shopper actions.
- The bouquet PDP live design (BouquetStudioCanvas) derives its wireframe from the bouquet rule's counts via src/lib/bouquet-canvas-layout.ts, so every rule-based bouquet gets a matching preview without per-product templates; latex colours match the chosen product photo (useLatexShades sampling, pickLatexShade) with src/lib/latex-shades.ts as the fallback for neutrals and failed photos; quantity changes go through setPickQty so picks keep their order; it is display-only and never changes cart or pricing.
