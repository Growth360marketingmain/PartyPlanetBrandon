
-- Fix mutable search_path on the four email queue helpers
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pgmq;

-- Revoke EXECUTE from anon/authenticated on internal SECURITY DEFINER helpers.
-- All callers use the service-role key (edge functions) or are invoked from
-- triggers/cron, which do not require these grants.
DO $$
DECLARE
  fn text;
  fns text[] := ARRAY[
    'public.classify_all_products()',
    'public.classify_product(bigint)',
    'public.apply_product_overrides(bigint)',
    'public.normalize_to_taxonomy(text, text)',
    'public.log_unmapped(text, text, uuid, text)',
    'public.refresh_category_coverage()',
    'public.suggest_products_for_category(bigint, integer)',
    'public.recompute_category_counts()',
    'public.enqueue_email(text, jsonb)',
    'public.delete_email(text, bigint)',
    'public.read_email_batch(text, integer, integer)',
    'public.move_to_dlq(text, text, bigint, jsonb)',
    'public.email_queue_wake()',
    'public.email_queue_dispatch()',
    'public.trg_classify_after_product_change()',
    'public.handle_new_user()',
    'public.set_updated_at()'
  ];
BEGIN
  FOREACH fn IN ARRAY fns LOOP
    BEGIN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn);
    EXCEPTION WHEN undefined_function THEN
      -- Skip if signature doesn't exist in this environment
      NULL;
    END;
  END LOOP;
END $$;
