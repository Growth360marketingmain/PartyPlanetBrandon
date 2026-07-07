
CREATE INDEX IF NOT EXISTS idx_products_status_vis_stock ON public.products (status, catalog_visibility, stock_status);
CREATE INDEX IF NOT EXISTS idx_products_featured_partial ON public.products (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_products_date_modified ON public.products (date_modified DESC NULLS LAST);
