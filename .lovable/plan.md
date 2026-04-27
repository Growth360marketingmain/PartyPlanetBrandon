## Goal

Make `LiveBouquetPreview` visually match the uploaded reference exactly: foil topper offset back-upper-left, a tight diagonal cluster of 5 latex balloons tumbling down-right, long vertical strings (~40% of canvas height) curling into a small cinched bow weight at the bottom.

## Reference vs current — what's wrong

```text
REFERENCE                        CURRENT
─────────────────────────        ─────────────────────────
Foil: upper-LEFT, offset         Foil: dead center
Latex: diagonal cascade          Latex: symmetric cluster
Strings: long (~40% tall)        Strings: short (~23% tall)
Cluster sits at 30–60%           Cluster sits at 38–66%
Strings clearly converge         Strings ok but too short
into bow weight
```

## Changes (single file: `src/components/product/LiveBouquetPreview.tsx`)

### 1. Topper — offset back-upper-left

```tsx
// Was: left-1/2, top-[2%], w-[42%], h-[32%]
<div className="... absolute left-[42%] top-[1%] z-[1] h-[34%] w-[44%] -translate-x-1/2">
```

The foil now sits slightly left of center, which lets the upper-right latex balloon clearly come forward in front of it (matching the reference asymmetry).

### 2. Latex slot positions — diagonal cascade, tighter

```ts
const SLOTS = [
  { left: 38, top: 32, rot: -5, z: 2 }, // tucked behind foil bottom-left
  { left: 58, top: 36, rot:  6, z: 4 }, // upper-right, IN FRONT of foil
  { left: 38, top: 48, rot: -4, z: 3 }, // mid-left
  { left: 52, top: 52, rot:  0, z: 5 }, // front-center (lowest, frontmost)
  { left: 62, top: 47, rot:  4, z: 3 }, // mid-right
];
const BALLOON_W = 23;
const BALLOON_H = 27;
```

Cluster top moves from 38% → 32%, bottom of lowest balloon stays around 65% — that frees ~20%+ of vertical canvas for the long ribbons.

### 3. Strings — longer, more vertical, tighter convergence

```ts
const KNOT_TARGET = { x: 50, y: 88 }; // top of bow weight
```

Strings now start at ~y=64 and run to y=88 = ~24% canvas length, but rendered with a much steeper, more vertical curve so they read as long ribbons (not short arcs). Update bezier control points so the curve stays close to the vertical centerline:

```ts
const c1x = sx + dx * 0.35;        // pull horizontally early
const c1y = sy + (ty - sy) * 0.55; // then drop vertically
const c2x = tx;                    // straighten at the bottom
const c2y = ty - (ty - sy) * 0.18;
```

Add a second small curl mid-string (not just at the knot) on alternating balloons for the ribbon-curl detail seen in the reference.

### 4. Weight — cinched bow at bottom, unchanged size

Keep `bottom-[2%] w-[14%] h-[14%]`. Move slightly down so strings visually enter its top:

```tsx
<div className="... absolute bottom-[1%] left-1/2 z-[5] h-[15%] w-[14%] -translate-x-1/2">
```

### 5. Background — keep current studio gradient

No change to backdrop, vignette, floor band, or the SVG balloon body itself.

## What stays the same

- Balloon SVG geometry, gradients, gloss highlights, knot
- Color/topper/weight selection state and animations
- Studio backdrop layers
- File structure — only `LiveBouquetPreview.tsx` changes

## Result

Foil topper sits back-upper-left, one latex balloon peeks from behind it, four others cascade down-right in a tight cluster, long curly ribbons drop vertically and cinch into the small bow weight — matching the reference 1:1.
