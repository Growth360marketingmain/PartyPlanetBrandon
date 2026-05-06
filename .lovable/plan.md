## Goal
Show the exact number of units left for each product everywhere it appears (card grids, PDP, variation/size pickers, virtual-group options, cart). Numbers stay accurate because every Woo `product.updated` webhook already writes the latest stock to our DB — we just need to surface it and subscribe for live updates.

## How stock data flows today
- Woo → `woo-webhook` edge function → updates `products` and `product_variations` rows.
- `product_variations.stock_quantity` already exists as a top-level column.
- `products` table only stores `stock_status` ("instock"/"outofstock"). The actual quantity sits inside `full_payload->>'stock_quantity'` (1257 of 1419 products manage stock; 162 don't).
- Frontend `Product` type carries only `inStock` boolean — quantity is dropped during mapping.

## Plan

### 1. Promote stock_quantity to a real column
Add to `public.products`:
- `stock_quantity int`  (nullable — null means "not managed")
- `manage_stock boolean default false`
- `backorders text` (so we can later show "available on backorder")

Backfill from `full_payload`. Update the `woo-webhook` and `woo-sync` edge functions to write these columns on every upsert. Update `products-list` and `products-detail` edge functions to return them in `SELECT_FIELDS`.

### 2. Carry stock through to the frontend
- Extend `Product` interface with `stockQuantity?: number | null` and `manageStock?: boolean`.
- Update `dbRowToProduct` / `detailRowToProduct` / `wooToProduct` adapters to populate them.
- Roll up variation/virtual-option totals (sum of in-stock children) when the parent product itself isn't tracked.

### 3. UI — show the count

**Product cards (`ProductCard.tsx`)**
- If `stockQuantity == null` → no badge (untracked).
- If `stockQuantity === 0` → red "Sold out" pill, disable Add to cart.
- If `1–5` → urgent orange pill: "Only N left!"
- If `6+` → subtle muted pill: "N in stock".

**PDP (`Product.tsx` / `VariationPicker` / virtual-group selector)**
- Below the price: live stock line that updates as the customer switches size/variant ("12 in stock — ships today").
- Quantity stepper clamps to `stockQuantity` (already partly wired via `maxStock`); enforce on the selected variant.
- Variation/size buttons show the per-variant count and grey out when 0.

**Cart drawer / cart page**
- If a line item exceeds available stock (e.g. stock dropped after add), show a warning and clamp.

### 4. Real-time updates
Enable Supabase Realtime on `products` and `product_variations`:

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.product_variations;
ALTER TABLE public.products REPLICA IDENTITY FULL;
ALTER TABLE public.product_variations REPLICA IDENTITY FULL;
```

Add a tiny `useLiveStock(wooIds: number[])` hook that:
- Subscribes once per page to `postgres_changes` on those two tables, filtered to the visible woo_ids.
- On UPDATE, patches the local React Query / state cache so the badge re-renders without a refetch.

This means: when you edit a product in Woo (or a customer order decrements stock and Woo fires the webhook), shoppers see the new "Only 3 left" within ~1 second without refreshing.

### 5. Edge cases
- Products with `manage_stock=false`: no count shown, just normal Add to cart.
- Variable products with no parent quantity: sum of variation `stock_quantity` (we already have this).
- Backorders allowed: show "N in stock + backorder available" instead of sold out.
- Virtual groups: aggregate from `virtual_product_options.stock_quantity`.

### 6. QA
- Pick a tracked product (e.g. woo_id 44081, "#25 Big Day Mylar Bundle", stock 64) — verify "64 in stock" on card + PDP.
- Edit it in Woo to qty 3 → confirm card flips to "Only 3 left!" within seconds without reload.
- Edit to qty 0 → confirm "Sold out" + Add to cart disabled.
- Pick an untracked product → confirm no badge shown.
- Variation product → switch sizes, confirm count updates per size.

## Technical summary
- 1 migration: add columns + enable realtime publication.
- Edits to 3 edge functions (`woo-webhook`, `woo-sync`, `products-list`, `products-detail` if separate).
- Adapter + type updates in `src/lib/woo`.
- New `useLiveStock` hook.
- `ProductCard`, `Product` page, `VariationPicker`, `CartLineItem` UI tweaks.

## Decisions to confirm
- Threshold for the urgent "Only N left!" badge — proposing **≤ 5**. OK, or prefer 3 / 10?
- For products that don't track stock in Woo (162 of them) — **hide the badge** (recommended) or show a generic "In stock"?
- Show exact number always (e.g. "64 in stock") or cap the display ("10+ in stock") for high quantities?
