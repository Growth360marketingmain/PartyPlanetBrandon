## Problem

In `BouquetPreview.tsx` the latex slot collapses every picked latex style into a single 76×76 thumbnail with a `×N` badge and tiny dots for additional styles. When a customer picks multiple latex styles, only the first one is visible — the rest are hidden behind the dots cluster. The rail also does not scroll predictably with shift/trackpad gestures because tiles aren't snapping.

## Fix

Edit only `src/components/shop/pdp/BouquetPreview.tsx`.

### 1. One tile per latex style

Replace the single latex slot with one tile per `latexGroups` entry. Each tile shows that style's image and a `×N` count chip (omit chip when count is 1). When no latex is picked yet, render a single empty latex placeholder so the rail still reads as Topper / Latex / Weight.

Result: pick 3 latex styles → rail shows Topper, Latex#1 ×2, Latex#2 ×1, Latex#3 ×2, Weight (5 tiles total). All picks are visible.

### 2. Snap + smooth scroll

On the rail container:
- Mobile (horizontal): add `scroll-smooth snap-x snap-mandatory pb-1`, and a thin scrollbar via `[scrollbar-width:thin]`.
- Desktop (`sm:` and up, vertical column): switch from `sm:overflow-visible` to `sm:overflow-y-auto sm:overflow-x-visible sm:snap-y sm:max-h-[calc(100vh-7rem)] sm:pr-1` so when many latex tiles are picked the column scrolls smoothly inside the sticky preview area instead of overflowing past the hero.

On each tile: add `snap-start` so shift-scroll / trackpad gestures land the next tile cleanly into view.

### 3. Cleanup

Remove the now-unused `extras` field from the slot type and the dot-cluster overlay rendered in the bottom-left of the latex tile (no longer needed since each style has its own tile).

## Files

- `src/components/shop/pdp/BouquetPreview.tsx` — only file touched.

## Acceptance

- Pick topper + 2 latex styles (×2 each) + weight → rail shows 5 tiles, every one with its real image; no dots, no hidden picks.
- Trackpad shift-scroll on the horizontal rail snaps tile-by-tile.
- On desktop, picking many latex styles scrolls the column without pushing the hero image off-screen.
