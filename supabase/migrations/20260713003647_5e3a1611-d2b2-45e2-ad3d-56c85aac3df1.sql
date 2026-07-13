-- Strict Woo source-of-truth: stop local product enrichment/classification
-- The trigger + classify_* functions were re-deriving attributes on every
-- product write, competing with Woo as source of truth and slowing sync.
DROP TRIGGER IF EXISTS trg_products_auto_classify ON public.products;
DROP FUNCTION IF EXISTS public.trg_classify_after_product_change() CASCADE;
DROP FUNCTION IF EXISTS public.classify_all_products() CASCADE;
DROP FUNCTION IF EXISTS public.classify_product(bigint) CASCADE;

-- Helper RPC to prune orphan products (rows in our DB whose woo_id is no
-- longer present in WooCommerce). woo-sync will call this after listing
-- all live Woo product IDs.
CREATE OR REPLACE FUNCTION public.prune_orphan_products(_live_woo_ids bigint[])
RETURNS TABLE(deleted_count int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  n int := 0;
BEGIN
  IF _live_woo_ids IS NULL OR array_length(_live_woo_ids, 1) IS NULL THEN
    RETURN QUERY SELECT 0;
    RETURN;
  END IF;
  -- Safety: refuse to run if Woo list looks impossibly small
  IF array_length(_live_woo_ids, 1) < 100 THEN
    RAISE EXCEPTION 'prune_orphan_products refused: live id list too small (%). Aborting to avoid mass deletion.',
      array_length(_live_woo_ids, 1);
  END IF;

  WITH deleted AS (
    DELETE FROM public.products
    WHERE woo_id IS NOT NULL
      AND NOT (woo_id = ANY(_live_woo_ids))
    RETURNING woo_id
  )
  SELECT count(*)::int INTO n FROM deleted;

  -- Also clean products_clean rows whose parent is gone
  DELETE FROM public.products_clean pc
  WHERE NOT EXISTS (SELECT 1 FROM public.products p WHERE p.woo_id = pc.woo_product_id);

  RETURN QUERY SELECT n;
END;
$$;

GRANT EXECUTE ON FUNCTION public.prune_orphan_products(bigint[]) TO service_role;

-- Re-run counts so the site reflects any deletions applied later
COMMENT ON FUNCTION public.prune_orphan_products IS
  'Deletes products rows whose woo_id is not in the supplied list of live Woo product IDs. Called by woo-sync kind=reconcile after fetching the full Woo id list.';
