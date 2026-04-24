## Goal

Build the navigation header only — static, no functional search/cart/dropdowns yet — closely matching the reference (cream background, colorful playful logo, rounded green CTA, clean layout).

## What you'll see

A two-row header at the top of the home page:

**Top utility bar** (small text, light cream background, subtle bottom divider):
- Left: About Us · Contact Us · Delivery · Color Chart (with thin dividers)
- Right: Store Locations · 813-324-7325 · ♡ Wishlist · 👤 (account icon)

**Main nav row** (taller, same cream tone):
- Left: Colorful "PARTY PLANET" wordmark logo (multi-color letters with a small globe + stars accent — built as styled text so we don't need an image yet)
- Center-left: Rounded green pill button "☰ All Categories"
- Center: Large rounded search input with placeholder "Search for products" and a search icon on the right
- Right: "Balloon Menu" and "Balloon Book" text links
- Far right: Cart icon in a soft green circle with a red "1" badge

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ About | Contact | Delivery | Color Chart      Locations | Phone | ♡ | 👤    │
├──────────────────────────────────────────────────────────────────────────────┤
│  LOGO   [☰ All Categories] [ Search for products    🔍 ]  Menu  Book   🛒¹ │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Style details

- Background: warm cream (`#fcfbf8` family) via design tokens
- Accent green: muted sage for the All Categories pill and cart circle
- Rounded-full buttons and search input
- Logo letters use playful colors (red, orange, yellow, green, blue, purple) — rendered as styled `<span>`s so it's editable without an image
- Subtle 1px divider between the two rows

## Mobile behavior (static)

- Top utility bar hides on small screens
- Search collapses below the logo row
- Right-side text links (Balloon Menu / Book) hide; cart + account stay visible
- No hamburger menu wired up yet (per "static only")

## Technical details

- New file: `src/components/Header.tsx` containing both rows
- Update `src/pages/Index.tsx` to render `<Header />` at the top (replacing the placeholder)
- Update `src/index.css` design tokens to add cream background, sage green accent, and supporting colors as HSL variables; tweak `--background` to the cream so the page tone matches
- Use Lucide icons: `Menu`, `Search`, `Heart`, `User`, `ShoppingCart`, `MapPin`, `Phone`
- All colors via Tailwind tokens (no hardcoded hex in components)
- Links are `<a>` placeholders (`href="#"`) since nothing is wired

## Out of scope (next sections)

- Categories dropdown, mobile hamburger drawer, working search, cart drawer
- Hero, product grid, footer
- Shopify backend (skipped for now per your choice)
