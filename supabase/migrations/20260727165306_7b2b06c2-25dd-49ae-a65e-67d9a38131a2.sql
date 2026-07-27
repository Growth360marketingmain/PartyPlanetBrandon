-- 1) Stop broadcasting delivery_bookings (contains PII) over Realtime.
ALTER PUBLICATION supabase_realtime DROP TABLE public.delivery_bookings;

-- 2) Hide internal review/moderation columns on products_clean from anon/authenticated.
REVOKE SELECT (confidence_score, needs_review, review_reason, is_approved)
  ON public.products_clean FROM anon, authenticated;

-- service_role retains full access for edge functions / admin backends.
GRANT SELECT (confidence_score, needs_review, review_reason, is_approved)
  ON public.products_clean TO service_role;