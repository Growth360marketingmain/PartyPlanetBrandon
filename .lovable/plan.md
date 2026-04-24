## Goal
Add a "Popular Categories" section directly below the Hero on the home page, matching the style in the reference: a heading with a horizontal row of clean white cards, each containing a colorful flat icon on the left and the category name on the right.

## Reference layout
```text
Popular Categories

[ 🎈  Balloons ]   [ 🎓  Graduation ]   [ 🍴  Shop By Color ]   [ 🎄  Seasonal ]
```

Cards are wide pill-rounded white tiles with subtle shadow, icon left-aligned, label centered in the remaining space.

## Categories (initial set, matching the reference)
1. Balloons
2. Graduation
3. Shop By Color
4. Seasonal

Each links to `#` for now (placeholder).

## Component design
Create `src/components/PopularCategories.tsx`:

- Section wrapper: same max-width container and horizontal padding as Hero (`max-w-[1450px] px-4 md:px-6`), vertical padding `py-8 md:py-10`.
- Heading: `Popular Categories`, bold, `text-[22px] md:text-[26px]`, foreground color, mb-5.
- Grid: `grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5`.
- Card (anchor element):
  - White background, `rounded-[12px]`, `ring-1 ring-black/[0.06]`, soft shadow matching PromoCard's resting shadow.
  - Height ~120px, flex row, items-center, `px-5 gap-4`.
  - Icon area: 72×72 flat colored icon on the left.
  - Label: centered in remaining space, `text-[15px] font-medium text-foreground`.
  - Hover: `-translate-y-0.5`, ring tint to `sage/30`, deeper shadow, icon `scale-[1.05]` — reuse same easing/duration tokens as PromoCard for consistency.

## Icons
Generate four flat colorful illustration icons (transparent or pure-white background, 1:1, ~512px) and save to `src/assets/`:
- `cat-balloons.png` — bouquet of red, yellow, blue balloons with strings
- `cat-graduation.png` — student in cap & gown, friendly flat style
- `cat-color.png` — yellow fork and spoon (represents party tableware / shop by color)
- `cat-seasonal.png` — green Christmas wreath with red bow and ornaments

Style note for all four: flat vector illustration, bold outlines, vibrant primary colors, matching visual weight, centered composition, transparent background. They should feel like a cohesive set.

## Wiring
- Import the new component in `src/pages/Index.tsx` and render it inside `<main>` directly below `<Hero />`.

## Files to change
- New: `src/components/PopularCategories.tsx`
- New assets: `src/assets/cat-balloons.png`, `cat-graduation.png`, `cat-color.png`, `cat-seasonal.png`
- Edit: `src/pages/Index.tsx` (add import + render)

## Result
A clean, premium "Popular Categories" row below the hero that visually echoes the reference, uses the existing design tokens, and stays consistent with the hover/animation language of the promo cards above.
