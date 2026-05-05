ALTER TABLE public.bouquet_rules
  ADD COLUMN IF NOT EXISTS topper_woo_ids bigint[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS latex_woo_ids bigint[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS weight_woo_ids bigint[] NOT NULL DEFAULT '{}';