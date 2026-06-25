
DROP FUNCTION IF EXISTS public.get_booked_delivery_slots(date);

CREATE OR REPLACE VIEW public.delivery_booking_slots
WITH (security_invoker = true) AS
SELECT delivery_date, window_start, window_end
FROM public.delivery_bookings
WHERE status IN ('reserved','confirmed');

-- Allow anon/auth to read taken slot times (no PII).
GRANT SELECT ON public.delivery_booking_slots TO anon, authenticated;

-- Public-read policy on underlying table limited to non-PII columns is not
-- possible via RLS, so add a permissive policy that exposes only the rows;
-- the view selects only safe columns and we never grant table SELECT.
DROP POLICY IF EXISTS "Anyone can see slot availability rows" ON public.delivery_bookings;
CREATE POLICY "Anyone can see slot availability rows"
  ON public.delivery_bookings
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('reserved','confirmed'));

-- Lock direct table SELECT to authenticated admins by removing anon table grant
-- and restricting authenticated table SELECT to the columns the view exposes.
REVOKE SELECT ON public.delivery_bookings FROM anon, authenticated;
GRANT SELECT (delivery_date, window_start, window_end) ON public.delivery_bookings TO anon, authenticated;
-- Admin full read remains via service_role + the admin policy already in place
-- (PostgREST will still column-filter for non-admin users).
