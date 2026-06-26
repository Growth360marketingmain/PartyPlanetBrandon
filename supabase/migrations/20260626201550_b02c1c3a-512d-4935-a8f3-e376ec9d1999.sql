
CREATE OR REPLACE FUNCTION public.trg_classify_after_product_change()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- only classify published, catalog-visible products
  IF NEW.status = 'publish' THEN
    PERFORM public.classify_product(NEW.woo_id);
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.trg_classify_after_product_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_products_auto_classify ON public.products;
CREATE TRIGGER trg_products_auto_classify
  AFTER INSERT OR UPDATE OF name, short_description, price, stock_status, category_ids,
                            color_family, theme, occasion, holiday, product_type_norm,
                            balloon_type, age_group, size_group, pack_count, material,
                            character_name, brand, tags_norm
  ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_classify_after_product_change();
