# Mobile Shop Experience Rebuild

Rebuild the mobile shopping flow as a dedicated mobile-first layout (not a shrunk desktop). Desktop stays untouched.

## Scope

All `/shop/*` routes: department landing, category, subcategory, search, Shop by Color, theme, seasonal. Frontend only — no Woo/data changes.

## What ships

### 1. Mobile chrome (Header + announcement)
- New `MobileAnnouncementBar`: "Need it today? Shop online and pick up in store."
- Compact sticky mobile header: menu • centered logo • search icon • cart icon.
- Header collapses on scroll-down, reappears on scroll-up.

### 2. Sticky search + department chips
- Full-width search input under header, opens `LiveSearch` overlay on focus.
- Horizontal pill rail of departments (Balloons, Party Supplies, Tableware, Costumes, Seasonal, Themes, Shop by Color). Active chip highlighted, swipe-scroll, snap.

### 3. Category page header (mobile)
- Title, 1-line description, product count, then `QuickLinksRail` of subcategories. Compact, no hero image on small screens.

### 4. Toolbar + Filter drawer
- Replace mobile sidebar entirely. Sticky toolbar: product count • Sort button • Filter button (badge with active count).
- Filter button opens a bottom sheet (`Drawer` from vaul/shadcn) with category-specific groups, sticky footer: `Clear all` / `Show N products`.
- Active filter chips row above grid, each removable, with `Clear all`.

### 5. Product grid + cards
- Strict 2-column grid on mobile, `gap-3`, `px-4` page padding.
- New `MobileProductCard`: 1:1 image, name max 2 lines, price, optional stock note ("In stock" / "Only N left"), full-width button — "Add" for simple, "Choose options" for variable/inflation-required.
- Drop empty star ratings, drop category chips, drop long descriptions on mobile.
- Skeleton cards while loading.

### 6. Add-to-cart feedback
- Replace silent add with a slide-up `MiniCartToast` (sonner custom component): "Added to cart — {name}" with `View cart` / `Checkout`.
- Persistent sticky cart pill when cart has items and user is on shop pages: `Cart · N items · $X.XX` → opens cart drawer.

### 7. Sticky bottom navigation
- New `MobileBottomNav`: Home • Shop • Search • Cart (badge) • More.
- Hidden on checkout. Account for safe-area inset. Body padding-bottom adjusted.

### 8. Spacing + visual polish
- Page padding 16px, section gap 24px, card gap 12px, radius 16px, tap targets ≥44px.
- Consistent image aspect, soft shadows, smooth transitions.

## Files

**New**
- `src/components/mobile/MobileAnnouncementBar.tsx`
- `src/components/mobile/MobileShopHeader.tsx`
- `src/components/mobile/MobileDepartmentChips.tsx`
- `src/components/mobile/MobileShopToolbar.tsx`
- `src/components/mobile/MobileFilterDrawer.tsx` (wraps existing facet logic)
- `src/components/mobile/ActiveFilterChips.tsx`
- `src/components/mobile/MobileProductCard.tsx`
- `src/components/mobile/MobileBottomNav.tsx`
- `src/components/mobile/MiniCartToast.tsx`
- `src/components/mobile/StickyCartPill.tsx`

**Modified**
- `src/pages/Shop.tsx` — branch on `useIsMobile()` to render mobile layout.
- `src/components/Header.tsx` — swap to `MobileShopHeader` on mobile.
- `src/App.tsx` (or layout root) — mount `MobileBottomNav`, body padding.
- `src/lib/woo/cart-store.tsx` — fire `MiniCartToast` on add.
- `src/components/shop/ProductImage.tsx` — already lazy, confirm 1:1 on mobile cards.

## Technical notes

- Reuse existing `useIsMobile`, `useHydratedCatalog`, `category-facets` edge function, `useDbProducts` — no new endpoints.
- Filter drawer uses shadcn `Drawer` (vaul) for native bottom-sheet feel.
- Sticky elements use `position: sticky` with proper `top`/`bottom` offsets to stack: announcement → header → search → chips → toolbar.
- Bottom nav uses `env(safe-area-inset-bottom)`.
- All new components are mobile-only (`md:hidden`); desktop continues to render the current layout unchanged.
- No business-logic changes: bouquet fulfillment rules, inflation selector, latex rules, delivery ZIP — all preserved.

## Out of scope
- Desktop layout changes.
- New filters or taxonomy work.
- Checkout/payment changes.
- PDP redesign (only the card on grid is touched).

## Rollout
Ship in one pass since components are isolated behind `md:hidden`. Verify with Playwright at 390×844 across: dept landing, subcategory, search, filter drawer open, add-to-cart toast.