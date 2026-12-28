- [x] Expand the Christmas still-image shop display with actual catalog photos of the Grinch, Santa suit, nutcracker, sleigh and Christmas balloons; verified loaded desktop/mobile images, no horizontal overflow, no runtime errors and the Christmas shopping link.
- [x] Apply the uploaded exact Halloween Add to cart button design site-wide and verify desktop/mobile states.
- [x] Remove the visible canvas around the Halloween button so only the button artwork sits flush with the existing site.
- [x] Rebuild the Halloween Add to cart design as a native site button with no image layer.
- [x] Resize and simplify the Halloween Add to cart button so it fits product cards and feels premium.
- [x] Use the supplied transparent artwork unchanged for the product-page Add to Cart button with real cart states.
- [x] Scale the product-page Halloween artwork button appropriately across mobile, tablet, and desktop.
- [x] Align the product-page Halloween button beneath the quantity control and compact the mobile sticky version.
- [x] Match the Halloween product button width to Buy it now and remove the idle total beneath it.
- [x] Redesign the product purchase section so Add to cart and Buy it now flow together cleanly.
- [x] Verify restored live storefront products, photos, search, costume variants, cart, and checkout: Oct 20 customer flow reached live Stripe payment at $35.46 for a Small Joker costume; unpaid verification order #106168 created, no card entered or charged. Inflated Spider-Man balloon retained its $5 fee ($29.99 subtotal); Bouquet E returned a $70 Tampa quote and allowed Oct 21, 5–7 PM selection while booked windows stayed disabled. All 84 helium/delivery regression tests pass. Paid completion, confirmation email, and shipping checkout remain unverified.
- [x] Correct #19 Bouquet E delivery availability and verify delivery selection through checkout (real address quote and date/window selected; no booking or payment submitted).
- [x] Enable scheduled delivery and pickup for all bouquets; all 22 locked presets and saved rules tested, and #15 Bouquet A verified with a real address quote and selected delivery date/window at checkout (no booking or payment submitted). Publish required to update the live site.
- [x] Fix ZIP eligibility and delivery quotes within 75 driving miles; 83 regression tests passed, deployed quotes verified in Tampa/Brandon/Lakeland/St. Petersburg and outside-range Orlando, and a configured Bouquet E checkout showed $60 for 33602 and updated to $70 for 33609. No reservation/payment submitted; publish required for storefront changes.
- [x] Remove server ZIP/state prefix exclusions; all 100,000 five-digit input combinations and 84 regression tests pass. Deployed and verified Tampa 33609 with a USA suffix ($70); New York 10118 was looked up and rejected solely by its 1,132.83-mile driving distance.
- [x] Stage 2: separate cart lines per bouquet design, server-priced bag/Hi-Float fees, 30-min delivery holds (linked to order, confirmed on payment), confirmation page shows success only after verified payment
- [x] Stage 3: real reviews only, gallery without fake counts/links, working newsletter (saved sign-ups), one phone (813) 324-7325, no PayPal logo, consistent pickup/shipping copy, labeled checkout fields
- [x] Stage 4a: merge duplicate shop filters (Size vs Balloon size etc.)
- [x] Stage 4b: Plan my party flow (occasion, date, guests, colors, budget -> editable basket)
- [x] AI-powered Plan my party (themed baskets incl. tableware, table covers, decor, balloons, bouquets, favors, tips, timeline)
- [x] Guest order tracking page (/track-order, order # + email, no personal data returned) linked in footer
- [ ] Sync-failure staff alerts by email (needs staff alert address)
- [ ] Production Core Web Vitals field measurement (needs real traffic after publish)
- [x] Christmas & New Year's Google Ads campaign — live Nov 30, stops Jan 1, 2027

- [ ] See It, Shop It row: attach 5 AI product clips (rendering) as CDN assets, compress, verify

- [x] Block holiday fulfillment Dec 24–25, 2026 and Jan 1–2, 2027; retain online ordering with a next-open-day notice. Verified calendar blocks, restored-date correction, Jan 3 pickup selection, live empty delivery slots and server rejection of closed-date orders/reservations; 12 regression tests passed.
- [x] Add automatic festive Christmas/New Year closure notices across the site; verified all four dates, Eastern midnight boundaries, desktop/phone themes, checkout display and automatic removal on reopening. 22 regression tests pass.

- [x] Replace Christmas storefront promotions with New Year’s 2027; verified live featured products, menu, shopping links, regular logo and closed-day notices on desktop, phone and landscape.
- [x] Add banner-only gold fireworks, Eastern-midnight countdown/greeting switch and automatic January 3 cleanup; four timing tests pass, desktop/phone/tablet/landscape checks confirm pause, shopping controls and reduced-motion protection.
- [x] Add sparse falling 2027 confetti only in safe white homepage gutters; 10 tests pass and browser checks confirm no shopping-column overlap, pause/resume, smaller-screen hiding, reduced motion and January 3 expiry.
- [x] Update browser-tab favicon using the selected regular Party Planet logo; remove the old seasonal switch and obsolete default icon.

- [x] Lower non-build (running) credit use and database pressure: cleared the swollen background-call log, stopped back-to-back full catalog rewrites (now once a day), made the 15-minute tidy-up read only recently saved products, and turned scripted scrapers away before database work.
- [x] Trimmed old scheduled-job history (owner approved Dec 27): log 410 MB → 12 MB, database 736 MB → 338 MB, disk 62% → 42%; a once-daily clean-up keeps only the last 7 days.
- [x] Activate approved US-only protection: frontend publication confirmed on Dec 27, ENFORCE_GATE enabled and four lookups deployed; live-browser non-US restriction verified and direct lookups reject spoofed US country headers. Verified search/social bot and US allowance tests pass; search logging POST remains outside the read gate.
- [ ] Re-enable US-only Cloudflare product filter (temporarily turned off Dec 28 after free 100k/day Worker limit hit 429/1027; needs Cloudflare Workers Paid upgrade or alternative).
