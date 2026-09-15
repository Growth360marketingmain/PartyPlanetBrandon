-- Flattened snapshot of the storefront product list.
CREATE TABLE public.storefront_products AS
SELECT
  id, woo_id, name, slug, product_type, status, catalog_visibility, stock_status,
  price, regular_price, sale_price, on_sale, featured, short_description,
  main_image_url, main_image_alt, category_ids, category_slugs, category_names,
  category_paths, primary_category_id, primary_category_slug, total_sales,
  date_created, date_modified, created_at, updated_at, sku, brand,
  color_family, color_exact, size_norm, size_group, pack_count, material, finish,
  shape, theme, character_name, license, occasion, holiday, season, decade,
  audience_gender, age_group, product_type_norm, balloon_type, inflation_type,
  indoor_outdoor, placement, reusable_disposable, local_pickup_available,
  delivery_available, best_seller, tags_norm, dietary, flavor,
  derived_category_slugs, needs_category_review, attribute_sources,
  variation_sizes, stock_quantity, manage_stock, backorders,
  clean_primary_category, clean_subcategory, clean_category_path,
  clean_product_type, clean_color_family, clean_color_secondary, clean_theme,
  clean_occasion, clean_character, clean_audience, clean_size, clean_material,
  clean_pack_size, clean_brand, clean_holiday, clean_balloon_type,
  clean_balloon_size, clean_inflation_eligible, clean_pickup_eligible,
  clean_shipping_eligible, clean_delivery_eligible, clean_price_range,
  clean_availability_status, clean_search_keywords, confidence_score,
  needs_review, hidden_from_filters, is_approved,
  now() AS refreshed_at
FROM public.v_storefront_products;

ALTER TABLE public.storefront_products ADD PRIMARY KEY (id);

CREATE INDEX idx_sp_woo_id ON public.storefront_products (woo_id);
CREATE INDEX idx_sp_featured ON public.storefront_products (featured DESC, stock_status, date_created DESC NULLS LAST);
CREATE INDEX idx_sp_total_sales ON public.storefront_products (total_sales DESC NULLS LAST);
CREATE INDEX idx_sp_price ON public.storefront_products (price);
CREATE INDEX idx_sp_name ON public.storefront_products (name);
CREATE INDEX idx_sp_date_created ON public.storefront_products (date_created DESC NULLS LAST);
CREATE INDEX idx_sp_date_modified ON public.storefront_products (date_modified DESC NULLS LAST);
CREATE INDEX idx_sp_category_slugs ON public.storefront_products USING gin (category_slugs);
CREATE INDEX idx_sp_derived_slugs ON public.storefront_products USING gin (derived_category_slugs);
CREATE INDEX idx_sp_size_norm ON public.storefront_products USING gin (size_norm);
CREATE INDEX idx_sp_color_family ON public.storefront_products USING gin (color_family);
CREATE INDEX idx_sp_theme ON public.storefront_products USING gin (theme);
CREATE INDEX idx_sp_character ON public.storefront_products USING gin (character_name);
CREATE INDEX idx_sp_clean_primary ON public.storefront_products (clean_primary_category);
CREATE INDEX idx_sp_visible ON public.storefront_products (status, catalog_visibility, stock_status);

GRANT SELECT ON public.storefront_products TO anon;
GRANT SELECT ON public.storefront_products TO authenticated;
GRANT ALL ON public.storefront_products TO service_role;

ALTER TABLE public.storefront_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Storefront products are public to read"
ON public.storefront_products FOR SELECT USING (true);

-- Freshness stamp so readers can fall back to the live view when stale.
CREATE TABLE public.storefront_snapshot_state (
  id integer PRIMARY KEY DEFAULT 1,
  refreshed_at timestamptz NOT NULL DEFAULT now(),
  row_count integer NOT NULL DEFAULT 0,
  CONSTRAINT storefront_snapshot_singleton CHECK (id = 1)
);

GRANT SELECT ON public.storefront_snapshot_state TO anon;
GRANT SELECT ON public.storefront_snapshot_state TO authenticated;
GRANT ALL ON public.storefront_snapshot_state TO service_role;

ALTER TABLE public.storefront_snapshot_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Snapshot state is public to read"
ON public.storefront_snapshot_state FOR SELECT USING (true);

INSERT INTO public.storefront_snapshot_state (id, refreshed_at, row_count)
SELECT 1, now(), (SELECT count(*) FROM public.storefront_products);

-- Refresh the whole snapshot, or just one product when _woo_id is given.
CREATE OR REPLACE FUNCTION public.refresh_storefront_products(_woo_id bigint DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer := 0;
BEGIN
  IF _woo_id IS NULL THEN
    DELETE FROM public.storefront_products;
  ELSE
    DELETE FROM public.storefront_products WHERE woo_id = _woo_id;
  END IF;

  INSERT INTO public.storefront_products
  SELECT
    id, woo_id, name, slug, product_type, status, catalog_visibility, stock_status,
    price, regular_price, sale_price, on_sale, featured, short_description,
    main_image_url, main_image_alt, category_ids, category_slugs, category_names,
    category_paths, primary_category_id, primary_category_slug, total_sales,
    date_created, date_modified, created_at, updated_at, sku, brand,
    color_family, color_exact, size_norm, size_group, pack_count, material, finish,
    shape, theme, character_name, license, occasion, holiday, season, decade,
    audience_gender, age_group, product_type_norm, balloon_type, inflation_type,
    indoor_outdoor, placement, reusable_disposable, local_pickup_available,
    delivery_available, best_seller, tags_norm, dietary, flavor,
    derived_category_slugs, needs_category_review, attribute_sources,
    variation_sizes, stock_quantity, manage_stock, backorders,
    clean_primary_category, clean_subcategory, clean_category_path,
    clean_product_type, clean_color_family, clean_color_secondary, clean_theme,
    clean_occasion, clean_character, clean_audience, clean_size, clean_material,
    clean_pack_size, clean_brand, clean_holiday, clean_balloon_type,
    clean_balloon_size, clean_inflation_eligible, clean_pickup_eligible,
    clean_shipping_eligible, clean_delivery_eligible, clean_price_range,
    clean_availability_status, clean_search_keywords, confidence_score,
    needs_review, hidden_from_filters, is_approved,
    now()
  FROM public.v_storefront_products
  WHERE _woo_id IS NULL OR woo_id = _woo_id;

  GET DIAGNOSTICS affected = ROW_COUNT;

  IF _woo_id IS NULL THEN
    UPDATE public.storefront_snapshot_state
    SET refreshed_at = now(),
        row_count = (SELECT count(*) FROM public.storefront_products)
    WHERE id = 1;
  ELSE
    UPDATE public.storefront_snapshot_state
    SET refreshed_at = now()
    WHERE id = 1;
  END IF;

  RETURN affected;
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_storefront_products(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.refresh_storefront_products(bigint) TO service_role;