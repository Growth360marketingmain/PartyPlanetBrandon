
CREATE OR REPLACE FUNCTION public.classify_product(_woo_id bigint)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  p record;
  v_title text;
  v_haystack text;
  v_color text;
  v_color_secondary text[];
  v_color_hits int := 0;
  v_product_type text;
  v_category text;
  v_subcategory text;
  v_theme text;
  v_occasion text;
  v_audience text;
  v_size text;
  v_material text;
  v_pack_size text;
  v_balloon_type text;
  v_balloon_size text;
  v_holiday text;
  v_character text;
  v_brand text;
  v_inflation_eligible boolean;
  v_pickup_eligible boolean;
  v_shipping_eligible boolean;
  v_delivery_eligible boolean;
  v_price_range text;
  v_availability text;
  v_keywords text;
  v_confidence numeric := 0;
  v_signals int := 0;
  v_needs_review boolean := false;
  v_review_reason text := '';
  v_path text;
BEGIN
  SELECT * INTO p FROM public.products WHERE woo_id = _woo_id;
  IF NOT FOUND THEN RETURN; END IF;

  v_title := coalesce(p.name, '');
  v_haystack := lower(v_title || ' ' || coalesce(p.short_description, '') || ' ' || array_to_string(p.tags_norm, ' ') || ' ' || array_to_string(p.category_names, ' '));

  -- ---------- COLOR ----------
  IF array_length(p.color_family, 1) > 0 THEN
    v_color := normalize_to_taxonomy('color_family', p.color_family[1]);
    IF array_length(p.color_family, 1) > 1 THEN
      SELECT array_agg(DISTINCT normalize_to_taxonomy('color_family', c))
        FILTER (WHERE normalize_to_taxonomy('color_family', c) IS NOT NULL)
      INTO v_color_secondary FROM unnest(p.color_family[2:]) c;
    END IF;
  END IF;
  IF v_color IS NULL THEN
    IF v_haystack ~* '\yrose gold\y' THEN v_color := 'Rose Gold';
    ELSIF v_haystack ~* '\yhot pink\y|\yfuchsia\y|\ymagenta\y' THEN v_color := 'Hot Pink';
    ELSIF v_haystack ~* '\ynavy( blue)?\y' THEN v_color := 'Navy Blue';
    ELSIF v_haystack ~* '\ylight blue\y|\ybaby blue\y|\ysky blue\y|\yturquoise\y|\yteal\y' THEN v_color := 'Light Blue';
    ELSIF v_haystack ~* '\ylime( green)?\y|\ykiwi\y' THEN v_color := 'Lime Green';
    ELSIF v_haystack ~* '\yroyal blue\y|\yblue\y' THEN v_color := 'Blue';
    ELSIF v_haystack ~* '\ypink\y|\yrose\y' THEN v_color := 'Pink';
    ELSIF v_haystack ~* '\yred\y|\ycrimson\y|\yscarlet\y|\yburgundy\y' THEN v_color := 'Red';
    ELSIF v_haystack ~* '\ygreen\y|\yemerald\y|\yforest\y|\yhunter\y|\ymint\y' THEN v_color := 'Green';
    ELSIF v_haystack ~* '\yyellow\y' THEN v_color := 'Yellow';
    ELSIF v_haystack ~* '\yorange\y|\ypeach\y|\ycoral\y' THEN v_color := 'Orange';
    ELSIF v_haystack ~* '\ypurple\y|\yviolet\y|\yplum\y|\yeggplant\y' THEN v_color := 'Purple';
    ELSIF v_haystack ~* '\ylavender\y|\ylilac\y' THEN v_color := 'Lavender';
    ELSIF v_haystack ~* '\yblack\y|\yonyx\y|\yjet\y' THEN v_color := 'Black';
    ELSIF v_haystack ~* '\ywhite\y|\yivory\y|\ycream\y' THEN v_color := 'White';
    ELSIF v_haystack ~* '\ygold\y|\ychampagne\y' THEN v_color := 'Gold';
    ELSIF v_haystack ~* '\ysilver\y|\ychrome\y|\ygrey\y|\ygray\y' THEN v_color := 'Silver';
    ELSIF v_haystack ~* '\ybrown\y|\ychocolate\y|\ymocha\y' THEN v_color := 'Brown';
    ELSIF v_haystack ~* '\ytan\y|\ybeige\y|\ykhaki\y' THEN v_color := 'Tan';
    ELSIF v_haystack ~* '\yclear\y|\ytransparent\y' THEN v_color := 'Clear';
    ELSIF v_haystack ~* '\ymulti(-?colou?r(ed)?)?\y|\yrainbow\y' THEN v_color := 'Multicolor';
    ELSIF v_haystack ~* '\yassort(ed|ment)?\y' THEN v_color := 'Assorted';
    END IF;
  END IF;
  SELECT count(*) INTO v_color_hits FROM (VALUES
    ('red'),('pink'),('blue'),('green'),('yellow'),('orange'),('purple'),('black'),('white'),('gold'),('silver')
  ) c(name) WHERE v_haystack ~* ('\y' || c.name || '\y');
  IF v_color_hits >= 3 AND (v_color IS NULL OR v_color NOT IN ('Multicolor','Assorted')) THEN
    v_color := 'Multicolor';
  END IF;

  -- ---------- PRODUCT TYPE ----------
  v_product_type := normalize_to_taxonomy('product_type', p.product_type_norm);
  IF v_product_type IS NULL THEN
    IF v_haystack ~* '\ynumber balloon|\ynumber\s*\d' THEN v_product_type := 'Number Balloons';
    ELSIF v_haystack ~* '\yletter balloon' THEN v_product_type := 'Letter Balloons';
    ELSIF v_haystack ~* '\yfoil balloon|\ymylar\y' THEN v_product_type := 'Foil Balloons';
    ELSIF v_haystack ~* '\ylatex balloon|\y11"\s*latex|\ybag of \d+ latex|tuftex|balloonia' THEN v_product_type := 'Latex Balloons';
    ELSIF v_haystack ~* '\yballoon weight' THEN v_product_type := 'Balloon Weights';
    ELSIF v_haystack ~* '\yballoon' THEN v_product_type := 'Balloons';
    ELSIF v_haystack ~* '\yplates?\y' THEN v_product_type := 'Plates';
    ELSIF v_haystack ~* '\ynapkins?\y' THEN v_product_type := 'Napkins';
    ELSIF v_haystack ~* '\ycups?\y|\ytumblers?\y' THEN v_product_type := 'Cups';
    ELSIF v_haystack ~* '\yforks?\y' THEN v_product_type := 'Forks';
    ELSIF v_haystack ~* '\yknives\y|\yknife\y' THEN v_product_type := 'Knives';
    ELSIF v_haystack ~* '\yspoons?\y' THEN v_product_type := 'Spoons';
    ELSIF v_haystack ~* '\ytable ?cover|\ytablecloth|\ytable ?cloth' THEN v_product_type := 'Table Covers';
    ELSIF v_haystack ~* '\ycandles?\y' THEN v_product_type := 'Candles';
    ELSIF v_haystack ~* '\ygift bag|\ytreat bag|\yfavor bag|\yloot bag' THEN v_product_type := 'Gift Bags';
    ELSIF v_haystack ~* '\ypinata' THEN v_product_type := 'Pinatas';
    ELSIF v_haystack ~* '\ystreamers?\y' THEN v_product_type := 'Streamers';
    ELSIF v_haystack ~* '\yconfetti\y' THEN v_product_type := 'Confetti';
    ELSIF v_haystack ~* '\ywig\y' THEN v_product_type := 'Wigs';
    ELSIF v_haystack ~* '\ymask\y' THEN v_product_type := 'Masks';
    ELSIF v_haystack ~* '\ymakeup|\yface paint|\yhair spray|\yhairspray' THEN v_product_type := 'Makeup';
    ELSIF v_haystack ~* '\yhats?\y|\ytiara\y|\ycrown\y|\yheadband\y|\yboppers?\y' THEN v_product_type := 'Hats';
    ELSIF v_haystack ~* '\ycostume\y' THEN v_product_type := 'Costumes';
    ELSIF v_haystack ~* '\yribbon\y' THEN v_product_type := 'Ribbon';
    ELSIF v_haystack ~* '\yfavors?\y|\ybracelets?\y|\ynecklace\y' THEN v_product_type := 'Party Favors';
    ELSIF v_haystack ~* '\ydecoration|\ycenterpiece|\ybanner\y|\ygarland\y|\ycake topper' THEN v_product_type := 'Decorations';
    END IF;
  END IF;

  -- ---------- BALLOON TYPE / SIZE ----------
  v_balloon_type := normalize_to_taxonomy('balloon_type', p.balloon_type);
  IF v_balloon_type IS NULL THEN
    IF v_haystack ~* '\yairloonz\y' THEN v_balloon_type := 'Airloonz';
    ELSIF v_haystack ~* '\yairwalker' THEN v_balloon_type := 'Airwalker';
    ELSIF v_haystack ~* '\yorbz?\y' THEN v_balloon_type := 'Orb';
    ELSIF v_haystack ~* '\ycubez?\y' THEN v_balloon_type := 'Cube';
    ELSIF v_haystack ~* '\ydiamondz?\y' THEN v_balloon_type := 'Diamond';
    ELSIF v_haystack ~* '\ynumber\y.*balloon|balloon.*\ynumber\y' THEN v_balloon_type := 'Number';
    ELSIF v_haystack ~* '\yletter\y.*balloon' THEN v_balloon_type := 'Letter';
    ELSIF v_haystack ~* '\yfoil\y|\ymylar\y' THEN v_balloon_type := 'Foil';
    ELSIF v_haystack ~* '\ylatex\y|tuftex|balloonia' THEN v_balloon_type := 'Latex';
    ELSIF v_haystack ~* '\ysupershape|\yshape balloon' THEN v_balloon_type := 'Shape';
    END IF;
  END IF;
  IF v_balloon_type IS NOT NULL THEN
    IF v_haystack ~* '\y5"|\y5 inch' THEN v_balloon_size := '5"';
    ELSIF v_haystack ~* '\y11"|\y11 inch' THEN v_balloon_size := '11"';
    ELSIF v_haystack ~* '\y17"|\y17 inch' THEN v_balloon_size := '17"';
    ELSIF v_haystack ~* '\y24"|\y24 inch' THEN v_balloon_size := '24"';
    ELSIF v_haystack ~* '\y34"|\y34 inch|\y36"|\y36 inch' THEN v_balloon_size := '36"';
    ELSIF v_haystack ~* '\y260q\y' THEN v_balloon_size := '260Q';
    ELSIF v_haystack ~* '\y1[5-8]"|\y1[5-8] inch|\ystandard\y' THEN v_balloon_size := 'Standard 15–18"';
    ELSIF v_haystack ~* '\ysupershape\y|\y(19|2[0-9]|3[0-4])"' THEN v_balloon_size := 'Supershape 19–34"';
    ELSIF v_haystack ~* '\yjumbo plus|\y4[4-9]"|\y5\d"' THEN v_balloon_size := 'Jumbo Plus 44"+';
    ELSIF v_haystack ~* '\yjumbo\y|\y3[5-9]"|\y4[0-3]"' THEN v_balloon_size := 'Jumbo 35–43"';
    END IF;
  END IF;

  -- ---------- THEME / OCCASION / HOLIDAY ----------
  IF array_length(p.theme, 1) > 0 THEN
    v_theme := normalize_to_taxonomy('theme', p.theme[1]);
  END IF;
  IF v_theme IS NULL THEN
    SELECT filter_value INTO v_theme FROM public.filter_taxonomy
     WHERE filter_group = 'theme' AND is_active = true
       AND v_haystack ~* ('\y' || lower(filter_value) || '\y')
     ORDER BY length(filter_value) DESC LIMIT 1;
  END IF;

  IF array_length(p.occasion, 1) > 0 THEN
    v_occasion := normalize_to_taxonomy('occasion', p.occasion[1]);
  END IF;
  IF v_occasion IS NULL THEN
    IF v_haystack ~* '\yfirst birthday|\y1st birthday' THEN v_occasion := 'First Birthday';
    ELSIF v_haystack ~* '\ysweet 16|\ysweet sixteen' THEN v_occasion := 'Sweet 16';
    ELSIF v_haystack ~* '\ybaby shower' THEN v_occasion := 'Baby Shower';
    ELSIF v_haystack ~* '\ygraduation\y|\ygrad\y' THEN v_occasion := 'Graduation';
    ELSIF v_haystack ~* '\ywedding\y|\ybridal\y' THEN v_occasion := 'Wedding';
    ELSIF v_haystack ~* '\ybachelorette' THEN v_occasion := 'Bachelorette';
    ELSIF v_haystack ~* '\yanniversary' THEN v_occasion := 'Anniversary';
    ELSIF v_haystack ~* '\yretirement' THEN v_occasion := 'Retirement';
    ELSIF v_haystack ~* '\ybirthday|\yhbd\y' THEN v_occasion := 'Birthday';
    ELSIF v_haystack ~* '\yquincea' THEN v_occasion := 'Quinceañera';
    END IF;
  END IF;

  IF array_length(p.holiday, 1) > 0 THEN
    v_holiday := normalize_to_taxonomy('holiday', p.holiday[1]);
  END IF;
  IF v_holiday IS NULL THEN
    SELECT filter_value INTO v_holiday FROM public.filter_taxonomy
     WHERE filter_group = 'holiday' AND is_active = true
       AND v_haystack ~* ('\y' || lower(filter_value) || '\y')
     ORDER BY length(filter_value) DESC LIMIT 1;
  END IF;

  -- ---------- AUDIENCE / SIZE / MATERIAL / PACK ----------
  IF p.age_group IS NOT NULL THEN v_audience := normalize_to_taxonomy('audience', p.age_group); END IF;
  IF v_audience IS NULL THEN
    IF v_haystack ~* '\ywomen|\ywoman|\yladies' THEN v_audience := 'Women';
    ELSIF v_haystack ~* '\ymen\y|\yman\y' THEN v_audience := 'Men';
    ELSIF v_haystack ~* '\ygirls?\y' THEN v_audience := 'Girls';
    ELSIF v_haystack ~* '\yboys?\y' THEN v_audience := 'Boys';
    ELSIF v_haystack ~* '\ytoddlers?\y' THEN v_audience := 'Toddlers';
    ELSIF v_haystack ~* '\ybaby|\yinfant' THEN v_audience := 'Baby';
    ELSIF v_haystack ~* '\yteens?\y' THEN v_audience := 'Teen';
    ELSIF v_haystack ~* '\ykids?\y|\ychildren' THEN v_audience := 'Kids';
    ELSIF v_haystack ~* '\yadult' THEN v_audience := 'Adult';
    ELSIF v_haystack ~* '\ypet\y|\ydog\y|\ycat\y' THEN v_audience := 'Pet';
    END IF;
  END IF;

  IF p.size_group IS NOT NULL THEN v_size := normalize_to_taxonomy('size', p.size_group); END IF;
  IF v_size IS NULL THEN
    IF v_haystack ~* '\yplus size\y' THEN v_size := 'Plus Size';
    ELSIF v_haystack ~* '\yone size\y|\yo/?s\y' THEN v_size := 'One Size';
    ELSIF v_haystack ~* '\yxxl\y' THEN v_size := 'XXL';
    ELSIF v_haystack ~* '\yxl\y' THEN v_size := 'XL';
    ELSIF v_haystack ~* '\ysmall\y|\ysm\y' THEN v_size := 'Small';
    ELSIF v_haystack ~* '\ymedium\y|\ymd\y' THEN v_size := 'Medium';
    ELSIF v_haystack ~* '\ylarge\y|\ylg\y' THEN v_size := 'Large';
    END IF;
  END IF;

  IF array_length(p.material, 1) > 0 THEN
    v_material := normalize_to_taxonomy('material', p.material[1]);
  END IF;
  IF v_material IS NULL THEN
    IF v_haystack ~* '\yplastic\y' THEN v_material := 'Plastic';
    ELSIF v_haystack ~* '\ypaper\y' THEN v_material := 'Paper';
    ELSIF v_haystack ~* '\yfoil\y|\ymylar\y' THEN v_material := 'Foil';
    ELSIF v_haystack ~* '\ylatex\y|\yrubber\y' THEN v_material := 'Latex';
    ELSIF v_haystack ~* '\yfabric\y|\ycloth\y|\ypolyester\y' THEN v_material := 'Fabric';
    ELSIF v_haystack ~* '\ymetallic\y' THEN v_material := 'Metallic';
    ELSIF v_haystack ~* '\ycardboard\y' THEN v_material := 'Cardboard';
    ELSIF v_haystack ~* '\yvinyl\y' THEN v_material := 'Vinyl';
    END IF;
  END IF;

  IF p.pack_count IS NOT NULL THEN
    v_pack_size := CASE p.pack_count
      WHEN 1 THEN 'Single' WHEN 2 THEN '2 Count' WHEN 4 THEN '4 Count'
      WHEN 6 THEN '6 Count' WHEN 8 THEN '8 Count' WHEN 10 THEN '10 Count'
      WHEN 12 THEN '12 Count' WHEN 16 THEN '16 Count' WHEN 20 THEN '20 Count'
      WHEN 24 THEN '24 Count' WHEN 25 THEN '25 Count' WHEN 50 THEN '50 Count'
      WHEN 100 THEN '100 Count' ELSE NULL END;
  END IF;
  IF v_pack_size IS NULL THEN
    -- detect "<n>ct" / "<n> count" in title
    IF v_title ~* '\y(\d{1,3})\s*ct\y' OR v_title ~* '\y(\d{1,3})\s*count\y' THEN
      v_pack_size := COALESCE((
        SELECT CASE n
          WHEN 1 THEN 'Single' WHEN 2 THEN '2 Count' WHEN 4 THEN '4 Count'
          WHEN 6 THEN '6 Count' WHEN 8 THEN '8 Count' WHEN 10 THEN '10 Count'
          WHEN 12 THEN '12 Count' WHEN 16 THEN '16 Count' WHEN 20 THEN '20 Count'
          WHEN 24 THEN '24 Count' WHEN 25 THEN '25 Count' WHEN 50 THEN '50 Count'
          WHEN 100 THEN '100 Count' END
        FROM (
          SELECT (regexp_match(v_title, '(\d{1,3})\s*(?:ct|count)', 'i'))[1]::int AS n
        ) s
      ), 'Assorted Pack');
    END IF;
  END IF;

  -- ---------- CHARACTER / BRAND ----------
  IF array_length(p.character_name, 1) > 0 THEN v_character := p.character_name[1]; END IF;
  v_brand := p.brand;

  -- ---------- CATEGORY ----------
  IF v_balloon_type IS NOT NULL OR v_product_type IN ('Balloons','Latex Balloons','Foil Balloons','Number Balloons','Letter Balloons','Balloon Weights') THEN
    v_category := 'Balloons';
    v_subcategory := COALESCE(
      CASE v_balloon_type
        WHEN 'Latex' THEN 'Latex Balloons'
        WHEN 'Foil' THEN 'Foil Balloons'
        WHEN 'Mylar' THEN 'Foil Balloons'
        WHEN 'Number' THEN 'Number Balloons'
        WHEN 'Letter' THEN 'Letter Balloons'
        ELSE NULL
      END,
      v_product_type
    );
  ELSIF v_product_type IN ('Costumes','Wigs','Masks','Makeup','Hats','Props','Costume Accessories') THEN
    v_category := 'Costumes';
    v_subcategory := v_product_type;
  ELSIF v_product_type IN ('Plates','Napkins','Cups','Forks','Knives','Spoons','Table Covers') THEN
    v_category := 'Tableware';
    v_subcategory := v_product_type;
  ELSIF v_holiday IS NOT NULL THEN
    v_category := 'Seasonal & Holiday';
    v_subcategory := v_holiday;
  ELSIF v_theme IS NOT NULL OR v_occasion IS NOT NULL THEN
    v_category := 'Themes & Occasions';
    v_subcategory := COALESCE(v_theme, v_occasion);
  ELSIF v_product_type IS NOT NULL THEN
    v_category := 'Party Supplies';
    v_subcategory := v_product_type;
  ELSE
    v_category := 'Party Supplies';
  END IF;

  v_path := v_category || COALESCE(' > ' || v_subcategory, '');

  -- ---------- FULFILLMENT ----------
  IF v_haystack ~* '\ybouquet\y' THEN
    v_pickup_eligible := true; v_delivery_eligible := true; v_shipping_eligible := false;
    v_inflation_eligible := true;
  ELSIF v_balloon_type = 'Latex' OR v_product_type = 'Latex Balloons' THEN
    v_pickup_eligible := true; v_delivery_eligible := false; v_shipping_eligible := true;
    v_inflation_eligible := false;
  ELSIF v_balloon_type IS NOT NULL OR v_product_type IN ('Foil Balloons','Number Balloons','Letter Balloons','Balloons') THEN
    v_pickup_eligible := true; v_delivery_eligible := false; v_shipping_eligible := true;
    v_inflation_eligible := true;
  ELSE
    v_pickup_eligible := true; v_delivery_eligible := false; v_shipping_eligible := true;
    v_inflation_eligible := false;
  END IF;

  -- ---------- PRICE RANGE / AVAILABILITY ----------
  v_price_range := CASE
    WHEN p.price IS NULL THEN NULL
    WHEN p.price < 5 THEN 'Under $5'
    WHEN p.price < 15 THEN '$5 – $15'
    WHEN p.price < 30 THEN '$15 – $30'
    WHEN p.price < 60 THEN '$30 – $60'
    ELSE '$60+'
  END;
  v_availability := CASE
    WHEN p.stock_status = 'instock' THEN 'In Stock'
    WHEN p.stock_status = 'outofstock' THEN 'Out of Stock'
    WHEN p.stock_status = 'onbackorder' THEN 'Backorder'
    ELSE 'Unknown'
  END;

  -- ---------- KEYWORDS ----------
  v_keywords := lower(concat_ws(' ',
    v_title, v_product_type, v_color, v_theme, v_occasion, v_character,
    v_balloon_type, v_balloon_size, v_holiday, v_audience, v_brand,
    array_to_string(p.tags_norm, ' ')
  ));

  -- ---------- CONFIDENCE ----------
  v_signals := 0;
  IF v_color IS NOT NULL THEN v_signals := v_signals + 1; END IF;
  IF v_product_type IS NOT NULL THEN v_signals := v_signals + 2; END IF;
  IF v_category IS NOT NULL THEN v_signals := v_signals + 1; END IF;
  IF v_theme IS NOT NULL THEN v_signals := v_signals + 1; END IF;
  IF v_occasion IS NOT NULL THEN v_signals := v_signals + 1; END IF;
  IF v_audience IS NOT NULL THEN v_signals := v_signals + 1; END IF;
  v_confidence := LEAST(1.0, v_signals::numeric / 7.0);

  IF v_product_type IS NULL THEN
    v_needs_review := true;
    v_review_reason := 'Missing product type';
  ELSIF v_color IS NULL AND v_category IN ('Tableware','Party Supplies','Balloons') THEN
    v_needs_review := true;
    v_review_reason := 'Missing color';
  ELSIF v_confidence < 0.4 THEN
    v_needs_review := true;
    v_review_reason := 'Low confidence';
  END IF;

  -- ---------- UPSERT ----------
  INSERT INTO public.products_clean (
    woo_product_id, sku, raw_name, clean_title,
    clean_primary_category, clean_subcategory, clean_category_path,
    clean_product_type, clean_color_family, clean_color_secondary,
    clean_theme, clean_occasion, clean_character, clean_audience,
    clean_size, clean_material, clean_pack_size, clean_brand, clean_holiday,
    clean_balloon_type, clean_balloon_size,
    clean_inflation_eligible, clean_pickup_eligible, clean_shipping_eligible, clean_delivery_eligible,
    clean_price_range, clean_availability_status, clean_search_keywords,
    confidence_score, needs_review, review_reason, last_cleaned_at
  ) VALUES (
    p.woo_id, p.sku, p.name, p.name,
    v_category, v_subcategory, v_path,
    v_product_type, v_color, v_color_secondary,
    v_theme, v_occasion, v_character, v_audience,
    v_size, v_material, v_pack_size, v_brand, v_holiday,
    v_balloon_type, v_balloon_size,
    v_inflation_eligible, v_pickup_eligible, v_shipping_eligible, v_delivery_eligible,
    v_price_range, v_availability, v_keywords,
    v_confidence, v_needs_review, NULLIF(v_review_reason,''), now()
  )
  ON CONFLICT (woo_product_id) DO UPDATE SET
    sku = EXCLUDED.sku,
    raw_name = EXCLUDED.raw_name,
    clean_title = EXCLUDED.clean_title,
    clean_primary_category = EXCLUDED.clean_primary_category,
    clean_subcategory = EXCLUDED.clean_subcategory,
    clean_category_path = EXCLUDED.clean_category_path,
    clean_product_type = EXCLUDED.clean_product_type,
    clean_color_family = EXCLUDED.clean_color_family,
    clean_color_secondary = EXCLUDED.clean_color_secondary,
    clean_theme = EXCLUDED.clean_theme,
    clean_occasion = EXCLUDED.clean_occasion,
    clean_character = EXCLUDED.clean_character,
    clean_audience = EXCLUDED.clean_audience,
    clean_size = EXCLUDED.clean_size,
    clean_material = EXCLUDED.clean_material,
    clean_pack_size = EXCLUDED.clean_pack_size,
    clean_brand = EXCLUDED.clean_brand,
    clean_holiday = EXCLUDED.clean_holiday,
    clean_balloon_type = EXCLUDED.clean_balloon_type,
    clean_balloon_size = EXCLUDED.clean_balloon_size,
    clean_inflation_eligible = EXCLUDED.clean_inflation_eligible,
    clean_pickup_eligible = EXCLUDED.clean_pickup_eligible,
    clean_shipping_eligible = EXCLUDED.clean_shipping_eligible,
    clean_delivery_eligible = EXCLUDED.clean_delivery_eligible,
    clean_price_range = EXCLUDED.clean_price_range,
    clean_availability_status = EXCLUDED.clean_availability_status,
    clean_search_keywords = EXCLUDED.clean_search_keywords,
    confidence_score = EXCLUDED.confidence_score,
    needs_review = EXCLUDED.needs_review,
    review_reason = EXCLUDED.review_reason,
    last_cleaned_at = now();

  PERFORM apply_product_overrides(p.woo_id);
END;
$$;
