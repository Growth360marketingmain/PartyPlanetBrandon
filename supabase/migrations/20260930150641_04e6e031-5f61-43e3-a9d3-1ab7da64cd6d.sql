-- Sync bookkeeping helper must only be callable by backend functions.
REVOKE EXECUTE ON FUNCTION public.claim_parent_recompute(bigint, integer) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.claim_parent_recompute(bigint, integer) FROM anon;
REVOKE EXECUTE ON FUNCTION public.claim_parent_recompute(bigint, integer) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.claim_parent_recompute(bigint, integer) TO service_role;