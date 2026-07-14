
-- checkout_failure_log: explicitly deny all client writes. Service role bypasses RLS.
CREATE POLICY "Deny client inserts on checkout_failure_log"
  ON public.checkout_failure_log
  FOR INSERT TO anon, authenticated
  WITH CHECK (false);

CREATE POLICY "Deny client updates on checkout_failure_log"
  ON public.checkout_failure_log
  FOR UPDATE TO anon, authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "Deny client deletes on checkout_failure_log"
  ON public.checkout_failure_log
  FOR DELETE TO anon, authenticated
  USING (false);

-- delivery_bookings: same explicit lockdown for PII-bearing table.
CREATE POLICY "Deny client inserts on delivery_bookings"
  ON public.delivery_bookings
  FOR INSERT TO anon, authenticated
  WITH CHECK (false);

CREATE POLICY "Deny client updates on delivery_bookings"
  ON public.delivery_bookings
  FOR UPDATE TO anon, authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "Deny client deletes on delivery_bookings"
  ON public.delivery_bookings
  FOR DELETE TO anon, authenticated
  USING (false);
