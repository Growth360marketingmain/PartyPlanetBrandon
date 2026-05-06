## Goal

Replace the visible "skeleton" preview with an invisible slot-mask compositor. The customer should only ever see: their picked balloons + strings + weight + original highlights/shadows. No outlines, no placeholders, no white halos.

## Approach (chosen options)

- **Base**: two-layer split — a back layer (strings + weight + base shadow) and a front overlay (highlights/shadow strokes) that paints on top of the picked balloons.
- **Masks**: per-slot tuned ellipses (rx, ry, rotation) — foil = round, latex = teardrop. No SVG paths, no PNG masks.
- **Empty slots**: render nothing. Preview is sparse until the user picks.
- **Renderer**: stay on React + CSS (`img` with `clip-path` / `mask-image`). No new deps.

## Layer order (z-index)

```text
0   bouquet-back.png      (strings, weight, base drop shadow) — full canvas
10  picked balloon #N     (clipped by ellipse mask)
20  bouquet-front.png     (highlights, knot, ribbon curls, top shadows) — full canvas, pointer-events:none
30  Live-preview chip
```

Per-slot `z_index` already exists; we keep it for ordering picked balloons against each other (latex-front over latex-back, topper above all latex but below the front overlay).

## Asset work (one-time, for `standard-bouquet-1`)

1. From `public/bouquet-template.png`, generate two transparent PNGs via `imagegen--edit_image`:
   - `public/bouquet-back.png` — keep ribbons/strings/knot/weight + the soft drop shadow under the bouquet. Erase all balloon fills and balloon-edge shading.
   - `public/bouquet-front.png` — keep ONLY the highlight glints and rim-shadow strokes that originally sat on top of balloons (so they re-apply over picked balloons). Everything else transparent.
2. QA both layers by stacking them in a quick script and screenshotting.

## Schema changes (`bouquet_template_slots`)

Add per-slot ellipse mask fields:

- `mask_rx_pct` real default 50 (horizontal radius as % of slot width)
- `mask_ry_pct` real default 50 (vertical radius as % of slot height)
- `mask_cx_pct` real default 50 (center x within slot)
- `mask_cy_pct` real default 50 (center y within slot)
- `mask_rotation` real default 0 (degrees, applied to mask only — separate from `rotation` which still rotates the asset)

Add per-template overlay field:

- `bouquet_templates.overlay_image_url` text nullable — the front highlights layer.

Both default to current behavior so existing data keeps working.

## Slot tuning for `standard-bouquet-1`

Update the seven slots with shape hints:

- `topper` (foil): `rx=48, ry=48` (round)
- `latex_1..5`: `rx=44, ry=50, rotation` per balloon tilt (~ -6° to +6°). Slightly taller than wide to match the teardrop.

Existing x/y/w/h positions stay (already tuned last turn).

## Code changes

### `src/lib/bouquet-template.ts`
- Extend `BouquetSlot` with `mask_rx_pct`, `mask_ry_pct`, `mask_cx_pct`, `mask_cy_pct`, `mask_rotation`.
- Extend `BouquetTemplate` with `overlay_image_url: string | null`.
- Map them in the loader with sensible defaults.

### `src/components/shop/pdp/BouquetTemplatePreview.tsx`
- Render base image (back layer).
- Render filled slots ONLY when `assetUrl` is set — drop the empty-slot dashed circle entirely (controlled by `showEmptySlotHints`, but default to `false` now).
- Build the clip from the new mask fields:
  ```
  clipPath: `ellipse(${rx}% ${ry}% at ${cx}% ${cy}%)` rotated via a wrapper transform when `mask_rotation !== 0`.
  ```
  When mask rotation is needed, wrap the `<img>` in a `<div>` so the rotation applies to the image inside an axis-aligned ellipse (matches how a real balloon tilts).
- Drop the `mix-blend-multiply` hack (no longer needed once the mask is tight and the back layer carries the shadows).
- Keep the inset (~1.5%) so AA halos from source PNGs are clipped.
- After all picked balloons, render `overlay_image_url` (if present) absolutely positioned, full canvas, `pointer-events:none`, `z-index: 25`, so highlights/strings paint on top.

### `src/components/shop/pdp/BouquetPreview.tsx` and `Product.tsx`
- Pass `showEmptySlotHints={false}` (or remove the prop entirely and hard-code false).
- No other call-site changes.

### Admin (`src/pages/admin/Bouquets.tsx`)
- Out of scope for this pass. Mask tuning is done via SQL seeding for now; admin UI for it can come later.

## Migration

One migration adds the five `mask_*` columns to `bouquet_template_slots` and `overlay_image_url` to `bouquet_templates`. Then a data update sets the new fields for `standard-bouquet-1`'s seven slots and points `overlay_image_url` to `/bouquet-front.png`. `base_image_url` is repointed to `/bouquet-back.png`.

## Verification

1. Open `/product/1-standard-bouquet-2`.
2. Pick a foil topper + 5 latex + 1 weight.
3. Confirm: no white square edges, no skeleton outlines visible behind picks, highlights still appear on top of picked balloons, strings still descend cleanly into the weight.
4. Pick a SUBSET (e.g. only topper) and confirm empty slots show nothing — just strings dangling from those positions.

## Out of scope

- Per-bouquet template work beyond `standard-bouquet-1`.
- Drag-to-position admin UI.
- Perspective/warp on balloon assets.
- Standardizing balloon source asset crops (requested but treated separately — needs the catalog clean-up).
