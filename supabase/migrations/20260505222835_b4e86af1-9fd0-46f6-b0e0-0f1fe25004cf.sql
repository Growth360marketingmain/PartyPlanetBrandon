INSERT INTO public.bouquet_rules (
  woo_product_id, product_slug, allowed_slot_keys,
  topper_count, latex_count, weight_count, max_latex_colors,
  bag_count, bag_unit_price, bag_required,
  treatment_enabled, treatment_flat_price, treatment_per_balloon_price
)
VALUES (
  44049, '1-standard-bouquet-2', ARRAY['topper','latex','weight','bag']::text[],
  1, 5, 1, 3,
  1, 1.00, true,
  true, 0, 1.50
)
ON CONFLICT DO NOTHING;