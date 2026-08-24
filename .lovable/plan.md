# Halloween Homepage Takeover

A full seasonal takeover of the homepage — dark spooky palette, themed copy, animated effects, and a live countdown — that automatically turns itself off after Halloween night and restores the normal homepage.

## Seasonal switch

- A single `useHalloweenSeason()` helper decides whether the theme is active: on from now through **Oct 31, 11:59 PM Eastern**, off automatically after that.
- A dev override (`?halloween=1` / `?halloween=0`) so you can preview it on or off any time.
- Only the homepage is themed. Header, footer, product pages, cart, and checkout stay exactly as they are.

## Visual takeover (homepage only)

- Dark "haunted night" surface behind the homepage sections: deep ink/aubergine background with pumpkin-orange and toxic-purple accents, replacing the light background while the theme is on.
- Section headings ("Latex Balloons", "Balloon Bouquets", etc.) get spooky treatment — orange glow accents and a hand-lettered display feel using the existing display font.
- Promo cards (the two banners) restyled to the Halloween palette with orange/purple glow instead of sage/blue.
- Product cards and grids keep their current structure and readability — only the surrounding surfaces and accents change, so prices, badges, and buttons stay clearly legible.

## Effects

1. **Countdown banner** — a live "X days, Y hours to Halloween" strip at the top of the homepage with a Shop Halloween CTA. Flips to a "Happy Halloween" message on Oct 31, then disappears.
2. **Floating ghosts and bats** — a few drifting silhouettes in section backgrounds, slow and subtle, behind content and non-interactive.
3. **Cobwebs and falling leaves** — corner cobweb SVGs on hero/promo cards plus gently falling leaves/bats over the page background.
4. **Glow, flicker, and fog** — jack-o'-lantern glow behind the hero, a soft candle-flicker on accent text, and a slow fog drift band low on the page.

All effects respect `prefers-reduced-motion` (they render static, no animation), sit behind content with `pointer-events-none`, and are capped in count so mobile stays smooth.

## Technical notes

- New `src/lib/season/halloween.ts` with the date-window hook + override.
- New `src/components/halloween/` with `HalloweenCountdownBar.tsx`, `SpookyBackdrop.tsx` (ghosts/bats/fog/leaves canvas-free SVG layers), and `Cobweb.tsx`.
- Halloween tokens added to `src/index.css` under a `.theme-halloween` scope (`--hw-bg`, `--hw-orange`, `--hw-purple`, glow shadows, keyframes for drift/flicker/fog/fall). No hardcoded hex in components.
- `src/pages/Index.tsx` conditionally applies the `theme-halloween` class and renders the countdown + backdrop; existing section components read the scoped tokens so their markup is untouched where possible.
- `PromoBanners.tsx` and `Hero.tsx` get seasonal variants driven by the same tokens.
- Effects are lazy-loaded with the existing `Suspense` pattern so they don't affect initial load / LCP.
