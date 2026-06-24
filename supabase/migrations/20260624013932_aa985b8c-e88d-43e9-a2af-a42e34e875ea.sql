
ALTER TABLE public.bouquet_rules
  ADD COLUMN IF NOT EXISTS star_count int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS star_woo_ids int[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS topper_pick_mode text NOT NULL DEFAULT 'single',
  ADD COLUMN IF NOT EXISTS topper_pool_labels text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS bag_included boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS fulfillment_modes text[] NOT NULL DEFAULT ARRAY['pickup','delivery']::text[],
  ADD COLUMN IF NOT EXISTS require_local_only boolean NOT NULL DEFAULT true;

-- Sensible derivation for existing rows: any bouquet with >1 topper is sequential.
UPDATE public.bouquet_rules
   SET topper_pick_mode = 'sequential'
 WHERE topper_count > 1 AND topper_pick_mode = 'single';

-- Bag becomes implicit when no bag product is configured.
UPDATE public.bouquet_rules
   SET bag_included = false
 WHERE bag_woo_product_id IS NULL;
