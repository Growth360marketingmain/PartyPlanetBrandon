CREATE OR REPLACE VIEW public.v_storefront_products AS
 SELECT p.id,
    p.woo_id,
    p.name,
    p.slug,
    p.product_type,
    p.status,
    p.catalog_visibility,
        CASE
            WHEN p.product_type = 'variable'::text AND va.woo_product_id IS NOT NULL THEN
            CASE
                WHEN va.in_stock_count > 0 THEN 'instock'::text
                ELSE 'outofstock'::text
            END
            ELSE p.stock_status
        END AS stock_status,
    p.price,
    p.regular_price,
    p.sale_price,
    p.on_sale,
    p.featured,
    p.short_description,
    COALESCE(p.main_image_url, vi.image_url) AS main_image_url,
    COALESCE(p.main_image_alt, vi.image_alt) AS main_image_alt,
    p.category_ids,
    p.category_slugs,
    p.category_names,
    p.category_paths,
    p.primary_category_id,
    p.primary_category_slug,
    p.total_sales,
    p.date_created,
    p.date_modified,
    p.full_payload,
    p.created_at,
    p.updated_at,
    p.sku,
    p.brand,
    p.color_family,
    p.color_exact,
    p.size_norm,
    p.size_group,
    p.pack_count,
    p.material,
    p.finish,
    p.shape,
    p.theme,
    p.character_name,
    p.license,
    p.occasion,
    p.holiday,
    p.season,
    p.decade,
    p.audience_gender,
    p.age_group,
    p.product_type_norm,
    p.balloon_type,
    p.inflation_type,
    p.indoor_outdoor,
    p.placement,
    p.reusable_disposable,
    p.local_pickup_available,
    p.delivery_available,
    p.best_seller,
    p.tags_norm,
    p.dietary,
    p.flavor,
    p.search_text,
    p.derived_category_slugs,
    p.needs_category_review,
    p.attribute_sources,
    p.variation_sizes,
        CASE
            WHEN p.product_type = 'variable'::text AND va.woo_product_id IS NOT NULL THEN va.total_qty
            ELSE p.stock_quantity
        END AS stock_quantity,
    p.manage_stock,
    p.backorders,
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
   FROM products p
     LEFT JOIN products_clean pc ON pc.woo_product_id = p.woo_id
     LEFT JOIN LATERAL ( SELECT v.woo_product_id,
            count(*) FILTER (WHERE v.stock_status IS DISTINCT FROM 'outofstock'::text AND (v.stock_quantity IS NULL OR v.stock_quantity > 0)) AS in_stock_count,
                CASE
                    WHEN bool_and(v.stock_quantity IS NULL) THEN NULL::integer
                    ELSE sum(GREATEST(COALESCE(v.stock_quantity, 0), 0))::integer
                END AS total_qty
           FROM product_variations v
          WHERE v.woo_product_id = p.woo_id AND COALESCE(v.status, 'publish'::text) = 'publish'::text
          GROUP BY v.woo_product_id) va ON true
     LEFT JOIN LATERAL ( SELECT v2.image_url, v2.image_alt
           FROM product_variations v2
          WHERE v2.woo_product_id = p.woo_id AND v2.image_url IS NOT NULL AND COALESCE(v2.status, 'publish'::text) = 'publish'::text
          ORDER BY v2.position, v2.woo_variation_id
          LIMIT 1) vi ON p.main_image_url IS NULL
  WHERE COALESCE(p.product_type, 'simple'::text) <> 'variation'::text;