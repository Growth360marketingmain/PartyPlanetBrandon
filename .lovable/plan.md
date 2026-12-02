# Product page redesign (all products except bouquets)

Match the reference look: big clean photo on the left with a thumbnail column, a calm white buying column on the right, bold modern type, generous spacing and soft motion. Bouquet pages keep their current builder layout.

## What shoppers will see

```text
Home / Category / Product name
+------+-------------------------+   Product Name (large, bold)
| thumb|                         |   Brand: X  |  Category: Y (underlined links)
| thumb|     main photo          |   $12.99 (large, bold)
| thumb|   (soft grey panel,     |   ✓ fact  ✓ fact  ✓ fact
|      |    rounded corners)     |   ● In stock (12)  (green dot)
+------+-------------------------+   Short description
                                     Size: Medium   [chip] [chip] (pill buttons)
Description              [ - ]       [- 1 +]  [   Add to cart   ] (light pill)
---------------------------------    [        Buy it now        ] (navy pill)
text...                              🚚 Ships or pickup line
| Brand    | value |  (striped)      ↺ All sales final / return line
| Size     | value |                 [ Pickup at Brandon store  > ] card
Product details          [ + ]       You may also like (3 small cards)
Shipping & pickup        [ + ]       Share: (f) (x) (p)
Secure payment box (card badges)
                         sticky mini bar: photo · name · price · [Add]
```

- Thumbnails stacked vertically on the left (horizontal row on phones), photo kept contained so small accessories never look blown up.
- Title, price and option labels in a heavier, tighter typeface; quiet grey secondary text.
- Options become rounded pill chips (selected = solid navy); colour swatches as small squares.
- Quantity stepper as a rounded pill beside a full-width Add to cart; Buy it now as a solid navy pill underneath (goes straight to checkout with this item).
- Description, specifications (striped table from real catalog fields only), details and shipping/pickup in large open accordions under the photo with +/− icons.
- Pickup card shows "Pickup available at 939 Oakfield Dr, Brandon" using existing fulfillment rules.
- Secure payment box lists only methods checkout really accepts.
- Small "You may also like" row in the right column, plus share buttons.
- Sticky mini bar (photo, name, price, Add) slides in bottom-right once the main button scrolls away.
- Animations: gentle fade/slide-up on load, smooth accordion open, soft thumbnail crossfade, button press feedback; all off for reduced-motion users.

## Kept exactly as today
- Mylar inflation selector with no default, latex bag rules, final-sale notes, fees, delivery/shipping restrictions, cart logic and prices.
- No made-up claims (no "free returns", no fake offers or fake stock counts — stock count only when the catalog has one).

## Technical details
- Scope: src/pages/Product.tsx non-bouquet branch (skip when isBouquetCategory / isCustomBouquet).
- Restyle in src/components/shop/pdp: Gallery (vertical thumbs), VariantSelector/VariationPicker (pill chips), QuantityStepper, PdpAddToCartButton (+ new Buy it now using existing add-to-cart then navigate to /checkout), ProductInfoAccordion + SpecTable (striped), PdpStickyBar (floating card), PaymentBadges, SimilarProducts (compact 3-up variant).
- New scoped tokens in index.css (--pdp-*), semantic colours only; motion via CSS transitions with prefers-reduced-motion.
- Update AGENTS.md PDP rule; verify desktop/laptop/phone with Playwright on a regular, a mylar and a latex product; existing tests must pass.
