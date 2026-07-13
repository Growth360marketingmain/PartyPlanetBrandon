
-- 1) Add SET search_path to pgmq wrapper functions
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pg_temp;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pg_temp;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pg_temp;

-- 2) Point the 4 policies that reference public.has_role at private.has_role
DROP POLICY IF EXISTS "Admins can read review queue" ON public.filter_review_queue;
DROP POLICY IF EXISTS "Admins can update review queue" ON public.filter_review_queue;
DROP POLICY IF EXISTS "Admins can delete review queue" ON public.filter_review_queue;
DROP POLICY IF EXISTS "Admins can read filter sync errors" ON public.filter_sync_errors;

CREATE POLICY "Admins can read review queue" ON public.filter_review_queue
  FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update review queue" ON public.filter_review_queue
  FOR UPDATE TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete review queue" ON public.filter_review_queue
  FOR DELETE TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can read filter sync errors" ON public.filter_sync_errors
  FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));

-- 3) Drop the exposed public.has_role wrapper (no policy references it now)
DROP FUNCTION IF EXISTS public.has_role(uuid, app_role);

-- 4) Lock down remaining SECURITY DEFINER functions in the exposed public schema
--    so anon and authenticated users cannot call them directly. They are only
--    used by triggers / edge functions running as service_role.
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.email_queue_dispatch() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.email_queue_wake() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_unmapped(text, text, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.normalize_to_taxonomy(text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prune_orphan_products(bigint[]) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recompute_category_counts() FROM PUBLIC, anon, authenticated;
