
-- 1) Drop permissive anon/authenticated SELECT policy on delivery_bookings.
--    Admin SELECT policy remains; edge functions use the service role.
DROP POLICY IF EXISTS "Anyone can see slot availability rows" ON public.delivery_bookings;

-- 2) Move has_role out of the API-exposed public schema.
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA private;

-- Ensure the roles that evaluate RLS policies can still execute it.
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role)
  TO anon, authenticated, service_role;
