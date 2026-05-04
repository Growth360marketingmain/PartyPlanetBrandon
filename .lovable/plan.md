# Footer Redesign Plan

Rebuild `src/components/Footer.tsx` to match the uploaded reference's structure and feel (clean, card-based, organized columns, prominent contact tiles, oversized brand wordmark). All newsletter signup UI is removed entirely.

## Reference takeaways

From the screenshot:
- Light, soft background with a single rounded "card" containing the footer content.
- 4-column layout: Brand block + 3 link columns (Explore / Solutions / Company).
- Brand block has logo, short description, a small status pill ("Accepting new clients"), and round social icons.
- Below the columns: 3 contact/CTA tiles in a row — Email, Call/Text, and a dark "Ready to launch" CTA tile.
- Oversized translucent brand wordmark behind the bottom area.
- Very small bottom bar: copyright on left, legal links on right.

## What we keep / change

- Remove: newsletter form (input + Sign Up button) entirely. No email capture anywhere in the footer.
- Remove: green `bg-party-green` full-bleed look. Replace with light cream surface (`bg-background`) and a single inset card (`bg-card`) so it matches the reference vibe and our existing warm cream theme.
- Keep: BrandLogo, social icons (Facebook, Instagram, TikTok), PaymentBadges component, legal links, copyright.

## New structure (top to bottom)

```text
┌─ footer (bg-background, soft top fade) ───────────────────┐
│  ┌─ rounded card (bg-card, ring, shadow) ──────────────┐  │
│  │  ── Top grid (12 col) ──                            │  │
│  │  Brand block (5 col)        Explore (2)             │  │
│  │   • Logo                    Shop (2)                │  │
│  │   • 3-line description      Help (2)                │  │
│  │   • "Open in Tampa" pill                            │  │
│  │   • 4 round social icons                            │  │
│  │                                                     │  │
│  │  ── Hairline ──                                     │  │
│  │                                                     │  │
│  │  ── Contact tiles (3 cols) ──                       │  │
│  │  [Email tile] [Call/Text tile] [Visit Store tile*]  │  │
│  │     *dark accent tile in party-green-deep           │  │
│  │                                                     │  │
│  │  ── Oversized wordmark (decorative) ──              │  │
│  │   "Party Planet" gradient text, opacity ~25%        │  │
│  │                                                     │  │
│  │  ── Bottom bar ──                                   │  │
│  │  © 2026 Party Planet · Tampa, FL    Privacy · Terms │  │
│  │  Safe & Secure Checkout + PaymentBadges             │  │
│  └─────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────┘
```

## Link columns (curated for the store)

- Explore: Home, Shop All, Balloons, Custom Printing, Same-Day Delivery
- Shop: Balloons, Costumes, Birthdays, Seasonal, Party Supplies, Themes & Occasions
- Help: Track Order, Delivery Info, Returns, Contact, FAQs

## Contact tiles (replaces newsletter)

1. Email tile — `hello@partyplanet.com` (mailto)
2. Call / Text tile — `(813) 324-7325` (tel)
3. Visit Store tile (dark, party-green-deep bg) — Tampa address + arrow → links to a store/contact page (`#` for now)

Each tile: rounded-2xl, icon chip on the left, small uppercase eyebrow + bold value, hover lift.

## Visual tokens

- Card: `bg-card`, `ring-1 ring-header-border/70`, `shadow-[var(--shadow-card)]`, `rounded-3xl`.
- Headings: small uppercase tracking-wide eyebrow style for column titles ("EXPLORE", "SHOP", "HELP").
- Links: `text-foreground/70` with hover to `text-party-green` and small bullet dot before each item (matches reference).
- Status pill: small `party-green` dot + "Same-day delivery in Tampa Bay" — replaces the "Accepting new clients" pill.
- Oversized wordmark: "Party Planet" using `--font-display`, `bg-gradient-to-b from-party-green/30 to-party-green/0 bg-clip-text text-transparent`, sized responsively (clamp).

## Files to change

- `src/components/Footer.tsx` — full rewrite per structure above; no newsletter form, no email input.
- No changes to `PaymentBadges.tsx`, `BrandLogo.tsx`, `index.css`, or any other file. All colors via existing semantic tokens (`party-green`, `party-green-deep`, `card`, `background`, `header-border`, `foreground`).

## Out of scope

- Wiring real routes for `Returns`, `Track Order`, etc. (kept as `#` like today).
- Adding a contact/store page.
- Any newsletter / email-capture mechanism.
