ALTER TABLE public.bouquet_rules ADD COLUMN IF NOT EXISTS latex_category_slugs text[] NOT NULL DEFAULT '{}'::text[];

UPDATE public.bouquet_rules SET latex_category_slugs = ARRAY['latex']
WHERE woo_product_id IN (43786, 44049, 44056, 44068);