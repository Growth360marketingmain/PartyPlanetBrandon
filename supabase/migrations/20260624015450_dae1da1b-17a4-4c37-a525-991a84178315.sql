
ALTER TABLE public.bouquet_rules
  ADD COLUMN IF NOT EXISTS topper_category_slugs text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS star_category_slugs text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS weight_category_slugs text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS latex_color_families text[] NOT NULL DEFAULT '{}';
