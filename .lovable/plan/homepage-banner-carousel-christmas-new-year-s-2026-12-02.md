# Homepage banner carousel: Christmas + New Year's

Replace the current Christmas shop picture (and the text under it) with a full-width two-slide banner styled like your reference. Text and a button sit on the left, and real products sit on a clean studio set on the right. Arrows and pill-shaped dots sit centered underneath.

## Slides

```text
┌──────────────────────────────────────────────────────────────┐
│  PARTY PLANET BRANDON                     [real products on   │
│  Christmas,                                a clean evergreen  │
│  wrapped up.                               & gold set]        │
│  Santa suits, Grinch & holiday balloons                       │
│  [Shop Christmas]  Customize a bouquet                        │
└──────────────────────────────────────────────────────────────┘
                       ‹   ▬▬  •   ›
```

1. **Christmas**: evergreen and gold studio set. Products: Men's Deluxe Grinch Costume, 29" Grinch Stole Christmas Balloon, a Santa suit and a reindeer foil balloon. Buttons: "Shop Christmas" (/shop/seasonal/christmas-seasonal) and "Customize a bouquet".
2. **New Year's**: black, champagne and gold studio set. Products: 34" 2027 Mylar Balloon package, 60" Bubbly Champagne Bottle balloon, Happy New Year Blowouts (black and gold) and the Metallic Happy New Year Fringe Banner. Button: "Shop New Year's" (/shop/seasonal/new-years).

Headlines are placeholders until you approve or change them.

## Images
- Each product comes from its real catalog photo. Its white background is cut away, so the product itself is unchanged.
- Each slide gets an empty, clean studio background (podium, soft light, seasonal colors), made with no products in it. The real products are then placed onto it with soft shadows.
- There is one wide version for desktop and one taller version for phones. On phones the products sit on top and the text below, so nothing important is cut off.
- I check every slide at full size before showing it to you.

## Motion
- Slides change with a liquid crossfade: the outgoing slide fades and blurs slightly while the new one rises in from a gentle zoom. The text slides up in a short cascade.
- It changes automatically every 7 seconds. It pauses on hover, while the tab is hidden and when a shopper taps it. Arrows, dots and swiping on phones all work.
- Visitors who prefer reduced motion get an instant switch and no auto-play.

## Technical details
- New `src/components/home/HeroCarousel.tsx` plus a slide config in `src/config/home-hero-slides.ts`. It replaces `ChristmasSceneHero` inside `Hero.tsx` during the Christmas season; off-season behaviour stays as it is.
- Slides are stacked absolutely in a box with a fixed aspect ratio, and only opacity, transform and filter animate, so nothing shifts on the page. The first slide image loads first; the second loads after the page settles.
- Product cutouts are made with background removal, composed with Pillow onto the generated backdrops, exported as WebP at 1920 and 960 wide (plus a phone version) and uploaded as CDN assets.
- Update the AGENTS.md rule about the single Christmas hero image to describe the carousel.
