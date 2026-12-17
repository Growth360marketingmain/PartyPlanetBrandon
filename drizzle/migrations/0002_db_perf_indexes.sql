CREATE INDEX IF NOT EXISTS idx_products_balloon_type_published
  ON public.products (balloon_type)
  WHERE status = 'publish' AND balloon_type IS NOT NULL;

-- Exact duplicates of indexes that remain (same columns, same predicate).
DROP INDEX IF EXISTS public.idx_products_stock;              -- = idx_products_stock_status
DROP INDEX IF EXISTS public.idx_products_featured_partial;   -- = idx_products_featured
DROP INDEX IF EXISTS public.idx_pc_woo_id;                   -- = products_clean_pkey
DROP INDEX IF EXISTS public.idx_products_clean_balloon_type; -- = idx_pc_balloon_type
DROP INDEX IF EXISTS public.idx_products_clean_audience;     -- = idx_pc_audience
DROP INDEX IF EXISTS public.idx_products_clean_occasion;     -- = idx_pc_occasion
DROP INDEX IF EXISTS public.idx_products_clean_color;        -- = idx_pc_color_family
DROP INDEX IF EXISTS public.idx_products_clean_theme;        -- = idx_pc_theme
DROP INDEX IF EXISTS public.idx_products_clean_product_type; -- = idx_pc_product_type
DROP INDEX IF EXISTS public.idx_normdict_kind_raw;           -- = uq_normalization_dictionary_kind_raw

ANALYZE public.products;
ANALYZE public.products_clean;