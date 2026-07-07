CREATE INDEX IF NOT EXISTS idx_products_storefront_sort
  ON public.products (featured DESC, stock_status ASC, date_created DESC NULLS LAST)
  WHERE status = 'publish' AND catalog_visibility = 'visible' AND stock_status <> 'outofstock';

CREATE INDEX IF NOT EXISTS idx_products_storefront_sort_all
  ON public.products (featured DESC, stock_status ASC, date_created DESC NULLS LAST)
  WHERE status = 'publish' AND catalog_visibility = 'visible';

ANALYZE public.products;
ANALYZE public.products_clean;