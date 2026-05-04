REVOKE ALL ON FUNCTION public.log_unmapped(text,text,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_unmapped(text,text,uuid,text) TO service_role;