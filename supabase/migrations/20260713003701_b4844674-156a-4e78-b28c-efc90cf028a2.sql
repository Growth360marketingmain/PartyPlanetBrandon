REVOKE EXECUTE ON FUNCTION public.prune_orphan_products(bigint[]) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.prune_orphan_products(bigint[]) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.prune_orphan_products(bigint[]) TO service_role;
