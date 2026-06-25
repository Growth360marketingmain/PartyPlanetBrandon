
-- Profiles: own-only SELECT
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Delivery bookings: admin-only SELECT
DROP POLICY IF EXISTS "Public can view active delivery bookings" ON public.delivery_bookings;
CREATE POLICY "Admins can view delivery bookings"
  ON public.delivery_bookings
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- For slot-availability checks we need anon/auth to know which (date, window_start)
-- pairs are taken WITHOUT exposing PII. Replace via a SECURITY DEFINER RPC.
CREATE OR REPLACE FUNCTION public.get_booked_delivery_slots(_date date)
RETURNS TABLE (window_start text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT window_start
  FROM public.delivery_bookings
  WHERE delivery_date = _date
    AND status IN ('reserved','confirmed');
$$;
REVOKE ALL ON FUNCTION public.get_booked_delivery_slots(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_booked_delivery_slots(date) TO anon, authenticated;

-- Lock down SECURITY DEFINER helpers from direct API execution.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_unmapped(text, text, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recompute_category_counts() FROM PUBLIC, anon, authenticated;
-- Keep service_role + postgres able to call them (default ownership grants).
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO service_role;
GRANT EXECUTE ON FUNCTION public.log_unmapped(text, text, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.recompute_category_counts() TO service_role;
