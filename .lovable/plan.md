## Goal

Elevate the footer from a generic dark block into a premium, trust-building closer with subtle party personality — without losing the existing balloon-float decoration or breaking semantic tokens.

## What changes

### 1. Top: editorial trust band (replaces the 4-icon row)
- Sits on a soft sage tinted strip (separate from the dark footer body) so it visually anchors trust *before* the dark zone.
- Each item: haloed icon + bold title + supporting line.
  - Free Local Delivery — "On orders $50+ across Tampa Bay"
  - Same Day Service — "Order by 1pm, pick up today"
  - Secure Checkout — "256-bit SSL · Stripe & PayPal"
  - 5-Star Rated — "1,200+ verified Google reviews"
- Subtle vertical dividers between items on desktop.

### 2. Brand panel upgrade
- Replace plain text intro with a short editorial line in Fraunces serif: "Hand-built celebrations in Tampa since 2008."
- Add a "Trusted by" mini-row with three monochrome venue/partner wordmarks (inline SVGs — Armature Works, The Vault, Oxford Exchange — styled as light text marks at 60% opacity).
- Address + phone presented as a small contact card with rounded background and a "Get directions →" link.

### 3. New "Visit the studio" card (column 2)
- Replaces the 4-column grid with a 5-column layout: Brand (2), Visit (1), Shop (1), Help + Company stacked or split.
- Card shows store hours (Mon–Sat 10–7, Sun 11–5), a sage "Open now · closes 7pm" pill that's purely visual, and a small map pin badge.

### 4. Link columns polish
- Add an "eyebrow" dot accent before each column title in sage.
- Underline-on-hover stays but use a softer transition curve.
- Add one new "Resources" group (Color Chart, Size Guide, Balloon Care, Trade Program) split out from Help so columns feel intentional.

### 5. Party flare (kept subtle)
- Keep balloon-float SVGs but reduce count slightly and lower opacity on the upper half so they don't fight the trust copy.
- Add a thin sage confetti-dot scatter as a CSS background on the bottom bar only.
- Add a small sparkle glyph next to the "Hand-built celebrations" tagline.

### 6. Bottom bar refinement
- Replace text payment chips (VISA, MC, AMEX, PAY) with proper inline-SVG monochrome card marks (Visa, Mastercard, Amex, Apple Pay, Google Pay) at uniform height — feels far more premium than text pills.
- Add a "Made with care in Tampa, FL" microcopy on the right.
- Keep legal links centered.

### 7. Accessibility / quality
- All new icons get aria-hidden, links get descriptive aria-labels.
- Maintain existing semantic tokens (sage, sage-soft, background, foreground) — no hard-coded colors.
- Respect `motion-reduce` for any new animations.

## Technical details

- Single file edit: `src/components/Footer.tsx`.
- No new dependencies; payment marks rendered as inline SVG components defined at top of the file.
- Use existing tokens from `index.css` (`--sage`, `--sage-soft`, `--logo-*`).
- No backend/data changes.

## Out of scope

- Newsletter section (already removed, stays removed).
- Changing the dark theme of the main footer body.
- Wiring real store-hours logic (the "Open now" pill is visual only for now).
