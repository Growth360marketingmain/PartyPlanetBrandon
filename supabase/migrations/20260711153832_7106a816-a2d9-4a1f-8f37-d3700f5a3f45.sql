
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders"
ON public.orders
FOR SELECT
TO authenticated
USING (
  email IS NOT NULL
  AND lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  AND COALESCE((auth.jwt() ->> 'email_verified')::boolean, false) = true
);

COMMENT ON TABLE public.product_filter_overrides IS 'Admin-only configuration table. Intentionally has no public SELECT policy (fail-closed). Storefront does not read this table client-side; overrides are applied server-side via apply_product_overrides().';
