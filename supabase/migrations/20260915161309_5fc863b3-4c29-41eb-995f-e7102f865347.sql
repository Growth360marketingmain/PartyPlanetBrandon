REVOKE EXECUTE ON FUNCTION public.refresh_storefront_products(bigint) FROM anon;
REVOKE EXECUTE ON FUNCTION public.refresh_storefront_products(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.refresh_storefront_products(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.refresh_storefront_products(bigint) TO service_role;