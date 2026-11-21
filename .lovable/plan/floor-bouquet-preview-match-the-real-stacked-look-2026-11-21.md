# Floor bouquet preview: match the real stacked look

## What changes
On floor bouquet pages (like #16 Floor Balloon Bouquet - Style B), the "Your Bouquet" preview will show the balloons in the same arrangement as the product photo instead of a loose bunch at the top:

- Balloons stack in a tall zig-zag column, one above the other, alternating slightly left and right.
- The colors you pick still fill each balloon in order (for example green, gold, white, green from top to bottom).
- Ribbons run straight down a single tight line to the weight at the bottom, as in the photo.
- The weight stays at the base, and the color chips under the picture don't change.

Other bouquets (like the standard bouquets and the half dozen and dozen deals) keep their current preview.

## How to check it
Open #16 Style B, choose a quick palette and change colors. The preview should look like the product photo, with colors updating live, on both computer and phone.

## Technical details
- `src/lib/bouquet-canvas-layout.ts`: add a `"floor"` layout variant that places latex slots on a vertical zig-zag (centred x ±~30, evenly spaced y from crown to about 60% height, larger radius, slight overlap), with ribbons converging tightly at KNOT.
- Detect floor bouquets in BouquetStudioCanvas from the product name/slug ("floor") and pass the variant to `computeCanvasLayout`; default stays as is.
- Add layout tests: the floor variant gives a single column ordered top-to-bottom and keeps the exact latex count; the existing tests for other bouquets still pass.
- Check #16 in Playwright at desktop and mobile widths.
