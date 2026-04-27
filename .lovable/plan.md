## Promo Banners Section

Add a two-up promo banner section below the category sections on the home page, matching the layout style of the reference (bold headline, subtext, CTA button, character illustration on the right).

### What gets built

**1. New component: `src/components/PromoBanners.tsx`**
- Two side-by-side cards on desktop, stacked on mobile
- Card 1 (sage green): "Elevate your event with our stunning balloon arches and bouquets!" + "Shop Now" button + "*Single Balloon Arches Start From $60" footnote
- Card 2 (warm cream/peach complementary tone using a new `--cream-banner` token): "We offer fast and reliable balloon delivery." + "Order Now" button + "*Delivery Starts at $30" footnote
- Each card: ~280–320px tall, rounded-xl, headline left, character illustration anchored bottom-right and slightly overflowing for depth
- Uses existing `--sage` token for the green card; complementary warm tone added to `index.css` + `tailwind.config.ts`
- Buttons are white pill buttons with dark text (matches reference)
- Both CTAs link to `#` for now

**2. Two generated 3D character images**
- `src/assets/promo-balloons-character.png` — friendly 3D-styled character holding a colorful bunch of balloons (Pixar/Disney style, transparent background, full body, facing camera)
- `src/assets/promo-delivery-character.png` — friendly 3D-styled delivery character on a vintage scooter with a basket of balloons (transparent background, side view)
- Generated via Lovable AI image gateway (Nano banana) at high quality, then imported as ES6 modules

**3. Wire into home page**
- Import `PromoBanners` in `src/pages/Index.tsx`
- Render after the three `ProductCategorySection` blocks

### Design tokens

- Reuse `--sage` (already defined) for the green card
- Add `--cream-banner` (warm peach/tan, complements sage) and `--cream-banner-foreground` (dark) to `:root` in `index.css`, plus matching `cream-banner` color in `tailwind.config.ts`
- All colors HSL, semantic tokens only — no hard-coded colors in the component

### Layout

```text
┌──────────────────────────────┐  ┌──────────────────────────────┐
│ Headline (2-3 lines)         │  │ Headline (2 lines)           │
│                       [img]  │  │                       [img]  │
│ [ Shop Now ]                 │  │ [ Order Now ]                │
│ * footnote                   │  │ * footnote                   │
└──────────────────────────────┘  └──────────────────────────────┘
```

- Container: `max-w-[1450px]`, same horizontal padding as other sections
- Grid: `grid-cols-1 md:grid-cols-2`, gap `gap-4 md:gap-6`
- Card aspect roughly 2.4:1, padding `p-6 md:p-10`
- Character image: absolutely positioned right side, `h-[110%]` so it slightly overflows the card vertically for that "popping out" feel

### Files

- create `src/components/PromoBanners.tsx`
- create `src/assets/promo-balloons-character.png` (AI-generated)
- create `src/assets/promo-delivery-character.png` (AI-generated)
- edit `src/index.css` (add cream-banner tokens)
- edit `tailwind.config.ts` (register cream-banner color)
- edit `src/pages/Index.tsx` (mount the section)