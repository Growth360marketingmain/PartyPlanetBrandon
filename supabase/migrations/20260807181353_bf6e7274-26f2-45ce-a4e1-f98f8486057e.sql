REVOKE ALL ON FUNCTION public.derive_facets_from_text() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.derive_facets_from_text() TO service_role;