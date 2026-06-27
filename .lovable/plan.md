# Redesign Mobile Menu — Shopify-Quality Drawer

Rebuild `src/components/nav/MobileNav.tsx` from scratch so the mobile drawer feels like a premium Shopify-quality store, matches the rest of the site (typography, ink/stone palette, hairline borders), and uses the real `<BrandLogo />` in the header instead of the placeholder italic "Party Planet" text.

## Scope

Only the mobile menu drawer (the sheet that slides in when the hamburger is tapped). No changes to the desktop nav, `MobileTabBar`, header search, or cart drawer.

## Problems with the current drawer

- Header uses a hand-typed italic "Party Planet" string with a missing serif font — does not match the site logo.
- Two competing controls in the header (`Browse` / `By Type | By Occasion` pill tabs + search) make the top heavy and confusing.
- Root level is a flat list of top categories with no visual hierarchy, no icons or imagery, no quick links.
- Sub-levels look identical to root — hard to know where you are.
- Sage-green hover/focus colors don't match the new ink + stone palette used elsewhere.
- No footer with account / store info / phone — every Shopify mobile drawer has this.

## New Structure

```text
┌─────────────────────────────────────────┐
│ [LOGO]                              [×] │  ← real BrandLogo
├─────────────────────────────────────────┤
│ 🔎  Search products…                    │  ← stone-filled pill
├─────────────────────────────────────────┤
│ SHOP                                    │  ← eyebrow
│  Balloons                          ›    │
│  Party Supplies                    ›    │
│  Costumes                          ›    │
│  Birthdays                         ›    │
│  Seasonal                          ›    │
│  Themes & Occasions                ›    │
│  Custom Printing                   ›    │
│                                         │
│ QUICK LINKS                             │
│  Custom Balloon Bouquets                │
│  Shop by Color                          │
│  All Products                           │
│                                         │
├─────────────────────────────────────────┤
│ 👤 Account     ❤ Wishlist               │
│ 📍 Store info  📞 (xxx) xxx-xxxx        │
└─────────────────────────────────────────┘
```

When a category is tapped, the panel slides in to the second level with the same structure: back row at top, parent name as title, child list below. "View all in {Category}" pinned at the top of every drilled level so people can jump straight to the listing.

## Visual System

- Background: white. Panel width: full-screen on phones, 420px on tablet.
- Eyebrow labels: 11px, uppercase, `tracking-[0.16em]`, `text-foreground/50`.
- Row: 56px tall, full-width, hairline divider `border-foreground/8`, 16px horizontal padding, `text-[15px]` medium weight ink, `›` chevron right in `text-foreground/35`.
- Tap state: `active:bg-foreground/[0.04]` (no hover effect needed on touch).
- Active route: leading 2px ink bar + bold weight.
- All sage-green colors removed; replaced with ink (`foreground`) + stone (`#F4F4F2`).
- Search input: 44px, stone-filled rounded-xl with leading search icon, ink placeholder at 50% opacity.
- Footer (sticky bottom): two-row grid with icon + label rows for Account, Wishlist, Store Locator, Phone. Background `#FAFAF8`, top hairline border.

## Header

- Replace the italic "Party Planet" string with `<BrandLogo size="default" />` (already imported in `Header.tsx`).
- Drill levels show a back button with chevron + previous label on the left, current category name centered (still using the site's font-display, not a missing serif).
- Close `×` button stays right-aligned with a 40px touch target.

## Removed

- `By Type | By Occasion` pill tab switcher — mode is collapsed to a single hierarchy (the existing `type` mode order).
- The placeholder `"Playfair Display"` inline style references (font isn't loaded).
- The whole `RootLevel` image/card grid block (we want a clean list, not image cards).
- Top-of-drawer search-results overlay state — keep search but route Enter to `/shop?q=…` instead of in-drawer flatten results, matching Shopify behavior. Live results stay as a small list under the input as today, but visually styled as 56px rows.

## Files to change

- `src/components/nav/MobileNav.tsx` — full rewrite of `MobileNav`, `MobileNavHeader`, `RootLevel`, `CategoryLevel`, `SearchResults`. Keep the exported `MobileNav` API and `trigger` prop signature unchanged so `Header.tsx` and the mobile tab bar keep working.
- No changes outside this file (logo, palette tokens, fonts already exist).

## Out of scope

- Desktop mega menu
- `MobileTabBar` bottom navigation
- Cart drawer
- Search backend / suggestions logic (we'll reuse the existing `flattenIn` filter)
- Adding new routes
