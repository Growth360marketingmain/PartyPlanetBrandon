
REVOKE ALL ON FUNCTION public.refresh_category_coverage() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.suggest_products_for_category(bigint, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_category_coverage() TO service_role;
GRANT EXECUTE ON FUNCTION public.suggest_products_for_category(bigint, int) TO service_role;
