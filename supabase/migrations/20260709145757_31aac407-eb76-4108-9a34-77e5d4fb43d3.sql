
-- Storefront listing: matches catalog_visibility IN ('visible','catalog') plus sort by featured/date_created
CREATE INDEX IF NOT EXISTS idx_products_storefront_featured_broad
  ON public.products (featured DESC, stock_status, date_created DESC NULLS LAST)
  WHERE status = 'publish'
    AND catalog_visibility IN ('visible','catalog')
    AND stock_status <> 'outofstock';

-- Storefront listing sorted by total_sales
CREATE INDEX IF NOT EXISTS idx_products_storefront_totalsales_broad
  ON public.products (total_sales DESC NULLS LAST, date_created DESC NULLS LAST)
  WHERE status = 'publish'
    AND catalog_visibility IN ('visible','catalog')
    AND stock_status <> 'outofstock';

-- Fast lookup of hidden-from-filters rows (tiny partial index used by NOT hidden filter joins)
CREATE INDEX IF NOT EXISTS idx_products_clean_hidden_true
  ON public.products_clean (woo_product_id)
  WHERE hidden_from_filters IS TRUE;
