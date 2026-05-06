## Mega-Menu Refresh Plan

### 1. Anchor panel under hovered category
- Replace the centered fixed positioning in `ShopNavBar.tsx` with per-trigger positioning.
- Each `CategoryTrigger` reports its DOM ref up to `ShopNavBar`.
- On open, measure the trigger's left edge + width; set the panel's `left` to align to that edge, then clamp inside the viewport with a 16px margin so edge categories (Custom Printing) don't overflow.
- Panel `top` continues to sit just below the header bottom.
- Result: panel visually drops out of whichever tab the user hovered.

### 2. Smoother, slower motion + cross-fade between categories
- Single persistent panel container instead of mounting/unmounting per slug.
- Open/close: 320ms ease-out — fade-in + slide-down 8px + scale from 0.985 → 1.
- When switching categories while the panel is open, the container stays put and the inner content cross-fades (180ms out / 220ms in) using a keyed inner wrapper. The hero image swaps with a soft fade so it never feels jarring.
- Keep the existing OPEN_DELAY/CLOSE_DELAY hover intent so the menu feels intentional, not twitchy.

### 3. New premium hero images (1 per top-level category)
Generate 7 new hero photos at 1024x768 (4:3) saved into `src/assets/mega-menu/v2/`:
- Balloons — cinematic close-up of a luxe pastel balloon bouquet on a soft gradient backdrop.
- Birthdays — overhead birthday tablescape, candles + confetti, soft pink/purple light.
- Costumes — moody Halloween still life (mask, fabric, pumpkin) with warm orange rim light.
- Seasonal — wintry tabletop with ornaments + greenery, soft snow bokeh.
- Party Supplies — flat-lay of plates / cups / streamers in a confetti palette.
- Themes & Occasions — elegant baby-shower / shower styling vignette in cream + sage.
- Custom Printing — close-up of a personalized banner / printed sign on craft paper.
All shot magazine-style, shallow depth of field, no text, no logos.

### 4. Replace emoji subcategory tiles with branded icon chips
- Drop the `SUBCATEGORY_EMOJI` map and the emoji span.
- Build a `subcategoryIcon(slug)` helper that returns a Lucide icon based on the leaf slug (with sensible fallbacks per parent: Balloon for balloons, Cake for birthdays, Ghost for costumes, Snowflake for seasonal, PartyPopper for supplies, Heart for occasions, Printer for custom).
- Each tile gets a 44x44 chip with a soft gradient (uses the per-category palette already defined in `THEME.tileBg` / `chipText`) and the icon in the category's accent color, replacing the white emoji square.
- Hover: chip scales 1.06 + subtle rotate; tile keeps its lift/ring.
- Net effect: cohesive, premium feel; no more mixed emoji rendering.

### 5. Polish pass on the panel itself
- Slightly larger panel max width (1220px) and tighter inner padding rhythm.
- Hero card: replace the playful Playfair italic with a refined non-italic Playfair 24px and add a 1-line meta row (e.g., "120+ products · Same-day pickup").
- Add a subtle inner highlight (top inner-shadow) on the hero card image for that glossy editorial feel.
- Footer row: keep delivery line but add the category accent color as a 2px top accent bar so the footer ties back to the active category.

### Out of scope
- Mobile drawer (`MobileNav`) is unchanged in this pass.
- No data/business-logic changes; visuals + positioning + motion only.

### Technical notes
- New files: `src/assets/mega-menu/v2/{balloons,birthdays,costumes,seasonal,party-supplies,themes-occasions,custom-printing}.jpg` (1024x768, premium quality).
- Edited: `src/components/nav/ShopNavBar.tsx` (positioning, motion, panel structure, tile rendering, image imports).
- Add `src/components/nav/icons/subcategoryIcon.ts` for the slug→icon mapping (uses Lucide + the existing custom `BalloonIcon`).
- No changes to `BalloonIcon.tsx`, `Header.tsx`, or catalog data.
