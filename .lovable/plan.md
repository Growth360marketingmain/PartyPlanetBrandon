## Goal

Rework `LiveBouquetPreview.tsx` so the bouquet matches the uploaded reference exactly: tall vertical composition, foil topper sitting back behind the upper latex balloons, a tight 2-row cluster of 5 latex balloons, long curly ribbon strings converging to a small tied weight at the bottom.

## Layout Changes

### Composition (top → bottom, ~100% height)

```text
  0–32%   : Topper zone (foil, sits back-upper, slightly off-center)
 28–58%   : Latex cluster (2 upper balloons partially overlap foil bottom,
             3 lower-front balloons in tight cluster below)
 58–88%   : Curly ribbon strings (long, visible curls, converging)
 88–100%  : Compact tied foil weight (bow-tied, small)
```

### Slot positions (5 latex balloons, [left%, top%, rotation, z])

```text
Upper row (overlap foil bottom):
  slot 0 → 40%, 38%, -6°, z=2   (upper-left, behind foil edge)
  slot 1 → 60%, 38%,  6°, z=2   (upper-right, behind foil edge)

Lower row (front cluster, tighter):
  slot 2 → 36%, 50%, -4°, z=3   (lower-left)
  slot 3 → 50%, 53%,  0°, z=4   (front-center, lowest)
  slot 4 → 64%, 50%,  4°, z=3   (lower-right)
```

Balloon size reduced to ~22% width × 26% height for cluster tightness.

### Topper

- Position: `top: 2%`, `left: 50%`, width 42%, height 32%
- Shifted very slightly off-center (left ~48%) so the upper-right latex balloon overlaps it asymmetrically like the reference
- z-index lower than upper latex balloons so they overlap its bottom edge

### Strings (curly ribbons)

- Anchor each string at its balloon's knot position
- All strings converge to a single tie point at `(50%, 86%)` — the top of the weight bow
- Render with subtle S-curve using cubic Bezier (not just quadratic) for ribbon-like curl
- Add 1–2 small spiral/curl loops near the knot end of each string using extra path segments
- Two-pass stroke: dark shadow + thin white highlight for shine

### Weight (compact tied bow)

- Replace the large tasseled image positioning with a smaller, tighter footprint
- Size: 14% width × 14% height, positioned `bottom: 2%`, centered
- Strings visually tie into the cinched top of the weight image

## Technical Details

### File edited
- `src/components/product/LiveBouquetPreview.tsx`

### Key constant changes
```ts
const SLOTS = [
  { left: 40, top: 38, rot: -6, z: 2 },
  { left: 60, top: 38, rot:  6, z: 2 },
  { left: 36, top: 50, rot: -4, z: 3 },
  { left: 50, top: 53, rot:  0, z: 4 },
  { left: 64, top: 50, rot:  4, z: 3 },
];
const BALLOON_W = 22;
const BALLOON_H = 26;
const KNOT_TARGET = { x: 50, y: 86 };
```

### Topper container
```tsx
// Lower z so upper latex balloons overlap its bottom edge
<div className="absolute left-[50%] top-[2%] z-[1] h-[32%] w-[42%] -translate-x-1/2">
```

### Curly string path (per balloon)
Use cubic Bezier for natural ribbon curve, plus a small curl spiral near the knot:
```ts
// Main ribbon: gentle S-curve
const d = `M ${sx} ${sy} 
           C ${sx + dx*0.2} ${sy + 8}, 
             ${tx - dx*0.2} ${ty - 8}, 
             ${tx} ${ty}`;
// Optional: tiny curl loop near start
const curl = `M ${sx} ${sy} 
              c -1.2 1.5, 1.2 2.5, 0 3.5, 
                -1.2 1, 1 -0.5, 0.3 -1.8`;
```

### Weight sizing
```tsx
<div className="absolute bottom-[2%] left-1/2 z-[5] h-[14%] w-[14%] -translate-x-1/2">
```

The strings will visually merge into the cinched neck of the weight at y=86%, with the weight body extending from ~86% to ~100%.

## What stays the same
- Balloon SVG body (teardrop shape, gradients, gloss, knot)
- Color/topper/weight selection state
- Studio backdrop (radial gradient + vignette + floor band)
- Animation behavior

## What's removed
- The oversized weight overlap (was z=6, h=32%, w=26%) — too dominant
- Awkward large-tassel sizing that didn't match the small bow-tied weight in the reference
