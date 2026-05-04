## Fun, party-themed footer

Keep the existing premium card layout and content, but layer in playful party-store atmosphere with floating balloons, confetti, and colorful accents.

### What changes (single file: `src/components/Footer.tsx`)

1. **Confetti rainbow top border** — 1px gradient strip across the very top: rose → amber → party-green → sky → fuchsia.

2. **Floating balloons animation** — 7 CSS-animated balloons drifting up the full footer background (different sizes, colors, speeds, and start delays). Pure CSS keyframes (`@keyframes pp-float-up`), `pointer-events-none`, respects `prefers-reduced-motion`. Each balloon has a glossy radial-gradient with inset highlight + a thin string. Sits behind the card.

3. **Confetti dots layer** — 7 small colored rectangles tilted at random angles, scattered around the footer at low opacity for a "post-party" sprinkle effect.

4. **Card glow accents** — three soft blurred color blobs inside the card (rose top-left, party-green right, amber bottom) for a warm, festive depth.

5. **Brand block "Let's celebrate" pill** — small gradient chip with `PartyPopper` icon above the logo to set the tone.

6. **Sparkles around the oversized "Party Planet" wordmark** — three pulsing `Sparkles` icons in amber, rose, and green; wordmark gradient gets a subtle rose tint mixed in.

7. **Performance / a11y**
   - All decorative layers use `aria-hidden` and `pointer-events-none`.
   - Balloons use `transform`/`opacity` only (`will-change`), GPU-friendly.
   - `prefers-reduced-motion` disables the float animation.
   - No new dependencies; everything via Tailwind + a tiny inline `<style>` block for the keyframes.

### Not changed
- Link columns, contact tiles, dark "Visit our store" tile, payment badges, legal links, copyright — all kept identical.
- No newsletter (still removed, per earlier instruction).

```text
┌─────────── rainbow strip ───────────┐
│  🎈   🎈      🎈    🎈    🎈   🎈   │  ← floating balloons (bg)
│   ┌──────────── card ────────────┐  │
│   │ [Let's celebrate]  Logo      │  │
│   │ tagline · status · socials   │  │
│   │ Explore | Shop | Help        │  │
│   │ [email] [phone] [visit ▶]    │  │
│   │   ✨  Party Planet  ✨        │  │
│   ├──────────────────────────────┤  │
│   │ © · secure · legal           │  │
│   └──────────────────────────────┘  │
└─────────────────────────────────────┘
```
