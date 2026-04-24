# Mobile & Tablet Responsiveness Pass

The site has three sections: Header, Hero (two banners + marquee), Popular Categories. Most responsive scaffolding exists but several details break or feel cramped on small screens. This plan tightens each section so it looks premium on iPhone SE (375px) up through desktop, with no horizontal scroll, no overlap, and tap-friendly targets.

## What gets changed

### 1. Header (`src/components/Header.tsx`)
- **Logo sizing on small phones (375–390px):** The two-line "PARTY PLANET" logo at `text-xl` plus hamburger + cart can crowd the row. Reduce default to a tighter size on the smallest screens and let it grow from `sm:` up.
- **Action buttons:** The duplicate "Account" icon in the right cluster has `hidden sm:flex … lg:hidden` which only shows it on tablets. Keep it but ensure spacing doesn't push the cart off-screen on 375px. Tighten gaps on mobile.
- **Mobile search row:** Currently shows below `md`. Confirm input height stays at 44px (tap target) and has proper horizontal padding so the search icon never overlaps placeholder text.
- **Sheet menu:** Already good. Verify the close button is 44×44 and links have `min-h-11` for tap targets. Add safe-area padding so it looks right on iPhone notch devices.
- **Top utility bar:** Already `hidden lg:block` — correct.

### 2. Hero (`src/components/Hero.tsx`)
- **Two banner cards:** Currently stack at `<md` (768px) and sit side-by-side from `md:` up. On tablets (768–1024px) the side-by-side layout makes each card very narrow with the overlay text ("Balloon Bouquets") competing with the Shop Now button. Switch to: stack on mobile AND small tablets (`<lg`), side-by-side only from `lg:` (1024px+). This gives each banner full width on iPad portrait.
- **Card heights:** Tune the responsive height ladder so the aspect ratio looks intentional at every width. Use `aspect-[16/10]` on mobile so the image always fills cleanly without cutoffs.
- **Balloon Bouquets text overlay:** On 375px the `text-3xl` italic "Balloon / Bouquets" headline can collide with the Shop Now button at the bottom. Move the headline higher (justify to top) and shrink one step on the smallest screens. Add `max-w-[60%]` so it never crosses into the balloon imagery.
- **Shop Now button:** Already 44px tall on mobile thanks to `py-2.5`. Confirm font size and padding read well at 375px.
- **Marquee strip:** Already responsive. Keep.

### 3. Popular Categories (`src/components/PopularCategories.tsx`)
- **Grid:** `grid-cols-2` on mobile is right. At 375px the two cards with `h-[120px]`, 72px icon + label can feel tight — icon and text can overlap horizontally. Reduce icon to 56px and tighten gap/padding on mobile, then scale back up from `sm:` and `md:`.
- **Tablet (768–1024px):** Already 4 cols at `md:`. That works for iPad landscape but iPad portrait (768px) makes 4 columns very narrow. Switch to 2 cols at `md`, 4 cols at `lg`.
- **Heading:** Tighten top margin on mobile.

### 4. Global / page wrappers
- **Index page:** Add `overflow-x-hidden` on the root to guarantee no horizontal scroll even if a child overflows.
- **Index.html viewport meta:** Verify `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` is present (needed for iOS safe areas).
- **Body / html:** Add `overflow-x-hidden` in `index.css` as a safety net.

## Breakpoint strategy

```text
default (≤639)  iPhone SE / small phones
sm  (≥640)      large phones landscape, small tablets
md  (≥768)      iPad portrait
lg  (≥1024)     iPad landscape, small laptops
xl  (≥1280)     desktop
2xl (≥1536)     large desktop
```

Key rule: any layout that goes from 1 column → 2 columns happens at `lg:` (not `md:`) for the hero banners, so iPad portrait gets a clean stacked layout.

## QA checklist (will verify after build)

- 375 × 667 (iPhone SE) — no horizontal scroll, header fits, hero stacks, categories 2-up
- 390 × 844 (iPhone 14) — same as above with more breathing room
- 430 × 932 (iPhone 14 Pro Max) — same
- 768 × 1024 (iPad portrait) — header has search inline, hero stacks, categories 2-up
- 1024 × 1366 (iPad landscape) — hero side-by-side, categories 4-up, top utility bar visible
- 1280+ — full desktop layout

For each: confirm no element overlap, all tap targets ≥ 44px, text readable, images cover without distortion, Shop Now buttons don't collide with title overlays.

## Files touched
- `src/components/Header.tsx`
- `src/components/Hero.tsx`
- `src/components/PopularCategories.tsx`
- `src/pages/Index.tsx`
- `src/index.css` (add `overflow-x: hidden` on html/body)
- `index.html` (verify viewport meta)
