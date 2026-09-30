# Apply uploaded shop category bar + dropdown styling

Use the two uploaded files as the new desktop category bar and dropdown.

## Changes
- Add `src/components/nav/GroupedShopNavBar.css` (copy of the uploaded CSS, scoped to `.pp-shop-nav`): warm off-white bar, soft purple hover, outlined "Balloon Book" + solid purple "Balloon Menu", rounded dropdown with soft shadow, refined search and tiles, focus rings.
- Replace `src/components/nav/GroupedShopNavBar.tsx` with the uploaded version. Differences from today:
  - Imports the new CSS and adds the `pp-shop-nav` class to the nav.
  - Slightly slower open (280ms) and content swap (220ms) animations.
  - Dropdown tagline becomes "Thoughtful details. Unforgettable celebrations."
  - Removes menu/menubar roles on the category buttons (they behave as disclosure buttons, which is more accurate for screen readers).

Nothing else in the header, mobile menu, or pages changes. I'll check the preview after applying.
