CREATE OR REPLACE FUNCTION public.sync_storefront_snapshot_products()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  wid bigint;
BEGIN
  FOR wid IN SELECT DISTINCT woo_id FROM changed_rows WHERE woo_id IS NOT NULL LOOP
    PERFORM public.refresh_storefront_products(wid);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_storefront_snapshot_children()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  wid bigint;
BEGIN
  FOR wid IN SELECT DISTINCT woo_product_id FROM changed_rows WHERE woo_product_id IS NOT NULL LOOP
    PERFORM public.refresh_storefront_products(wid);
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_sp_products_ins AFTER INSERT ON public.products
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_products();

CREATE TRIGGER trg_sp_products_upd AFTER UPDATE ON public.products
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_products();

CREATE TRIGGER trg_sp_products_del AFTER DELETE ON public.products
REFERENCING OLD TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_products();

CREATE TRIGGER trg_sp_variations_ins AFTER INSERT ON public.product_variations
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();

CREATE TRIGGER trg_sp_variations_upd AFTER UPDATE ON public.product_variations
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();

CREATE TRIGGER trg_sp_variations_del AFTER DELETE ON public.product_variations
REFERENCING OLD TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();

CREATE TRIGGER trg_sp_clean_ins AFTER INSERT ON public.products_clean
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();

CREATE TRIGGER trg_sp_clean_upd AFTER UPDATE ON public.products_clean
REFERENCING NEW TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();

CREATE TRIGGER trg_sp_clean_del AFTER DELETE ON public.products_clean
REFERENCING OLD TABLE AS changed_rows
FOR EACH STATEMENT EXECUTE FUNCTION public.sync_storefront_snapshot_children();