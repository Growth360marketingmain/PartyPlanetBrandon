## Goal

Make the "Your picks" thumbnail rail in `BouquetPreview.tsx` visually identical to the standard `Gallery.tsx` thumbnail rail at every breakpoint — same outer container gap, same thumb size, same gap between thumbs, same padding, same shadow/ring treatment.

## Reference (Gallery.tsx)

- Outer wrapper: `flex flex-col-reverse gap-4 sm:flex-row sm:gap-5`
- Thumb rail: `flex shrink-0 gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible`
- Each thumb: `h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-white p-1.5` + shadow + ring
- Inner image holder: `block h-full w-full overflow-hidden rounded-[6px] bg-bg-warm` with `object-cover`

## Changes to BouquetPreview.tsx

1. Confirm outer wrapper matches Gallery exactly: `flex flex-col-reverse gap-4 sm:flex-row sm:gap-5` (already correct).
2. Confirm rail uses `gap-2.5` and `sm:flex-col` (already correct).
3. Tighten each pick tile so it is byte-identical to a Gallery thumb:
   - Keep `h-[76px] w-[76px] p-1.5 rounded-[10px]` and matching shadow.
   - Replace the empty-state stacked icon+label (which currently inflates the inner content) with a single small icon centered in the `bg-bg-warm` inner square so empty thumbs read at the same visual weight as filled ones.
   - Use `object-cover` (matches Gallery) instead of any contain/padding tweaks.
4. Move the `×N` latex count and the extra-styles dot row out of the inner image area so they sit as small chips on the thumb edge without changing the thumb's footprint — same pattern as Gallery's image counter chip.
5. Remove the rotate/tilt on empty slots so the rail height stays uniform; keep the subtle hover lift only (matches Gallery's calm thumbnail behavior).
6. Drop the per-tile `title` text-only tooltip in favor of an `aria-label` so spacing is purely visual.

No changes to the hero image side, no changes to `SteppedBouquetBuilder.tsx`, no changes to `Product.tsx` layout.

## Acceptance check

Side-by-side at 1336px and at 390px: a Your-picks rail and a Gallery rail (3 thumbs each) should overlay pixel-for-pixel on thumb size, gap, padding, ring offset, and column/row direction switch at the `sm` breakpoint.
