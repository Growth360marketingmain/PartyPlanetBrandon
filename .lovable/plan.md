## Premium Logo Redesign

Goal: elevate the "PARTY PLANET" wordmark from a flat shadowed text-stack into a refined, premium brand mark — while preserving the playful multi-color identity users already associate with the brand.

### What's there today
- Two stacked rows of letters ("PARTY" / "PLANET") in `Inter` extrabold
- Each letter a different bright primary color
- Hard 2px offset drop-shadow giving a "kids' party" sticker feel
- Same component duplicated in `Header.tsx` and `Footer.tsx`

### Visual direction (premium)
- Switch the wordmark to the editorial display serif `Fraunces` (already loaded) for a boutique, grown-up feel — think Aesop / Glossier energy
- Tighten letter spacing, drop the chunky hard shadow, replace with a soft brand-tinted glow
- Refine the playful color story: keep multi-color letters but use the slightly muted token palette already in `--logo-*` HSL vars rather than max saturation
- Add a small "planet" orbital mark — a thin sage-tinted ellipse arcing through the wordmark — as a quiet brand glyph that justifies the name
- Sub-tagline: small uppercase eyebrow ("Celebrations · Est. Tampa") under the wordmark on desktop, hidden on mobile
- Subtle hover: gentle 1px lift + orbit ring rotates 8°

### Implementation

1. **Create `src/components/brand/BrandLogo.tsx`** — single source of truth
   - Props: `size` ("sm" | "default" | "lg"), `withTagline` (bool), `variant` ("light" | "dark") for footer
   - Markup: inline SVG wordmark + orbit ellipse, so it scales crisply and avoids the heavy text-shadow trick
   - Letters as `<text>` spans inside the SVG using `font-display` (Fraunces 700, optical size 96)
   - Each letter colored via `fill="hsl(var(--logo-*))"`
   - Thin orbit: `<ellipse>` stroked at 1.25px in `hsl(var(--sage) / 0.55)`, rotated -12°, passing behind the letters via SVG layer order
   - Soft glow via `<filter>` with a low-opacity gaussian blur in brand sage — subtle, premium, no hard offset

2. **Refactor `src/components/Header.tsx`**
   - Remove the inline `Logo` component + `logoLetters` / `planetLetters` arrays
   - Replace with `<BrandLogo size="default" withTagline />` desktop, `<BrandLogo size="sm" />` in the mobile sheet

3. **Refactor `src/components/Footer.tsx`**
   - Remove the duplicated arrays + inline render
   - Use `<BrandLogo size="lg" variant="dark" withTagline />` in the footer brand column

4. **Optional polish in `src/index.css`**
   - Add a `.brand-orbit` keyframe (very slow 30s rotate) for the orbit ellipse — respects `prefers-reduced-motion`

### Technical notes
- Pure SVG, no new dependencies
- All colors stay HSL token-driven so future rebrands change in one place
- Tagline uses the existing `.eyebrow` utility already defined in `index.css`
- File touch list:
  - new: `src/components/brand/BrandLogo.tsx`
  - edit: `src/components/Header.tsx` (drop inline Logo)
  - edit: `src/components/Footer.tsx` (drop inline logo arrays)
  - edit: `src/index.css` (add `brand-orbit` keyframe)

### Out of scope
- No favicon change (ask separately if you want a matching favicon generated)
- No change to logo color tokens themselves — only how they're rendered