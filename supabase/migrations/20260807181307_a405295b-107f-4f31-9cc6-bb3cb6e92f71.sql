
-- Ensure every live product has a clean row so it can carry filter values
INSERT INTO public.products_clean (woo_product_id, sku, raw_name)
SELECT p.woo_id, p.sku, p.name
FROM public.products p
LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id
WHERE pc.woo_product_id IS NULL AND p.woo_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.derive_facets_from_text()
RETURNS TABLE(updated_rows integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE n int := 0;
BEGIN
  WITH src AS (
    SELECT pc.woo_product_id AS id,
           lower(coalesce(p.name, pc.raw_name, '')) AS nm,
           coalesce(p.category_slugs, '{}'::text[]) AS cs
    FROM public.products_clean pc
    JOIN public.products p ON p.woo_id = pc.woo_product_id
  ),
  derived AS (
    SELECT id, nm, cs,
      CASE
        WHEN nm ~ 'rose gold' THEN 'Rose Gold'
        WHEN nm ~ 'hot pink|magenta|fuchsia' THEN 'Hot Pink'
        WHEN nm ~ 'light blue|baby blue|pastel blue|caribbean blue|bermuda' THEN 'Light Blue'
        WHEN nm ~ 'navy' THEN 'Navy Blue'
        WHEN nm ~ 'lime green|kiwi' THEN 'Lime Green'
        WHEN nm ~ 'lavender|lilac' THEN 'Lavender'
        WHEN nm ~ '\mgold\M|golden' THEN 'Gold'
        WHEN nm ~ '\msilver\M|chrome' THEN 'Silver'
        WHEN nm ~ '\mblack\M' THEN 'Black'
        WHEN nm ~ '\mwhite\M|ivory' THEN 'White'
        WHEN nm ~ '\mred\M|burgundy|maroon' THEN 'Red'
        WHEN nm ~ '\mblue\M|turquoise|teal' THEN 'Blue'
        WHEN nm ~ '\mgreen\M|emerald|mint' THEN 'Green'
        WHEN nm ~ '\mpink\M|blush|rose\M' THEN 'Pink'
        WHEN nm ~ '\mpurple\M|violet|plum' THEN 'Purple'
        WHEN nm ~ '\morange\M|coral|peach' THEN 'Orange'
        WHEN nm ~ '\myellow\M|sunshine' THEN 'Yellow'
        WHEN nm ~ '\mbrown\M|chocolate|kraft' THEN 'Brown'
        WHEN nm ~ '\mtan\M|beige|sand\M|nude' THEN 'Tan'
        WHEN nm ~ 'clear|transparent|crystal' THEN 'Clear'
        WHEN nm ~ 'rainbow|multi[- ]?color|multicolour|assorted|asst' THEN 'Multicolor'
        ELSE NULL
      END AS color_family,
      CASE
        WHEN nm ~ 'dessert plate|luncheon plate|dinner plate|\mplates?\M' THEN 'Plates'
        WHEN nm ~ '\mnapkins?\M' THEN 'Napkins'
        WHEN nm ~ '\mcups?\M|tumbler' THEN 'Cups'
        WHEN nm ~ '\mbowls?\M' THEN 'Bowls'
        WHEN nm ~ 'cutlery|utensil' THEN 'Cutlery'
        WHEN nm ~ '\mforks?\M' THEN 'Forks'
        WHEN nm ~ '\mspoons?\M' THEN 'Spoons'
        WHEN nm ~ 'table ?cover|tablecloth|table ?cloth' THEN 'Table Covers'
        WHEN nm ~ 'letter balloon' THEN 'Letter Balloons'
        WHEN nm ~ 'number balloon' THEN 'Number Balloons'
        WHEN nm ~ 'latex balloon' THEN 'Latex Balloons'
        WHEN nm ~ 'foil balloon|mylar balloon' THEN 'Foil Balloons'
        WHEN nm ~ '\mballoons?\M' THEN 'Balloons'
        WHEN nm ~ 'balloon weight' THEN 'Balloon Weights'
        WHEN nm ~ '\mbanner\M|\mbunting\M' THEN 'Banner'
        WHEN nm ~ '\mgarland\M' THEN 'Garland'
        WHEN nm ~ 'backdrop' THEN 'Backdrop'
        WHEN nm ~ 'centerpiece' THEN 'Centerpiece'
        WHEN nm ~ 'confetti' THEN 'Confetti'
        WHEN nm ~ 'streamer' THEN 'Streamers'
        WHEN nm ~ 'tissue paper|paper shred' THEN 'Tissue Paper'
        WHEN nm ~ 'gift bag|gift ?wrap|wrapping paper' THEN 'Gift Bags'
        WHEN nm ~ 'loot bag|favor bag|treat bag|cello bag|goodie bag' THEN 'Favor Bag'
        WHEN nm ~ 'pinata|piñata' THEN 'Pinatas'
        WHEN nm ~ '\mcandles?\M' THEN 'Candles'
        WHEN nm ~ '\mwig\M|\mwigs\M' THEN 'Wig'
        WHEN nm ~ '\mmasks?\M' THEN 'Mask'
        WHEN nm ~ '\mgloves?\M' THEN 'Gloves'
        WHEN nm ~ '\mcape\M' THEN 'Cape'
        WHEN nm ~ '\mhats?\M|\mtiara\M|\mcrown\M' THEN 'Hats'
        WHEN nm ~ 'costume' THEN 'Costumes'
        WHEN nm ~ 'tattoo|favor|prize|sticker' THEN 'Party Favors'
        WHEN nm ~ 'necklace|bracelet|\mbeads?\M|earring' THEN 'Jewelry'
        WHEN nm ~ 'decoration|decor\M|hanging' THEN 'Decorations'
        ELSE NULL
      END AS product_type,
      CASE
        WHEN nm ~ 'spider|batman|superman|marvel|avenger|superhero|hulk|captain america|justice league|wonder woman' THEN 'Superhero'
        WHEN nm ~ 'princess|cinderella|belle|elsa|frozen|rapunzel' THEN 'Princess'
        WHEN nm ~ 'dinosaur|dino|t-rex|jurassic' THEN 'Dinosaur'
        WHEN nm ~ 'mermaid|under the sea' THEN 'Mermaid'
        WHEN nm ~ 'unicorn' THEN 'Unicorn'
        WHEN nm ~ 'football|soccer|baseball|basketball|hockey|golf|softball|sports' THEN 'Sports'
        WHEN nm ~ 'pirate' THEN 'Pirate'
        WHEN nm ~ 'luau|tropical|hawaii|flamingo|beach' THEN 'Beach & Tropical'
        WHEN nm ~ 'western|cowboy|cowgirl|rodeo' THEN 'Western'
        WHEN nm ~ 'horror|scary|zombie|voodoo|creepy' THEN 'Horror'
        WHEN nm ~ 'casino|poker|vegas' THEN 'Casino'
        WHEN nm ~ 'fiesta|mexican|cinco de mayo' THEN 'Fiesta'
        WHEN nm ~ 'rainbow' THEN 'Rainbow'
        WHEN nm ~ '1920s|1970s|1980s|1990s|disco|decades' THEN 'Decades'
        WHEN nm ~ 'hollywood|oscar|red carpet' THEN 'Hollywood'
        WHEN nm ~ 'harry potter|star wars|bluey|paw patrol|pokemon|sonic|mario|luigi|tmnt|barbie|stitch|encanto|minecraft|disney' THEN 'Movie & TV'
        ELSE NULL
      END AS theme,
      CASE
        WHEN nm ~ 'spider[- ]?man|spiderman' THEN 'Spider-Man'
        WHEN nm ~ 'batman' THEN 'Batman'
        WHEN nm ~ 'superman' THEN 'Superman'
        WHEN nm ~ 'harry potter' THEN 'Harry Potter'
        WHEN nm ~ 'star wars' THEN 'Star Wars'
        WHEN nm ~ 'bluey' THEN 'Bluey'
        WHEN nm ~ 'paw patrol' THEN 'Paw Patrol'
        WHEN nm ~ 'pokemon|pikachu' THEN 'Pokemon'
        WHEN nm ~ 'sonic' THEN 'Sonic the Hedgehog'
        WHEN nm ~ 'mario|luigi' THEN 'Super Mario'
        WHEN nm ~ 'tmnt|ninja turtle' THEN 'Teenage Mutant Ninja Turtles'
        WHEN nm ~ 'barbie' THEN 'Barbie'
        WHEN nm ~ 'stitch|lilo' THEN 'Stitch'
        WHEN nm ~ 'minnie mouse' THEN 'Minnie Mouse'
        WHEN nm ~ 'mickey mouse' THEN 'Mickey Mouse'
        WHEN nm ~ 'frozen|elsa' THEN 'Frozen'
        WHEN nm ~ 'encanto' THEN 'Encanto'
        WHEN nm ~ 'minecraft' THEN 'Minecraft'
        WHEN nm ~ 'baby shark' THEN 'Baby Shark'
        ELSE NULL
      END AS character_name,
      CASE
        WHEN nm ~ 'christmas|santa|xmas' OR 'christmas' = ANY(cs) THEN 'Christmas'
        WHEN nm ~ 'halloween|spooky' OR 'halloween' = ANY(cs) THEN 'Halloween'
        WHEN nm ~ 'easter' OR 'easter' = ANY(cs) THEN 'Easter'
        WHEN nm ~ 'thanksgiving|turkey day' THEN 'Thanksgiving'
        WHEN nm ~ 'valentine' THEN 'Valentine''s Day'
        WHEN nm ~ 'st\.? ?patrick|shamrock' THEN 'St. Patrick''s Day'
        WHEN nm ~ '4th of july|fourth of july|patriotic|usa flag|independence' THEN '4th of July'
        WHEN nm ~ 'new year' THEN 'New Year''s'
        WHEN nm ~ 'hanukkah|chanukah' THEN 'Hanukkah'
        WHEN nm ~ 'mother''?s day' THEN 'Mother''s Day'
        WHEN nm ~ 'father''?s day' THEN 'Father''s Day'
        ELSE NULL
      END AS holiday,
      CASE
        WHEN nm ~ 'first birthday|1st birthday' THEN 'First Birthday'
        WHEN nm ~ 'sweet 16|sweet sixteen' THEN 'Sweet 16'
        WHEN nm ~ 'quincea' THEN 'Quinceañera'
        WHEN nm ~ 'graduat|\mgrad\M' OR 'graduation' = ANY(cs) THEN 'Graduation'
        WHEN nm ~ 'baby shower|gender reveal|\mbaby\M' THEN 'Baby Shower'
        WHEN nm ~ 'wedding|bridal' THEN 'Wedding'
        WHEN nm ~ 'bachelorette' THEN 'Bachelorette'
        WHEN nm ~ 'anniversary' THEN 'Anniversary'
        WHEN nm ~ 'retirement' THEN 'Retirement'
        WHEN nm ~ 'birthday|\mbday\M' OR 'birthdays' = ANY(cs) THEN 'Birthday'
        WHEN nm ~ 'game day|tailgate' THEN 'Game Day'
        ELSE NULL
      END AS occasion,
      CASE
        WHEN 'latex' = ANY(cs) OR nm ~ 'latex' THEN 'Latex'
        WHEN nm ~ 'airloonz' THEN 'Airloonz'
        WHEN nm ~ 'airwalker' THEN 'Airwalker'
        WHEN nm ~ 'number balloon|\mnumber\M.*balloon' THEN 'Number'
        WHEN nm ~ 'letter balloon' THEN 'Letter'
        WHEN nm ~ 'bouquet' THEN 'Bouquet'
        WHEN 'mylar' = ANY(cs) OR nm ~ 'mylar|foil balloon' THEN 'Mylar'
        WHEN nm ~ 'balloon' THEN 'Foil'
        ELSE NULL
      END AS balloon_type,
      CASE
        WHEN nm ~ '\m5"|\m5 ?in' THEN '5"'
        WHEN nm ~ '\m11"|\m11 ?in' THEN '11"'
        WHEN nm ~ '\m17"|\m17 ?in' THEN '17"'
        WHEN nm ~ '\m24"|\m24 ?in' THEN '24"'
        WHEN nm ~ '\m36"|\m36 ?in' THEN '36"'
        WHEN nm ~ '260q' THEN '260Q'
        WHEN nm ~ '\m18"|\m18 ?in|\m15"|\m16"' THEN 'Standard 15–18"'
        WHEN nm ~ '\m2[0-9]"|\m3[0-4]"' THEN 'Supershape 19–34"'
        WHEN nm ~ '\m3[5-9]"|\m4[0-3]"' THEN 'Jumbo 35–43"'
        WHEN nm ~ '\m4[4-9]"|\m[5-9][0-9]"' THEN 'Jumbo Plus 44"+'
        ELSE NULL
      END AS balloon_size
    FROM src
  ),
  upd AS (
    UPDATE public.products_clean pc
    SET clean_color_family = COALESCE(pc.clean_color_family, d.color_family),
        clean_product_type = COALESCE(pc.clean_product_type, d.product_type),
        clean_theme        = COALESCE(pc.clean_theme, d.theme),
        clean_character    = COALESCE(pc.clean_character, d.character_name),
        clean_holiday      = COALESCE(pc.clean_holiday, d.holiday),
        clean_occasion     = COALESCE(pc.clean_occasion, d.occasion),
        clean_balloon_type = COALESCE(pc.clean_balloon_type, d.balloon_type),
        clean_balloon_size = COALESCE(pc.clean_balloon_size, d.balloon_size),
        last_cleaned_at    = now()
    FROM derived d
    WHERE pc.woo_product_id = d.id
      AND (
        (pc.clean_color_family IS NULL AND d.color_family IS NOT NULL) OR
        (pc.clean_product_type IS NULL AND d.product_type IS NOT NULL) OR
        (pc.clean_theme IS NULL AND d.theme IS NOT NULL) OR
        (pc.clean_character IS NULL AND d.character_name IS NOT NULL) OR
        (pc.clean_holiday IS NULL AND d.holiday IS NOT NULL) OR
        (pc.clean_occasion IS NULL AND d.occasion IS NOT NULL) OR
        (pc.clean_balloon_type IS NULL AND d.balloon_type IS NOT NULL) OR
        (pc.clean_balloon_size IS NULL AND d.balloon_size IS NOT NULL)
      )
    RETURNING 1
  )
  SELECT count(*)::int INTO n FROM upd;

  RETURN QUERY SELECT n;
END;
$fn$;

SELECT public.derive_facets_from_text();
