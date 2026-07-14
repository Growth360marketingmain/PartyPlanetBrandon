
UPDATE public.products
SET category_ids = array_remove(category_ids, 751),
    category_slugs = array_remove(category_slugs, 'bouquets')
WHERE woo_id IN (64284, 65539, 65543, 65545, 65635, 70816, 71379, 71875, 72944, 74111, 74161, 74804, 74896, 75196)
  AND 751 = ANY(category_ids);

SELECT public.recompute_category_counts();
