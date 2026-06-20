# WooCommerce Cleanup Checklist

Sequence-ordered. The Lovable storefront is already prepped for the new 10-hub structure (Balloons, Balloon Bouquets, Party Supplies, Custom Printing, Costumes, Holidays & Seasonal, Themes & Occasions, Graduation, Birthday, Party Rentals, Sale). The items below unlock the data side so pages actually populate.

---

## P0 — Unblocks the most products

### 1. Categorize the 1,759 Uncategorized products
Bulk-edit in WP Admin → Products → filter by "Uncategorized". Top buckets from the export:
- Costumes & Accessories (~700+) → assign to `costumes` + relevant sub (mens/womens/kids/accessories/horror/etc.)
- Seasonal items (~300) → assign to `seasonal-holiday` + specific holiday
- Tableware (~200) → assign to `party-supplies > tableware > plates|cups|napkins`
- Misc balloons → `balloons` + appropriate sub

Tip: sort the product list by title and bulk-assign 20–50 at a time using "Edit > Categories" in the bulk action menu.

### 2. Merge `Colour` → `Color` attribute
Tools → Attributes. Move all terms from `Colour` to `Color`. Delete `Colour`. Re-save affected products (or use a bulk SQL script if you have shell access).

### 3. Rename categories
| Old | New |
|---|---|
| `Bouquet's` | `Balloon Bouquets` |
| `Seasonal` | `Holidays & Seasonal` |
| `Airforce` | `Air Force` |
| `June 10th` | `Juneteenth` |

(Lovable already 301s old slugs to new ones — no SEO impact.)

### 4. Hide builder-only categories from menu
Set Woo category "Display type" to **Subcategories** (or remove from primary nav) for:
- Balloon Shapes Bouquet
- Standard Bouquet Toppers
- Super Shape Bouquet Toppers
- Balloon Numbers Toppers
- Latex Balloons Builder
- Balloon Weights Bouquet

These are already excluded from the Lovable storefront grids — this just cleans up the WP admin nav.

---

## P1 — Global attributes to create

Products → Attributes → Add. Mark each "Enable Archives" + "Used for variations" where applicable.

**Global:** Color · Occasion · Theme · Holiday · Product Type · Customizable (yes/no) · Same-Day Available (yes/no) · Pickup/Delivery (multi)

**Balloons:** Balloon Type · Balloon Size · Balloon Shape · Brand · Finish · Inflation Option

**Costumes:** Adult/Child/Toddler · Costume Size · Costume Type

**Graduation:** School/College · Class Year · School Colors

**Custom Printing:** Turnaround Time · Indoor/Outdoor · Upload Required · Size

**Birthday:** Age/Milestone (1, 5, 10, 13, 16, 18, 21, 30, 40, 50, 60, 70, 80, 90, 100)

After creating each attribute, populate terms and bulk-assign to products. Filters auto-light up on the storefront once values appear.

---

## P2 — Content gaps

- **5,381 missing images** — vendor feed problem. Prioritize the top 200 by traffic/category-page-visibility first.
- **8,400 missing descriptions** — use the existing Lovable AI Gateway content generator (see `supabase/functions/bouquet-generate-content/`) as a template to auto-draft.

---

## Already done on the Lovable side

- 10 hubs configured in `src/config/catalog.ts`, ordered per priority.
- `/shop/sale` auto-populates from `sale_price` (no Woo work needed).
- `/shop/party-rentals` is wired but empty until you create the Woo category + assign products.
- `/shop/custom-printing` promoted from hidden to top-level.
- Legacy slug redirects added: `holidays`, `clearance`, `party-rental`, `june-10th`, etc.
- Filter facets per hub locked to data-backed fields only (see `categoryFilterRules.ts`).

## What blocks more progress

- Filters listed in the original spec but skipped (Same-Day, Delivery/Pickup, Customizable, Class Year, Turnaround Time, Indoor/Outdoor, Upload Required) all require P1 attributes to exist. Once those are populated in Woo, ping and I'll switch them on.