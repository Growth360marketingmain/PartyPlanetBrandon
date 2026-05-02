# Make the Party Planet logo more fun

Goal: keep the existing colorful stacked-letter wordmark, but inject the playfulness of the cartoon reference (smiling earth + stars + glossy bubble letters + bounce). All edits live in `src/components/brand/BrandLogo.tsx` and `src/index.css`.

## What changes

### 1. Glossier "bubble" letters
- Replace the flat layered text-shadow with a chunkier cartoon-style stack:
  - Crisp black 1.5px outline (multi-direction text-shadow) — matches the reference's bold black stroke.
  - A soft white inner highlight on the top of each letter via a subtle linear-gradient `background-clip: text` (or a `::before` shine), giving the glossy "balloon" sheen.
  - Deeper drop shadow (2–3px offset) for the 3D pop.
- Use `font-black` (Inter 900) and very tight tracking so letters kiss like the reference.

### 2. Mascot earth between the two rows
- Add a small inline SVG cartoon earth (blue + green continents, big eyes, smile, party hat with star) sized ~1.1× row height.
- Position it absolutely overlapping the gap between PARTY and PLANET (right-of-center), like the reference.
- Hidden on `size="sm"` (header at small breakpoints) to keep the header compact; visible on `default` and `lg`.

### 3. Floating stars
- 3–4 tiny SVG stars (yellow with a smile, simplified) scattered around the mascot.
- Each gets a staggered `animate-float-star` keyframe (gentle 3s ease-in-out up/down + slight rotate).
- Decorative only (`aria-hidden`).

### 4. Playful idle motion
- New keyframes in `src/index.css`:
  - `logo-bounce` — very subtle 4s loop, 2px vertical bob on the whole wordmark.
  - `logo-wiggle` — on hover, the mascot tilts ±6° and stars pulse-scale.
  - `float-star` — slow drift used by the stars.
- All wrapped in `@media (prefers-reduced-motion: reduce)` to disable.

### 5. Hover delight
- On hover of the link: mascot does one wiggle, letters lift slightly more (current `-translate-y-[1px]` becomes `-2px` + tiny `rotate(-1deg)` on the wordmark).

## Files touched

- `src/components/brand/BrandLogo.tsx`
  - Restructure markup to wrap the two letter rows + absolutely-positioned mascot + stars in a `relative` container.
  - Add the SVG earth + star components inline (small, no new asset files).
  - Update text-shadow recipe; add hover/idle classes.
  - Keep public API (`size`, `withTagline`, `variant`, `className`, `asLink`) unchanged so `Header.tsx` and other usages keep working.
- `src/index.css`
  - Add `@keyframes logo-bounce`, `logo-wiggle`, `float-star` and matching utility classes.
  - Honor `prefers-reduced-motion`.

## Out of scope

- Not replacing with the raster PNG (per your choice to enhance the current text logo).
- No changes to header layout or other components.
- No new dependencies.

## Acceptance check

- Logo in header still fits at all breakpoints (sm hides mascot/stars).
- Letters look glossy with black outline like the reference.
- Subtle idle bob + hover wiggle on mascot; reduced-motion users see static logo.
- Existing `BrandLogo` props unchanged — no caller updates required.
