
REVOKE ALL ON FUNCTION public.normalize_to_taxonomy(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.normalize_to_taxonomy(text, text) TO service_role;
