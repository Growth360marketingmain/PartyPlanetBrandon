## Redesign the footer in the WoodMart layout

Match the structure from your reference: brand + socials at the top, multi-column link lists, a featured newsletter card, and a payment-methods strip — adapted to Party Planet's brand (cream background, sage accents, Fraunces display, real party-related links).

### Layout

```text
┌──────────────────────────────────────────────────────────────────────────┐
│  [Party Planet logo]                              Social Links  [IG][TT] │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Get to Know Us       Shop                Help            ┌─────────────┐│
│  About Us             Balloons            Track Order     │ Stay in the ││
│  Our Story            Costumes            Delivery Info   │ loop 🎈     ││
│  Careers              Party Supplies      Returns         │ tagline...  ││
│  Press                Decorations         FAQs            │ [email][→]  ││
│  Contact Us           Gift Cards          Contact         └─────────────┘│
│                                                                          │
│                                          🔒 Safe & Secure Checkout       │
│                                          [visa][mc][amex][apple][gpay]   │
├──────────────────────────────────────────────────────────────────────────┤
│  © 2026 Party Planet · Tampa, FL                Privacy · Terms · Cookies│
└──────────────────────────────────────────────────────────────────────────┘
```

### Key elements

- **Top bar**: Big BrandLogo on the left; "Follow us" label + Instagram / TikTok / Facebook circular icon buttons on the right. Hairline divider underneath.
- **Three link columns** (`Get to Know Us`, `Shop`, `Help`) with a clear column header in Fraunces and clean Inter links underneath. Hover transitions to sage.
- **Newsletter card** (4th column, spans wider): rounded `bg-cream` card with a Fraunces headline, one-line tagline, inline email input + sage CTA arrow button.
- **Safe & Secure Checkout strip** beneath the newsletter card: small lock icon + label + a row of payment method pills (Visa, Mastercard, Amex, Apple Pay, Google Pay, Discover) rendered as clean SVG pills using brand-correct colors.
- **Bottom bar**: copyright on the left, legal links on the right. Hairline divider above.
- Removes the current full-width black marquee — the reference doesn't use one.

### Responsive behavior

- **Mobile**: link columns stack into a 2-column grid; newsletter card becomes full width below them; payment pills wrap.
- **Tablet**: 3 link columns + newsletter card full width below.
- **Desktop**: 4-column layout exactly like the reference (3 link columns + newsletter card spanning columns 4–6 of a 6-col grid).

### Files to change

- `src/components/Footer.tsx` — full rewrite to the new structure.
- New tiny inline SVG component file `src/components/footer/PaymentBadges.tsx` for clean, themed payment-method pills (no external images).

### Brand mapping

- Background: `bg-background` (cream).
- Newsletter card: `bg-cream-soft` / `bg-foreground/[0.04]` with `ring-foreground/10`.
- CTA button: `bg-sage text-background` with hover lift, matching the rest of the site.
- Headers: Fraunces `font-display`, body links: Inter at 13.5px / `text-foreground/70` → `text-foreground` on hover.

No new dependencies. Will be added in one pass once approved.