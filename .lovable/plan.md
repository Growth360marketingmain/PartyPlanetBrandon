## Plan

Redesign the right-side balloon bouquet card so the artwork is built for the card instead of fighting it. The main fix is to stop relying on a text-heavy image composition that has to survive `object-cover` cropping. I’ll create a cleaner full-bleed bouquet visual with safe composition, then move any important text treatment into the React layout so the card can fill edge-to-edge without cutting off content.

### What I’ll change
1. Replace `hero-balloons.jpg` with a new bouquet-focused graphic designed specifically for the card’s aspect ratio and crop behavior.
2. Refactor the balloon card in `src/components/Hero.tsx` so the image is treated as background art and the visible messaging sits in HTML/CSS instead of being baked into the image.
3. Adjust the right card layout so it visually matches the graduation card quality while still feeling slightly smaller/lighter, as requested.
4. Fine-tune sizing, focal point, padding, and overlay balance so the image fills the card with no random empty bands and no important content cut off.
5. Verify the hero row at the current desktop viewport and common smaller breakpoints to ensure the bouquet card stays clean and proportionate.

### Design direction
- Use a more premium bouquet composition: fewer fragile edge details, stronger central silhouette, richer lighting/background depth.
- Remove embedded text from the asset so cropping is no longer a problem.
- Keep the artwork “full-bleed” and let the button/copy live in the component where spacing can be controlled precisely.
- Preserve the graduation banner size; only refine the balloon card so the pair feels balanced.

### Technical details
- File to update: `src/components/Hero.tsx`
- Asset to regenerate: `src/assets/hero-balloons.jpg`
- Likely implementation approach:
  - keep the card container dimensions as-is
  - use `object-cover` for true edge-to-edge fill
  - generate the new artwork with safe focal framing for the existing card ratio
  - add a subtle overlay/content block in the card rather than relying on image text
  - adjust `object-position` only if needed after preview verification

### Acceptance criteria
- The balloon card fills the entire card area.
- No important part of the bouquet graphic is cropped awkwardly.
- No visible dead space or unintended padding bands appear inside the card.
- The card looks more polished than the current version and feels intentionally designed for that slot.
- The graduation card remains at its current size and prominence.

Approve this plan and I’ll implement the redesign.