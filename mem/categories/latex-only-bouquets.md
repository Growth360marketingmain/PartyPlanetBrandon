---
name: Latex-only bouquets (#15–#22)
description: 8 latex-only bouquet SKUs use SteppedBouquetBuilder with topper_count=0, star_count=0, per-SKU latex_count, treatment required, bag auto-included, pickup only.
type: feature
---
Products (woo_id → latex_count):
- 67431 #15 Table Bouquet D → 3
- 67439 #16 Floor Bouquet D → 4
- 67443 #17 Table Bouquet C → 5
- 67441 #18 Table Bouquet A → 6
- 67433 #19 Floor Bouquet C → 7
- 67437 #20 Floor Bouquet A → 10
- 67435 #21 Floor Bouquet B → 11
- 66051 #22 Standard Dozen Latex Balloon Deal → 12

Rules (all 8, defined in src/lib/bouquet-rules.ts as LOCKED_RULES via makeLatexOnlyBouquetRule):
- Latex only — no topper, no star, no mylar, no number balloons
- Max 3 latex colors; quantities must sum exactly to latex_count
- Weight required (1 pick, category `balloon-weights`)
- Transport bag included automatically (bag_woo_product_id=53445)
- Treatment step required: "No Treatment" or "Add Hi-Float Treatment" ($0.60/balloon)
- Pickup only (fulfillment_modes=["pickup"], require_local_only=true) — matches the no-local-delivery core rule
- Latex color palette + latex_woo_ids + weight_woo_ids reused from STANDARD_BOUQUET_RULE