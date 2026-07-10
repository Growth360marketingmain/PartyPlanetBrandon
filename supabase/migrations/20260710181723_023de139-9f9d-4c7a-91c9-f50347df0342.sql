CREATE OR REPLACE FUNCTION public.recompute_category_counts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  WITH visible_products AS (
    SELECT p.woo_id, COALESCE(p.category_ids, '{}'::bigint[]) AS category_ids
    FROM public.products p
    LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id
    WHERE p.status = 'publish'
      AND p.catalog_visibility IN ('visible', 'catalog')
      AND p.stock_status <> 'outofstock'
      AND COALESCE(pc.hidden_from_filters, false) IS NOT TRUE
  ),
  direct_pairs AS (
    SELECT DISTINCT vp.woo_id, cid::bigint AS category_id
    FROM visible_products vp
    CROSS JOIN LATERAL unnest(vp.category_ids) AS cid
    WHERE cid IS NOT NULL

    UNION

    SELECT DISTINCT vp.woo_id, a.category_id::bigint
    FROM visible_products vp
    JOIN public.product_category_assignments a
      ON a.woo_product_id = vp.woo_id
     AND a.approved = true
  ),
  direct_counts AS (
    SELECT category_id, COUNT(DISTINCT woo_id)::int AS cnt
    FROM direct_pairs
    GROUP BY category_id
  ),
  tree_pairs AS (
    SELECT DISTINCT dp.woo_id, tree.category_id
    FROM direct_pairs dp
    JOIN public.woo_categories wc ON wc.id = dp.category_id
    CROSS JOIN LATERAL unnest(array_append(COALESCE(wc.ancestor_ids, '{}'::bigint[]), wc.id)) AS tree(category_id)
  ),
  tree_counts AS (
    SELECT category_id, COUNT(DISTINCT woo_id)::int AS cnt
    FROM tree_pairs
    GROUP BY category_id
  )
  UPDATE public.woo_categories c
     SET product_count = COALESCE(dc.cnt, 0),
         descendant_product_count = COALESCE(tc.cnt, 0)
    FROM public.woo_categories base
    LEFT JOIN direct_counts dc ON dc.category_id = base.id
    LEFT JOIN tree_counts tc ON tc.category_id = base.id
   WHERE c.id = base.id;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.recompute_category_counts() TO service_role;

CREATE OR REPLACE FUNCTION public.refresh_category_coverage()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  n int := 0;
BEGIN
  INSERT INTO public.category_coverage (category_id, category_name, category_path)
  SELECT id, name, array_to_string(array_append(ancestor_names, name), ' > ')
    FROM public.woo_categories
  ON CONFLICT (category_id) DO UPDATE
    SET category_name = EXCLUDED.category_name,
        category_path = EXCLUDED.category_path;

  WITH visible_products AS (
    SELECT p.woo_id, COALESCE(p.category_ids, '{}'::bigint[]) AS category_ids
    FROM public.products p
    LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id
    WHERE p.status = 'publish'
      AND p.catalog_visibility IN ('visible', 'catalog')
      AND p.stock_status <> 'outofstock'
      AND COALESCE(pc.hidden_from_filters, false) IS NOT TRUE
  ),
  direct_pairs AS (
    SELECT DISTINCT vp.woo_id, cid::bigint AS category_id
    FROM visible_products vp
    CROSS JOIN LATERAL unnest(vp.category_ids) AS cid
    WHERE cid IS NOT NULL

    UNION

    SELECT DISTINCT vp.woo_id, a.category_id::bigint
    FROM visible_products vp
    JOIN public.product_category_assignments a
      ON a.woo_product_id = vp.woo_id
     AND a.approved = true
  ),
  tree_pairs AS (
    SELECT DISTINCT dp.woo_id, tree.category_id
    FROM direct_pairs dp
    JOIN public.woo_categories wc ON wc.id = dp.category_id
    CROSS JOIN LATERAL unnest(array_append(COALESCE(wc.ancestor_ids, '{}'::bigint[]), wc.id)) AS tree(category_id)
  ),
  counts AS (
    SELECT category_id, COUNT(DISTINCT woo_id)::int AS cnt
    FROM tree_pairs
    GROUP BY category_id
  )
  UPDATE public.category_coverage cov
     SET product_count = COALESCE(counts.cnt, 0),
         status = CASE
           WHEN cov.force_hidden THEN 'hidden'
           WHEN COALESCE(counts.cnt, 0) = 0 THEN 'empty'
           WHEN COALESCE(counts.cnt, 0) < 3 THEN 'low_coverage'
           ELSE 'good'
         END,
         visible_on_frontend = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt, 0) >= cov.minimum_products_required
         END,
         visible_in_mega_menu = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt, 0) >= GREATEST(3, cov.minimum_products_required)
         END,
         visible_in_main_nav = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt, 0) >= GREATEST(5, cov.minimum_products_required)
         END,
         last_checked_at = now()
    FROM public.category_coverage base
    LEFT JOIN counts ON counts.category_id = base.category_id
   WHERE cov.category_id = base.category_id;

  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.refresh_category_coverage() TO service_role;

SELECT public.recompute_category_counts();
SELECT public.refresh_category_coverage();