## Footer with Floating Balloons

Create a polished, on-brand footer for Party Planet with a subtle, ambient "balloons floating up" animation that lives in the background and never obscures content.

### Layout (top → bottom)

1. **Newsletter strip** (sage band, full width)
   - Headline: "Join the Party" + subcopy
   - Inline email input + "Subscribe" pill button (matches CTA style from PromoBanners)

2. **Main footer** (deep brand color background, e.g. dark sage / near-black warm tone)
   - 4 columns on desktop, 2 on tablet, 1 on mobile (accordion-feel via stacking):
     - **Brand column**: Party Planet logo (reuse colorful letter style), short tagline, address line, phone, social icons (Instagram, Facebook, TikTok, Pinterest) as round chips
     - **Shop**: Balloons, Costumes, Piñatas, Party Supplies, Decorations
     - **Help**: Contact, Delivery, Returns, FAQs, Color Chart
     - **Company**: About, Locations, Careers, Blog, Gift Cards
   - Trust row above bottom: Free Delivery / Same Day / Secure Checkout / 5-Star Service mini icons

3. **Bottom bar**
   - © 2026 Party Planet · Privacy · Terms · Accessibility
   - Payment method icons (Visa, MC, Amex, Apple Pay) as subtle SVGs

### Floating balloons animation

- Pure CSS, GPU-friendly (`transform: translateY` + `opacity`), `pointer-events-none`, `aria-hidden`, `overflow-hidden` on the footer
- 6–8 small balloons (16–28px) using inline SVG, colored from existing `--logo-*` tokens (red, orange, yellow, green, blue, purple)
- Each balloon: positioned absolutely along the bottom, staggered `left` %, randomized `animation-delay` (0–14s) and `animation-duration` (12–22s)
- Keyframe `balloon-float`: starts below footer with opacity 0 → fades in to ~0.35 opacity → drifts upward past the top with gentle horizontal sway → fades out before reaching the very top
- Add `prefers-reduced-motion: reduce` rule to disable the animation entirely
- Z-index: balloons sit above the dark background but below all text/links (z-0 vs z-10 content)
- Opacity capped low (~0.25–0.4) so it reads as ambient texture, not decoration that competes

### Files

- **Create** `src/components/Footer.tsx` — the full footer component
- **Edit** `src/index.css` — add `@keyframes balloon-float` + `.balloon-float` utility class with the reduced-motion media query
- **Edit** `src/pages/Index.tsx` — render `<Footer />` at the bottom of `<main>` (or just after it)

### Design tokens used

- Background band: dark variant of sage (use `bg-foreground` or a new `--footer-bg` token if needed for richness)
- Text: `text-background` / `text-background/70` for muted
- Accents: existing `--sage` for buttons, `--logo-*` for balloon colors and the logo
- Reuse rounded-full pill button + arrow pattern from PromoBanners for consistency

### Technical notes

- Animation is purely decorative — balloons are inline SVGs in a single hidden-overflow container at the bottom of the footer
- No new dependencies; all CSS + Tailwind
- Responsive: balloon count reduces on mobile (`hidden sm:block` on extras) to keep mobile light
- All colors via semantic tokens — no hard-coded hex in the component
