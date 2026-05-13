-- Canonicalize pa_balloon_size_group labels for the storefront filter.
-- 1) Rename "SuperShape" → "Super Shape" (matches the new spec).
UPDATE public.products
   SET size_group = 'Super Shape'
 WHERE size_group = 'SuperShape';

-- 2) AirWalker / AirLoonz override: any balloon whose name contains
--    "AirWalker", "Air Walker", "AirLoonz" or "Air Loonz" should use the
--    AirWalker / AirLoonz size group regardless of numeric inches.
UPDATE public.products
   SET size_group = 'AirWalker / AirLoonz'
 WHERE name ~* '\m(air ?walker|air ?loonz)\M'
   AND (
        'mylar'  = ANY (category_slugs)
     OR 'shapes' = ANY (category_slugs)
     OR 'airloonz-airwalker' = ANY (category_slugs)
   );