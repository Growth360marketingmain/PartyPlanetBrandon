
CREATE OR REPLACE FUNCTION public.derive_facets_from_categories()
RETURNS TABLE(updated_rows integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE n int := 0;
BEGIN
  WITH src AS (
    SELECT pc.woo_product_id AS id,
           coalesce(p.category_slugs, '{}'::text[]) AS cs
    FROM public.products_clean pc
    JOIN public.products p ON p.woo_id = pc.woo_product_id
  ),
  derived AS (
    SELECT id,
      CASE
        WHEN 'rose-gold' = ANY(cs) THEN 'Rose Gold'
        WHEN 'hot-pink' = ANY(cs) THEN 'Hot Pink'
        WHEN 'light-blue' = ANY(cs) OR 'bermuda-blue' = ANY(cs) OR 'pastel-blue' = ANY(cs) THEN 'Light Blue'
        WHEN 'navy-blue' = ANY(cs) OR 'navy' = ANY(cs) THEN 'Navy Blue'
        WHEN 'lime-green' = ANY(cs) THEN 'Lime Green'
        WHEN 'lavender' = ANY(cs) THEN 'Lavender'
        WHEN 'gold' = ANY(cs) THEN 'Gold'
        WHEN 'silver' = ANY(cs) THEN 'Silver'
        WHEN 'black' = ANY(cs) THEN 'Black'
        WHEN 'white' = ANY(cs) OR 'ivory' = ANY(cs) THEN 'White'
        WHEN 'red' = ANY(cs) THEN 'Red'
        WHEN 'blue' = ANY(cs) THEN 'Blue'
        WHEN 'green' = ANY(cs) THEN 'Green'
        WHEN 'pink' = ANY(cs) THEN 'Pink'
        WHEN 'purple' = ANY(cs) THEN 'Purple'
        WHEN 'orange' = ANY(cs) THEN 'Orange'
        WHEN 'yellow' = ANY(cs) THEN 'Yellow'
        WHEN 'brown' = ANY(cs) THEN 'Brown'
        WHEN 'tan' = ANY(cs) THEN 'Tan'
        WHEN 'clear' = ANY(cs) THEN 'Clear'
        WHEN 'assorted' = ANY(cs) OR 'multicolor' = ANY(cs) THEN 'Multicolor'
        ELSE NULL
      END AS color_family,
      CASE
        WHEN 'latex' = ANY(cs) THEN 'Latex'
        WHEN 'airloonz-airwalkers' = ANY(cs) THEN 'Airloonz'
        WHEN 'number-balloons' = ANY(cs) THEN 'Number'
        WHEN 'letter-balloons' = ANY(cs) THEN 'Letter'
        WHEN 'balloon-bouquets' = ANY(cs) THEN 'Bouquet'
        WHEN 'balloon-accessories' = ANY(cs) OR 'balloon-weights' = ANY(cs) THEN 'Balloon Accessory'
        WHEN 'mylar' = ANY(cs) THEN 'Mylar'
        ELSE NULL
      END AS balloon_type,
      CASE
        WHEN '5-inch' = ANY(cs) THEN '5"'
        WHEN '11-inch' = ANY(cs) THEN '11"'
        WHEN '17-inch' = ANY(cs) THEN '17"'
        WHEN '24-inch' = ANY(cs) THEN '24"'
        WHEN '36-inch' = ANY(cs) THEN '36"'
        WHEN '260q-twisting-balloons' = ANY(cs) THEN '260Q'
        WHEN 'standard' = ANY(cs) THEN 'Standard 15–18"'
        WHEN 'super-shape' = ANY(cs) OR 'shapes' = ANY(cs) THEN 'Supershape 19–34"'
        WHEN 'jumbo-plus' = ANY(cs) THEN 'Jumbo Plus 44"+'
        WHEN 'jumbo' = ANY(cs) THEN 'Jumbo 35–43"'
        ELSE NULL
      END AS balloon_size,
      CASE
        WHEN 'christmas' = ANY(cs) OR 'christmas-seasonal' = ANY(cs) THEN 'Christmas'
        WHEN 'halloween' = ANY(cs) THEN 'Halloween'
        WHEN 'easter' = ANY(cs) THEN 'Easter'
        WHEN 'thanksgiving' = ANY(cs) THEN 'Thanksgiving'
        WHEN 'valentines-day' = ANY(cs) OR 'valentines-day-seasonal' = ANY(cs) THEN 'Valentine''s Day'
        WHEN 'st-patricks-day-seasonal' = ANY(cs) OR 'st-patricks-day' = ANY(cs) THEN 'St. Patrick''s Day'
        WHEN 'patriotic' = ANY(cs) OR '4th-of-july' = ANY(cs) THEN '4th of July'
        WHEN 'new-years' = ANY(cs) OR 'new-years-eve' = ANY(cs) THEN 'New Year''s'
        WHEN 'hanukkah' = ANY(cs) THEN 'Hanukkah'
        WHEN 'mothers-day' = ANY(cs) THEN 'Mother''s Day'
        WHEN 'fathers-day' = ANY(cs) THEN 'Father''s Day'
        ELSE NULL
      END AS holiday,
      CASE
        WHEN 'graduation' = ANY(cs) OR 'generic-graduation' = ANY(cs) OR 'highschool' = ANY(cs) THEN 'Graduation'
        WHEN 'baby-shower' = ANY(cs) THEN 'Baby Shower'
        WHEN 'wedding' = ANY(cs) OR 'bridal-shower' = ANY(cs) THEN 'Wedding'
        WHEN 'bachelorette' = ANY(cs) THEN 'Bachelorette'
        WHEN 'anniversary' = ANY(cs) THEN 'Anniversary'
        WHEN 'retirement' = ANY(cs) THEN 'Retirement'
        WHEN 'quinceanera' = ANY(cs) THEN 'Quinceañera'
        WHEN 'birthdays' = ANY(cs) OR 'birthday-balloons' = ANY(cs) OR 'milestone-birthday' = ANY(cs) THEN 'Birthday'
        ELSE NULL
      END AS occasion,
      CASE
        WHEN 'balloon-weights' = ANY(cs) THEN 'Balloon Weights'
        WHEN 'number-balloons' = ANY(cs) THEN 'Number Balloons'
        WHEN 'letter-balloons' = ANY(cs) THEN 'Letter Balloons'
        WHEN 'latex' = ANY(cs) THEN 'Latex Balloons'
        WHEN 'mylar' = ANY(cs) THEN 'Foil Balloons'
        WHEN 'balloons' = ANY(cs) THEN 'Balloons'
        WHEN 'wigs' = ANY(cs) THEN 'Wig'
        WHEN 'masks' = ANY(cs) THEN 'Mask'
        WHEN 'hats' = ANY(cs) THEN 'Hats'
        WHEN 'candles' = ANY(cs) THEN 'Candles'
        WHEN 'streamers' = ANY(cs) THEN 'Streamers'
        WHEN 'ribbon' = ANY(cs) THEN 'Ribbon'
        WHEN 'gift-bags' = ANY(cs) THEN 'Gift Bags'
        WHEN 'favor-bags' = ANY(cs) THEN 'Favor Bag'
        WHEN 'party-favors' = ANY(cs) THEN 'Party Favors'
        WHEN 'costumes' = ANY(cs) OR 'kids-costumes' = ANY(cs) OR 'womens-costumes' = ANY(cs) OR 'mens-costumes' = ANY(cs) THEN 'Costumes'
        ELSE NULL
      END AS product_type
    FROM src
  ),
  upd AS (
    UPDATE public.products_clean pc
    SET clean_color_family = COALESCE(pc.clean_color_family, d.color_family),
        clean_balloon_type = COALESCE(pc.clean_balloon_type, d.balloon_type),
        clean_balloon_size = COALESCE(pc.clean_balloon_size, d.balloon_size),
        clean_holiday      = COALESCE(pc.clean_holiday, d.holiday),
        clean_occasion     = COALESCE(pc.clean_occasion, d.occasion),
        clean_product_type = COALESCE(pc.clean_product_type, d.product_type),
        last_cleaned_at    = now()
    FROM derived d
    WHERE pc.woo_product_id = d.id
      AND (
        (pc.clean_color_family IS NULL AND d.color_family IS NOT NULL) OR
        (pc.clean_balloon_type IS NULL AND d.balloon_type IS NOT NULL) OR
        (pc.clean_balloon_size IS NULL AND d.balloon_size IS NOT NULL) OR
        (pc.clean_holiday IS NULL AND d.holiday IS NOT NULL) OR
        (pc.clean_occasion IS NULL AND d.occasion IS NOT NULL) OR
        (pc.clean_product_type IS NULL AND d.product_type IS NOT NULL)
      )
    RETURNING 1
  )
  SELECT count(*)::int INTO n FROM upd;
  RETURN QUERY SELECT n;
END;
$fn$;

REVOKE ALL ON FUNCTION public.derive_facets_from_categories() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.derive_facets_from_categories() TO service_role;

SELECT public.derive_facets_from_categories();
