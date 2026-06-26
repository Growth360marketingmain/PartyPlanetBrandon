
-- Phase 2: Frontend cutover support — indexes + storefront view that joins
-- live commerce data (products) with normalized taxonomy (products_clean).

-- Indexes on products_clean for fast filtering
CREATE INDEX IF NOT EXISTS idx_pc_primary_category ON public.products_clean (clean_primary_category) WHERE NOT hidden_from_filters;
CREATE INDEX IF NOT EXISTS idx_pc_subcategory ON public.products_clean (clean_subcategory) WHERE NOT hidden_from_filters;
CREATE INDEX IF NOT EXISTS idx_pc_product_type ON public.products_clean (clean_product_type);
CREATE INDEX IF NOT EXISTS idx_pc_color_family ON public.products_clean (clean_color_family);
CREATE INDEX IF NOT EXISTS idx_pc_theme ON public.products_clean (clean_theme);
CREATE INDEX IF NOT EXISTS idx_pc_occasion ON public.products_clean (clean_occasion);
CREATE INDEX IF NOT EXISTS idx_pc_holiday ON public.products_clean (clean_holiday);
CREATE INDEX IF NOT EXISTS idx_pc_character ON public.products_clean (clean_character);
CREATE INDEX IF NOT EXISTS idx_pc_audience ON public.products_clean (clean_audience);
CREATE INDEX IF NOT EXISTS idx_pc_balloon_type ON public.products_clean (clean_balloon_type);
CREATE INDEX IF NOT EXISTS idx_pc_balloon_size ON public.products_clean (clean_balloon_size);
CREATE INDEX IF NOT EXISTS idx_pc_woo_id ON public.products_clean (woo_product_id);

-- Storefront view: live commerce fields + normalized taxonomy in one row.
CREATE OR REPLACE VIEW public.v_storefront_products AS
SELECT
  p.*,
  pc.clean_primary_category,
  pc.clean_subcategory,
  pc.clean_category_path,
  pc.clean_product_type,
  pc.clean_color_family,
  pc.clean_color_secondary,
  pc.clean_theme,
  pc.clean_occasion,
  pc.clean_character,
  pc.clean_audience,
  pc.clean_size,
  pc.clean_material,
  pc.clean_pack_size,
  pc.clean_brand,
  pc.clean_holiday,
  pc.clean_balloon_type,
  pc.clean_balloon_size,
  pc.clean_inflation_eligible,
  pc.clean_pickup_eligible,
  pc.clean_shipping_eligible,
  pc.clean_delivery_eligible,
  pc.clean_price_range,
  pc.clean_availability_status,
  pc.clean_search_keywords,
  pc.confidence_score,
  pc.needs_review,
  pc.hidden_from_filters,
  pc.is_approved
FROM public.products p
LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id;

GRANT SELECT ON public.v_storefront_products TO anon, authenticated, service_role;
