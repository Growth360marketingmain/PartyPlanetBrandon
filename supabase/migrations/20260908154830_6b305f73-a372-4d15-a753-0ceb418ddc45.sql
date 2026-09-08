REVOKE EXECUTE ON FUNCTION public.search_product_ids(text, integer) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.popular_searches(integer, integer) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_product_ids(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.popular_searches(integer, integer) TO service_role;