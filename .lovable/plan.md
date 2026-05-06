## Goal

Make the live preview look identical to the original bouquet product photo, just with the customer's picked balloons (and weight) swapped in for the originals.

## Approach

1. **Erase balloons from the original photo** using `imagegen--edit_image` on `imgi_11_Ballooon-Bouquets-1-1200x1200.png.jpg`. Prompt the model to remove all 7 balloons and the weight, keeping the strings, knot, and natural drop shadow intact, on a transparent background. Save to `src/assets/bouquet-skeleton-1.png` and copy to `public/bouquet-skeleton-1.png` so it's served as a static asset. If the first edit pass leaves artifacts, iterate (v2, v3) until clean.

2. **Re-measure slot positions** against the original photo. The 7 balloon centers and the weight in the source image are at known positions (top-center topper, two upper-mid latex, three lower-mid latex curving in a fan, one front-center latex, weight at the bottom of the strings). Update `bouquet_template_slots` rows for `standard-bouquet-1` so each `x, y, w, h` matches the original balloon positions in the 1200×1200 source (mapped to the 1000×1000 canvas). Keep `clip_shape='circle'` on latex slots so any product image with a square background is masked to a balloon shape.

3. **Keep the weight slot** populated from the customer's selected weight (current behavior) — sized and positioned to sit exactly where the original photo's weight was.

4. **Verify** by viewing the edited image, then screenshotting `/product/1-standard-bouquet-2` after picks are made and confirming the composite matches the original layout.

## Files touched

- `src/assets/bouquet-skeleton-1.png` (regenerated via edit_image)
- `public/bouquet-skeleton-1.png` (copy of above)
- `bouquet_templates.base_image_url` → `/bouquet-skeleton-1.png` (already set)
- `bouquet_template_slots` rows for `standard-bouquet-1` (UPDATEs only, no schema change)

No code changes — the compositor already does what we need; only the base image and slot coordinates need to be right.

## Out of scope

- Editing other bouquet templates (only #1 for now)
- Drag-to-position admin UI
