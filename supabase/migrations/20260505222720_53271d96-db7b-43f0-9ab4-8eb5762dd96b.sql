ALTER TABLE public.bouquet_rules
  ADD COLUMN IF NOT EXISTS topper_count integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS latex_count integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS weight_count integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_latex_colors integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS bag_unit_price numeric NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS bag_required boolean NOT NULL DEFAULT true;