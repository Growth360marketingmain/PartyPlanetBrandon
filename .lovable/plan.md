## Goal
Make each promo card (Costumes, Balloon Bouquets) feel like a single unified visual where the image and the card background are one continuous surface — no visible split between the gradient backdrop area at the top and the image at the bottom.

## Current problem
The image uses `object-contain object-bottom`, which leaves a clear horizontal seam: the top portion shows the gradient background, the bottom portion shows the photo (which has its own white/neutral background baked in). The eye reads it as two stacked zones.

## Approach
Blend the photo into the card so they appear as one piece:

1. **Use `object-cover` instead of `object-contain`** so the photo fills the entire card edge-to-edge with no empty gradient strip showing through.
   - Anchor with `object-bottom` (Costumes) / `object-center` (Balloons) so the subject stays framed correctly when cropped.
2. **Drop the per-card gradient backgrounds** (`imageBgClass`) — they're no longer visible behind a full-bleed photo, so they only matter as a fallback. Replace with a neutral `bg-muted` placeholder.
3. **Add a soft top-down white-to-transparent gradient overlay** behind the text overlay only (top ~40% of card). This:
   - Keeps the eyebrow / title / CTA legible against the photo.
   - Fades smoothly into the image so there is no hard line — the card reads as one continuous surface.
4. **Keep the existing hover lift, ring, shadow, and image zoom** — they already work well.
5. **Remove the now-unused `imageBgClass` prop** from `PromoCardProps` and both call sites.

## Files to edit
- `src/components/Hero.tsx` — update `PromoCard` component and the two `<PromoCard />` usages.

## Result
Each card becomes a single full-bleed photo tile with the title text floating cleanly over a soft top fade — no more visible split between "header zone" and "image zone".
