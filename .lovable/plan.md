
# Mega Menu Polish — Desktop `GroupedShopNavBar`

Scope: `src/components/nav/GroupedShopNavBar.tsx` only. No changes to menu categories, links, header layout, mobile nav, branding, colors, or Header.tsx structure.

## What's wrong today

- **Scroll lock adds `padding-right` to `body`** when the menu opens. That is itself a layout shift — the whole page nudges left as the scrollbar is compensated. Violates "prevent layout shifts when the menu opens."
- **14 px gap between trigger and panel** with no visual/hover bridge. Diagonal cursor moves fall between trigger and panel, triggering the 180 ms close timer.
- **Timing inconsistent with the spec.** Open uses 320 ms `cubic-bezier(0.16,1,0.3,1)`, close uses 180 ms `cubic-bezier(0.4,0,0.2,1)`. Requested: ~220 ms both ways, `cubic-bezier(0.22,1,0.36,1)`.
- **Content between hubs isn't cross‑faded.** Switching hubs swaps the whole `HubPanelBody`, which re-mounts search + tile staggered-fade animations and re-focuses the search field on every hover — causes visible "reset" between tabs.
- **Autofocus of the in‑panel search input on every hub change** steals focus, scrolls the page, and can dismiss native browser autofill/other UI. Feels jumpy.
- **Per‑tile staggered `animate-fade-in` (up to ~260 ms)** replays every time you switch hubs, which is what reads as "flicker/rebuild."
- **`prefers-reduced-motion` is not respected.**
- **Caret arrow + `-ml-[7px]` offset** shifts when hubs switch; caret position animates via `left`, which is a layout property. Minor but noticeable.
- Open/close animation is applied to the whole panel including the caret, so during the fade there is a moment where nothing bridges the trigger and the panel — makes fast diagonal moves close it.

## Approach

Keep the current visual design and structure. Change only the interaction layer and the transition primitives.

### 1. Central open state + single timer pair (already the shape, tighten it)

- Keep one `openSlug` + one `openTimer` + one `closeTimer` at the `GroupedShopNavBar` level. No per‑submenu timers.
- Constants:
  - `OPEN_DELAY = 60ms` (hover intent)
  - `CLOSE_DELAY = 140ms` (bridge grace)
  - `TRANSITION_MS = 220ms`
  - `EASE = "cubic-bezier(0.22, 1, 0.36, 1)"`
- Moving between triggers while another is open should **switch instantly** (no close/reopen): if `openSlug` is already non‑null and the user hovers a new trigger, call `openMenu(newSlug)` immediately (no OPEN_DELAY). The panel stays mounted and its content cross‑fades.

### 2. Kill the hover‑bridge gap

- Reduce visible offset from 14 px to 6 px.
- Add an invisible bridge strip (`::before` on the panel or a sibling absolutely‑positioned div) that spans from the panel's top edge up to and slightly past the trigger row, with `pointer-events: auto`. Only present while `isOpen`. This eliminates the dead zone that currently closes the menu on diagonal cursor paths.
- Reposition the caret so it sits flush against the panel edge and doesn't animate its `left` — use `transform: translateX()` instead so it's GPU‑only.

### 3. Panel transition matches the brief

Panel styles become exactly:

```
opacity: isOpen ? 1 : 0;
visibility: isOpen ? 'visible' : 'hidden';
pointer-events: isOpen ? 'auto' : 'none';
transform: isOpen ? 'translateY(0)' : 'translateY(-8px)';
transition:
  opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
  transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
  visibility 220ms;
```

Panel stays **mounted at all times** so the browser can transition `visibility` and doesn't remount subtree state. `will-change: opacity, transform` only while open.

### 4. Cross‑fade content between hubs, don't remount

- Introduce a small `HubContent` inner wrapper keyed by `hub.slug` inside `HubPanelBody`.
- Track a `displayedHub` state that lags `openHub`: when `openHub` changes, fade the current content out (120 ms), swap `displayedHub`, fade in (140 ms). Both use the same easing. Panel outer frame does not move.
- Remove the per‑tile `animate-fade-in` stagger (or gate it behind first‑ever open of that hub via a `Set<string>` of seen slugs). This is what makes tabs feel like they "rebuild."
- Remove the auto‑focus of the search input on hub change. Keep focus management only when the user opens the menu via keyboard (`ArrowDown` / `Enter` / `Space`) — then focus the first interactive element inside the panel, not the search input.

### 5. Stable container height (no jumping)

- Give the panel a minimum height (e.g. `min-h-[420px]`) sized to typical content so short categories don't collapse the frame.
- When content swaps, animate the panel's `height` with `ResizeObserver` + a single `transition: height 220ms ...` on an inner wrapper — but only if the delta > ~24 px. Small deltas snap. This avoids the "grow/shrink jitter" between similarly sized hubs while still handling one very tall hub gracefully.

### 6. Remove scroll‑lock side effects

- Drop the `document.body` overflow + padding‑right compensation entirely. It causes a visible page shift when the menu opens and again when it closes.
- Replace with: panel's own `overflow-y: auto` (already present) plus `overscroll-behavior: contain` (already present). The full‑viewport scrim behind the panel already prevents accidental interactions.
- Keep the fixed scrim, but on pointer‑down anywhere on it (outside the panel), close the menu. Currently the scrim is `pointer-events: none` — leaving that is fine because the global `pointerdown` listener already closes on outside click.

### 7. Reposition on scroll + resize

- Since we're removing scroll lock, add `window.scroll` (passive) listener while open to keep `top` and `left` in sync with the trigger. Use `requestAnimationFrame` throttling so we don't rerender each scroll tick.
- Continue to reposition on `resize`.

### 8. Accessibility + reduced motion

- Preserve current keyboard behavior (arrows across triggers, Escape closes and refocuses trigger, `aria-expanded`, `aria-controls`, `aria-haspopup`).
- Add a `prefers-reduced-motion: reduce` check via `matchMedia`. When reduced‑motion is on:
  - `TRANSITION_MS = 0`
  - No `translateY` — only opacity + visibility toggles.
  - No stagger, no height transition, no cross‑fade delay — swap immediately.
- Ensure `visibility: hidden` while closed so the panel is out of the tab order.

### 9. Cleanup

- Remove the tile stagger delays (`animationDelay`) and the `animate-fade-in` class from tiles (they'll be inside the cross‑faded wrapper instead).
- Remove `will-change` when the menu is closed to save GPU memory.
- Remove the body `overflow` effect block entirely.
- Delete the `mouseleave` on the outer `<nav>` scheduling a close — rely on the panel's own `onMouseLeave` and the bridge to handle it. This removes one source of "trigger loses hover for 1 frame → close scheduled → panel takes over → cancel" race.
- Confirm no other component (Header.tsx, MobileNav.tsx) references removed helpers.

## Files to edit

- `src/components/nav/GroupedShopNavBar.tsx` — all changes.
- No CSS / Tailwind config / other components touched.

## Manual QA checklist (after build)

- Fast horizontal sweep across all top hubs — panel stays mounted, content cross‑fades, no flicker.
- Diagonal cursor from trigger down‑right into panel — panel does not close.
- Leave panel, immediately return within ~140 ms — no close.
- Scroll page while open — panel stays anchored below the trigger, does not detach.
- Open near right edge of a 1280 px viewport — panel clamps inside viewport, caret still points at trigger.
- Repeated open/close spam — no stuck panels, no leaked timers.
- Keyboard: `Tab` to trigger, `Enter` opens, `Escape` closes and returns focus to trigger, arrow keys move between triggers.
- Reduced‑motion enabled in OS — no transforms, instant show/hide.
- Mobile widths (`<lg`) — nothing changes, `MobileNav` still owns nav.
- Body has no residual `overflow: hidden` or `padding-right` after closing.
