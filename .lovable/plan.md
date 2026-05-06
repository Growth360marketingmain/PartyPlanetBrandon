## Goal

Replace the fixed product photo in `BouquetPreview` with a **template + slot compositor**: a base bouquet image stays fixed, and the customer's selected balloon images are layered into pre-defined slots (position, size, rotation, z-index, optional clip shape). Reusable across multiple bouquet templates.

## Architecture

```text
bouquet_template (DB)
  ├─ base_image_url        (transparent bouquet skeleton/strings)
  ├─ canvas_w, canvas_h    (reference resolution, e.g. 1000×1000)
  └─ slots: BouquetSlot[]
        ├─ key             (e.g. "topper", "latex_1" … "latex_5", "weight")
        ├─ accepts         ("topper" | "latex" | "weight" | "foil_side")
        ├─ x, y            (center, in canvas coords)
        ├─ w, h            (slot box)
        ├─ rotation        (deg)
        ├─ z_index
        └─ clip_shape      ("circle" | "ellipse" | "rounded" | null)
```

Renderer = absolutely-positioned `<img>` layers on a fixed-aspect square. Coordinates are stored in canvas units and converted to `%` so the preview is fully responsive without canvas/Konva.

## Database

New migration:

1. `bouquet_templates`
   - `id uuid pk`, `slug text unique`, `name text`
   - `base_image_url text not null`
   - `canvas_w int default 1000`, `canvas_h int default 1000`
   - `created_at`, `updated_at`
2. `bouquet_template_slots`
   - `id uuid pk`, `template_id uuid fk`, `slot_key text`
   - `accepts text not null` (`'topper'|'latex'|'weight'|'foil_side'`)
   - `x int`, `y int`, `w int`, `h int`, `rotation float default 0`
   - `z_index int default 0`, `clip_shape text` nullable
   - `position int` (slot order for assigning latex picks)
3. Add `template_slug text` (nullable) to `bouquet_rules` so each bouquet can opt into a template. When null, fall back to today's hero photo behavior.

RLS: public `select`, admin `all` (mirrors existing `bouquet_rules` policy).

Seed: insert one template `standard-bouquet-1` matching Bouquet #1's stock photo (1 topper top-center, 5 latex in a fan, 1 weight bottom). Real coordinates can be tuned in the admin editor.

## Code

### New files

- `src/lib/bouquet-template.ts`
  - `BouquetTemplate`, `BouquetSlot` types
  - `useBouquetTemplate(slug)` hook (cached fetch)
  - `assignSelectionToSlots(template, selection)` → returns `Array<{slot, assetUrl, assetName}>` by mapping the customer's `SteppedSelection` to slots: topper → first `topper` slot, latex picks fill `latex` slots in order (expanding by quantity, capped by available slots), weight → first `weight` slot.

- `src/components/shop/pdp/BouquetTemplatePreview.tsx`
  - Reusable compositor.
  - Renders a square stage with the `base_image_url`.
  - For each filled slot, renders an `<img>` with:
    - `position: absolute`
    - `left/top/width/height` in `%` derived from `slot.x|y|w|h ÷ canvas_w|h`
    - `transform: translate(-50%, -50%) rotate(Xdeg)`
    - `z-index: slot.z_index`
    - `clip-path` for circle/ellipse/rounded variants
    - `object-fit: contain`
  - Empty slots render a faint dashed circle as a hint.

### Edits

- `src/components/shop/pdp/BouquetPreview.tsx`
  - If `template` is provided, render `<BouquetTemplatePreview … />` as the hero in place of the static image. Keep the "Your picks" thumbnail rail unchanged.

- `src/pages/Product.tsx`
  - When `bouquetRule.product_slug` exists, call `useBouquetTemplate(rule.template_slug)`. Pass `template` and selection into `BouquetPreview`.

### Admin (minimal v1)

- `src/pages/admin/Bouquets.tsx`
  - Add a "Template" panel per bouquet:
    - Pick template slug (or "None — use product photo").
    - Inline JSON editor for the template's slots (slot_key, accepts, x, y, w, h, rotation, z_index, clip_shape).
    - Live preview using `BouquetTemplatePreview` with sample assets so the admin can position slots visually before saving.
  - Save/reset buttons, write through `bouquet_templates` + `bouquet_template_slots`.

A drag-to-position editor is out of scope for v1; numeric inputs + live preview is enough.

## Asset expectations

Balloon products already have transparent product images in WooCommerce. The renderer uses those URLs directly — no new asset library required for v1. If a balloon image has a background, it will look square inside its slot; we document that asset cleanup is an admin responsibility.

## Out of scope (v1)

- Drag-and-drop slot positioning UI
- Freeform balloon resizing by the customer
- AI image generation
- Per-slot color tinting

## Acceptance

- A bouquet with a template renders the base image plus exactly the picked balloon images in their slots, updating live as the customer changes selections in `SteppedBouquetBuilder`.
- A bouquet without a template renders the existing product photo (no regression).
- Adding a second template (e.g. Bouquet #2) requires only inserting one DB row + slot rows — no code changes.
