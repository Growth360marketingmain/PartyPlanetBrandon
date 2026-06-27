## Footer Redesign

Rebuild `src/components/Footer.tsx` to match the uploaded reference: clean white minimal layout, brand + newsletter on the left, two link columns in the middle, "Follow us" social column on the right, bottom bar with copyright and legal links.

### Layout (desktop)

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo]                       Shop          Help         Follow us    │
│ Join our newsletter…         Balloons      Contact      f  Facebook  │
│ ┌──────────────┐ ┌────────┐  Birthday      Delivery     ig Instagram │
│ │ Enter email  │ │Subscribe│ Costumes      Returns      tw Twitter   │
│ └──────────────┘ └────────┘  Seasonal      FAQs         in TikTok    │
│ By subscribing… Privacy Policy…                                      │
│ ────────────────────────────────────────────────────────────────     │
│ © 2026 Party Planet. All rights reserved.   Privacy · Terms · Cookies│
└──────────────────────────────────────────────────────────────────────┘
```

### Changes

1. **Replace card layout** with a flat white footer — no rounded card, no rainbow top bar, no oversized wordmark, no dark CTA tile, no contact tiles row.
2. **Brand column (left, ~5/12 width)**:
   - `<BrandLogo />`
   - Tagline: "Join our newsletter to stay up to date on new arrivals and party inspiration."
   - Newsletter form: email `<input>` + `Subscribe` button (outline style, side-by-side).
   - Fine print: "By subscribing you agree to our [Privacy Policy] and consent to receive updates from Party Planet."
3. **Two link columns (middle)** — rename to match the reference's two-column structure:
   - Column One — **Shop**: Balloons, Birthday, Graduation, Costumes, Seasonal & Holiday, Themes & Occasions
   - Column Two — **Help**: Contact, Delivery Info, Returns, Track Order, FAQs, About
   - Drop the third "Explore" column. Bold column headers, plain text links (no colored dots/accents).
4. **Follow us column (right)**: vertical list with icon + label rows (Facebook, Instagram, TikTok). Uses real `lucide-react` icons; black square icon tile + label, matching the reference.
5. **Bottom bar**: thin top border, left = `© {year} Party Planet. All rights reserved.`, right = `Privacy Policy · Terms of Service · Cookies Settings` links. Remove `PaymentBadges`, location/heart line, and the duplicate Contact/About list.
6. **Styling**: white background, no gradient backdrop, generous padding, neutral foreground text, Outfit/display font for column headers, subtle hover (underline / opacity).
7. Keep all existing route targets (`/shop/...`, `/contact`, `/about`); newsletter form is non-functional (no submit handler yet) — just a styled UI placeholder.

### Files

- Edit: `src/components/Footer.tsx` (full rewrite of layout, keeps file location and default export so `Footer` consumers stay intact).
- No deletions: `PaymentBadges.tsx` stays in repo unused for now (can be removed later if you confirm).
