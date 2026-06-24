
SET statement_timeout = '600s';

-- Direct counts (fast)
UPDATE public.woo_categories c
   SET product_count = COALESCE(d.cnt, 0)
  FROM (
    SELECT unnest(p.category_ids) AS cid, COUNT(*) AS cnt
      FROM public.products p
     WHERE p.status = 'publish' AND p.catalog_visibility IN ('visible','catalog')
     GROUP BY 1
  ) d
 WHERE c.id = d.cid;

UPDATE public.woo_categories SET product_count = 0
 WHERE id NOT IN (
   SELECT DISTINCT unnest(category_ids) FROM public.products
    WHERE status = 'publish' AND catalog_visibility IN ('visible','catalog')
 );

-- Descendant counts via a flattened mapping (much faster than nested EXISTS)
WITH product_cats AS (
  SELECT p.id AS pid, unnest(p.category_ids) AS cid
    FROM public.products p
   WHERE p.status = 'publish' AND p.catalog_visibility IN ('visible','catalog')
),
expanded AS (
  SELECT pc.pid, pc.cid AS effective_cid FROM product_cats pc
  UNION
  SELECT pc.pid, unnest(cc.ancestor_ids) AS effective_cid
    FROM product_cats pc
    JOIN public.woo_categories cc ON cc.id = pc.cid
),
counts AS (
  SELECT effective_cid AS cid, COUNT(DISTINCT pid) AS cnt
    FROM expanded
   GROUP BY 1
)
UPDATE public.woo_categories c
   SET descendant_product_count = COALESCE(counts.cnt, 0)
  FROM counts
 WHERE c.id = counts.cid;

UPDATE public.woo_categories
   SET descendant_product_count = 0
 WHERE id NOT IN (SELECT cid FROM (
   WITH product_cats AS (
     SELECT p.id AS pid, unnest(p.category_ids) AS cid
       FROM public.products p
      WHERE p.status = 'publish' AND p.catalog_visibility IN ('visible','catalog')
   )
   SELECT DISTINCT cid FROM product_cats
   UNION
   SELECT DISTINCT unnest(cc.ancestor_ids)
     FROM product_cats pc JOIN public.woo_categories cc ON cc.id = pc.cid
 ) s);
