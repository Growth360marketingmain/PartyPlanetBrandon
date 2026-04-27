## Swap in the better 3D characters

Replace the two AI-generated promo banner characters with the higher-quality reference images you just uploaded.

### What changes

1. Copy `user-uploads://Capture5.PNG` → `src/assets/promo-balloons-character.png` (overwrite). This is the bearded man in green polo holding a balloon bunch.
2. Copy `user-uploads://Capture6.PNG` → `src/assets/promo-delivery-character.png` (overwrite). This is the boy on the blue scooter with balloons + basket.
3. Run a quick AI background-removal edit pass on each so they sit cleanly on the sage / dusty-blue banners (the uploads currently have solid green/blue backgrounds that would clash). Output transparent PNGs at the same target paths.
4. No code changes needed — `PromoBanners.tsx` already imports those exact filenames, so the new art will appear immediately.

### Notes

- Both images get transparent backgrounds via `imagegen--edit_image` so they cut out cleanly against the colored banner cards.
- Existing `width`/`height` attrs in `PromoBanners.tsx` will still work; the rendered size is controlled by CSS (`h-[112%]`).
- After the swap, I'll verify the banners visually look correct.

### Files

- overwrite `src/assets/promo-balloons-character.png`
- overwrite `src/assets/promo-delivery-character.png`