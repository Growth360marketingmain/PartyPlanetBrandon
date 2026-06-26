
-- ============================================================
-- Helpers: normalize a raw value against the approved taxonomy
-- ============================================================
CREATE OR REPLACE FUNCTION public.normalize_to_taxonomy(_group text, _raw text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT filter_value
  FROM public.filter_taxonomy
  WHERE filter_group = _group
    AND is_active = true
    AND (
      lower(filter_value) = lower(_raw)
      OR lower(slug) = lower(regexp_replace(coalesce(_raw,''), '[^a-zA-Z0-9]+', '-', 'g'))
    )
  LIMIT 1;
$$;

-- ============================================================
-- classify_product(woo_id) — main classifier
-- ============================================================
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
  -- priority: existing normalized field → title patterns
  IF array_length(p.color_family, 1) > 0 THEN
    v_color := normalize_to_taxonomy('color_family', p.color_family[1]);
    IF array_length(p.color_family, 1) > 1 THEN
      SELECT array_agg(DISTINCT normalize_to_taxonomy('color_family', c))
        FILTER (WHERE normalize_to_taxonomy('color_family', c) IS NOT NULL)
      INTO v_color_secondary FROM unnest(p.color_family[2:]) c;
    END IF;
  END IF;
  IF v_color IS NULL THEN
    -- title scan, ordered to prefer compound colors first
    IF v_haystack ~* '\mrose gold\M' THEN v_color := 'Rose Gold';
    ELSIF v_haystack ~* '\mhot pink\M' THEN v_color := 'Hot Pink';
    ELSIF v_haystack ~* '\mnavy( blue)?\M' THEN v_color := 'Navy Blue';
    ELSIF v_haystack ~* '\mlight blue\M|\mbaby blue\M|\msky blue\M' THEN v_color := 'Light Blue';
    ELSIF v_haystack ~* '\mlime( green)?\M' THEN v_color := 'Lime Green';
    ELSIF v_haystack ~* '\mroyal blue\M|\bblue\b' THEN v_color := 'Blue';
    ELSIF v_haystack ~* '\bpink\b|\brose\b' THEN v_color := 'Pink';
    ELSIF v_haystack ~* '\bred\b|\bcrimson\b|\bscarlet\b' THEN v_color := 'Red';
    ELSIF v_haystack ~* '\bgreen\b|\bemerald\b|\bforest\b' THEN v_color := 'Green';
    ELSIF v_haystack ~* '\byellow\b' THEN v_color := 'Yellow';
    ELSIF v_haystack ~* '\borange\b' THEN v_color := 'Orange';
    ELSIF v_haystack ~* '\bpurple\b|\bviolet\b' THEN v_color := 'Purple';
    ELSIF v_haystack ~* '\blavender\b|\blilac\b' THEN v_color := 'Lavender';
    ELSIF v_haystack ~* '\bblack\b|\bonyx\b' THEN v_color := 'Black';
    ELSIF v_haystack ~* '\bwhite\b|\bivory\b' THEN v_color := 'White';
    ELSIF v_haystack ~* '\bgold\b' THEN v_color := 'Gold';
    ELSIF v_haystack ~* '\bsilver\b|\bchrome\b' THEN v_color := 'Silver';
    ELSIF v_haystack ~* '\bbrown\b|\bchocolate\b' THEN v_color := 'Brown';
    ELSIF v_haystack ~* '\btan\b|\bbeige\b|\bkhaki\b' THEN v_color := 'Tan';
    ELSIF v_haystack ~* '\bclear\b|\btransparent\b' THEN v_color := 'Clear';
    ELSIF v_haystack ~* '\bmulti(-?colou?r(ed)?)?\b|\brainbow\b' THEN v_color := 'Multicolor';
    ELSIF v_haystack ~* '\bassort(ed|ment)?\b' THEN v_color := 'Assorted';
    END IF;
  END IF;
  -- count distinct color signals to detect multi
  SELECT count(*) INTO v_color_hits FROM (VALUES
    ('red'),('pink'),('blue'),('green'),('yellow'),('orange'),('purple'),('black'),('white'),('gold'),('silver')
  ) c(name) WHERE v_haystack ~* ('\m' || c.name || '\M');
  IF v_color_hits >= 3 AND v_color NOT IN ('Multicolor','Assorted') THEN
    v_color := 'Multicolor';
  END IF;

  -- ---------- PRODUCT TYPE ----------
  v_product_type := normalize_to_taxonomy('product_type', p.product_type_norm);
  IF v_product_type IS NULL THEN
    IF v_haystack ~* '\mnumber balloon|\mnumber\s*\d' THEN v_product_type := 'Number Balloons';
    ELSIF v_haystack ~* '\mletter balloon' THEN v_product_type := 'Letter Balloons';
    ELSIF v_haystack ~* '\mfoil balloon|\bmylar\b' THEN v_product_type := 'Foil Balloons';
    ELSIF v_haystack ~* '\mlatex balloon|\b11"\s*latex|\bbag of \d+ latex' THEN v_product_type := 'Latex Balloons';
    ELSIF v_haystack ~* '\bballoon weight' THEN v_product_type := 'Balloon Weights';
    ELSIF v_haystack ~* '\bballoon' THEN v_product_type := 'Balloons';
    ELSIF v_haystack ~* '\bplates?\b' THEN v_product_type := 'Plates';
    ELSIF v_haystack ~* '\bnapkins?\b' THEN v_product_type := 'Napkins';
    ELSIF v_haystack ~* '\bcups?\b' THEN v_product_type := 'Cups';
    ELSIF v_haystack ~* '\bforks?\b' THEN v_product_type := 'Forks';
    ELSIF v_haystack ~* '\bknives|\bknife\b' THEN v_product_type := 'Knives';
    ELSIF v_haystack ~* '\bspoons?\b' THEN v_product_type := 'Spoons';
    ELSIF v_haystack ~* '\btable ?cover|\btablecloth' THEN v_product_type := 'Table Covers';
    ELSIF v_haystack ~* '\bcandles?\b' THEN v_product_type := 'Candles';
    ELSIF v_haystack ~* '\bgift bag|\btreat bag|\bfavor bag' THEN v_product_type := 'Gift Bags';
    ELSIF v_haystack ~* '\bpinata' THEN v_product_type := 'Pinatas';
    ELSIF v_haystack ~* '\bstreamers?\b' THEN v_product_type := 'Streamers';
    ELSIF v_haystack ~* '\bconfetti\b' THEN v_product_type := 'Confetti';
    ELSIF v_haystack ~* '\bwig\b' THEN v_product_type := 'Wigs';
    ELSIF v_haystack ~* '\bmask\b' THEN v_product_type := 'Masks';
    ELSIF v_haystack ~* '\bmakeup|\bface paint' THEN v_product_type := 'Makeup';
    ELSIF v_haystack ~* '\bhats?\b|\btiara\b|\bcrown\b' THEN v_product_type := 'Hats';
    ELSIF v_haystack ~* '\bcostume\b' THEN v_product_type := 'Costumes';
    ELSIF v_haystack ~* '\bribbon\b' THEN v_product_type := 'Ribbon';
    ELSIF v_haystack ~* '\bfavors?\b' THEN v_product_type := 'Party Favors';
    ELSIF v_haystack ~* '\bdecoration|\bcenterpiece|\bbanner\b|\bgarland\b' THEN v_product_type := 'Decorations';
    END IF;
  END IF;

  -- ---------- BALLOON TYPE / SIZE ----------
  v_balloon_type := normalize_to_taxonomy('balloon_type', p.balloon_type);
  IF v_balloon_type IS NULL THEN
    IF v_haystack ~* '\bairloonz\b' THEN v_balloon_type := 'Airloonz';
    ELSIF v_haystack ~* '\bairwalker' THEN v_balloon_type := 'Airwalker';
    ELSIF v_haystack ~* '\borb\b' THEN v_balloon_type := 'Orb';
    ELSIF v_haystack ~* '\bcube\b' THEN v_balloon_type := 'Cube';
    ELSIF v_haystack ~* '\bdiamond\b' THEN v_balloon_type := 'Diamond';
    ELSIF v_haystack ~* '\bnumber\b.*balloon|balloon.*\bnumber\b' THEN v_balloon_type := 'Number';
    ELSIF v_haystack ~* '\bletter\b.*balloon' THEN v_balloon_type := 'Letter';
    ELSIF v_haystack ~* '\bfoil\b|\bmylar\b' THEN v_balloon_type := 'Foil';
    ELSIF v_haystack ~* '\blatex\b' THEN v_balloon_type := 'Latex';
    ELSIF v_haystack ~* '\bsupershape|\bshape balloon' THEN v_balloon_type := 'Shape';
    END IF;
  END IF;
  IF v_balloon_type IS NOT NULL THEN
    IF v_haystack ~* '\b5"|\b5 inch' THEN v_balloon_size := '5"';
    ELSIF v_haystack ~* '\b11"|\b11 inch' THEN v_balloon_size := '11"';
    ELSIF v_haystack ~* '\b17"|\b17 inch' THEN v_balloon_size := '17"';
    ELSIF v_haystack ~* '\b24"|\b24 inch' THEN v_balloon_size := '24"';
    ELSIF v_haystack ~* '\b34"|\b34 inch|\b36"|\b36 inch' THEN v_balloon_size := '36"';
    ELSIF v_haystack ~* '\b260q\b' THEN v_balloon_size := '260Q';
    ELSIF v_haystack ~* '\b1[5-8]"|\b1[5-8] inch|\bstandard\b' THEN v_balloon_size := 'Standard 15–18"';
    ELSIF v_haystack ~* '\bsupershape\b|\b(19|2[0-9]|3[0-4])"' THEN v_balloon_size := 'Supershape 19–34"';
    ELSIF v_haystack ~* '\bjumbo plus|\b4[4-9]"|\b5\d"' THEN v_balloon_size := 'Jumbo Plus 44"+';
    ELSIF v_haystack ~* '\bjumbo\b|\b3[5-9]"|\b4[0-3]"' THEN v_balloon_size := 'Jumbo 35–43"';
    END IF;
  END IF;

  -- ---------- THEME / OCCASION / HOLIDAY ----------
  IF array_length(p.theme, 1) > 0 THEN
    v_theme := normalize_to_taxonomy('theme', p.theme[1]);
  END IF;
  IF v_theme IS NULL THEN
    SELECT filter_value INTO v_theme FROM public.filter_taxonomy
     WHERE filter_group = 'theme' AND is_active = true
       AND v_haystack ~* ('\m' || lower(filter_value) || '\M')
     ORDER BY length(filter_value) DESC LIMIT 1;
  END IF;

  IF array_length(p.occasion, 1) > 0 THEN
    v_occasion := normalize_to_taxonomy('occasion', p.occasion[1]);
  END IF;
  IF v_occasion IS NULL THEN
    IF v_haystack ~* '\bfirst birthday|\b1st birthday' THEN v_occasion := 'First Birthday';
    ELSIF v_haystack ~* '\bsweet 16|\bsweet sixteen' THEN v_occasion := 'Sweet 16';
    ELSIF v_haystack ~* '\bbaby shower' THEN v_occasion := 'Baby Shower';
    ELSIF v_haystack ~* '\bgraduation\b|\bgrad\b' THEN v_occasion := 'Graduation';
    ELSIF v_haystack ~* '\bwedding\b|\bbridal\b' THEN v_occasion := 'Wedding';
    ELSIF v_haystack ~* '\bbachelorette' THEN v_occasion := 'Bachelorette';
    ELSIF v_haystack ~* '\banniversary' THEN v_occasion := 'Anniversary';
    ELSIF v_haystack ~* '\bretirement' THEN v_occasion := 'Retirement';
    ELSIF v_haystack ~* '\bbirthday|\bhbd\b' THEN v_occasion := 'Birthday';
    ELSIF v_haystack ~* '\bquincea' THEN v_occasion := 'Quinceañera';
    END IF;
  END IF;

  IF array_length(p.holiday, 1) > 0 THEN
    v_holiday := normalize_to_taxonomy('holiday', p.holiday[1]);
  END IF;
  IF v_holiday IS NULL THEN
    SELECT filter_value INTO v_holiday FROM public.filter_taxonomy
     WHERE filter_group = 'holiday' AND is_active = true
       AND v_haystack ~* ('\m' || lower(filter_value) || '\M')
     ORDER BY length(filter_value) DESC LIMIT 1;
  END IF;

  -- ---------- AUDIENCE / SIZE / MATERIAL / PACK ----------
  IF p.age_group IS NOT NULL THEN v_audience := normalize_to_taxonomy('audience', p.age_group); END IF;
  IF v_audience IS NULL THEN
    IF v_haystack ~* '\bwomen|\bwoman|\bladies' THEN v_audience := 'Women';
    ELSIF v_haystack ~* '\bmen\b|\bman\b' THEN v_audience := 'Men';
    ELSIF v_haystack ~* '\bgirls?\b' THEN v_audience := 'Girls';
    ELSIF v_haystack ~* '\bboys?\b' THEN v_audience := 'Boys';
    ELSIF v_haystack ~* '\btoddlers?\b' THEN v_audience := 'Toddlers';
    ELSIF v_haystack ~* '\bbaby|\binfant' THEN v_audience := 'Baby';
    ELSIF v_haystack ~* '\bteens?\b' THEN v_audience := 'Teen';
    ELSIF v_haystack ~* '\bkids?\b|\bchildren' THEN v_audience := 'Kids';
    ELSIF v_haystack ~* '\badult' THEN v_audience := 'Adult';
    ELSIF v_haystack ~* '\bpet\b|\bdog\b|\bcat\b' THEN v_audience := 'Pet';
    END IF;
  END IF;

  IF p.size_group IS NOT NULL THEN v_size := normalize_to_taxonomy('size', p.size_group); END IF;
  IF v_size IS NULL THEN
    IF v_haystack ~* '\bplus size\b' THEN v_size := 'Plus Size';
    ELSIF v_haystack ~* '\bone size\b|\bo/?s\b' THEN v_size := 'One Size';
    ELSIF v_haystack ~* '\bxxl\b' THEN v_size := 'XXL';
    ELSIF v_haystack ~* '\bxl\b' THEN v_size := 'XL';
    ELSIF v_haystack ~* '\bsmall\b|\bsm\b' THEN v_size := 'Small';
    ELSIF v_haystack ~* '\bmedium\b|\bmd\b' THEN v_size := 'Medium';
    ELSIF v_haystack ~* '\blarge\b|\blg\b' THEN v_size := 'Large';
    END IF;
  END IF;

  IF array_length(p.material, 1) > 0 THEN
    v_material := normalize_to_taxonomy('material', p.material[1]);
  END IF;
  IF v_material IS NULL THEN
    IF v_haystack ~* '\bplastic\b' THEN v_material := 'Plastic';
    ELSIF v_haystack ~* '\bpaper\b' THEN v_material := 'Paper';
    ELSIF v_haystack ~* '\bfoil\b|\bmylar\b' THEN v_material := 'Foil';
    ELSIF v_haystack ~* '\blatex\b|\brubber\b' THEN v_material := 'Latex';
    ELSIF v_haystack ~* '\bfabric\b|\bcloth\b|\bpolyester\b' THEN v_material := 'Fabric';
    ELSIF v_haystack ~* '\bmetallic\b' THEN v_material := 'Metallic';
    ELSIF v_haystack ~* '\bcardboard\b' THEN v_material := 'Cardboard';
    ELSIF v_haystack ~* '\bvinyl\b' THEN v_material := 'Vinyl';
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

  -- ---------- CHARACTER / BRAND ----------
  IF array_length(p.character_name, 1) > 0 THEN v_character := p.character_name[1]; END IF;
  v_brand := p.brand;

  -- ---------- CATEGORY ----------
  -- primary based on product_type or balloon_type signal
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
  -- Bouquets: pickup + delivery only
  -- Latex bagged: shipping + pickup, no delivery
  -- Mylar/Foil: shipping + pickup if uninflated; inflated → pickup only (decided per cart)
  -- All other: shipping + pickup default
  IF v_haystack ~* '\bbouquet\b' THEN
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

  -- Apply overrides last (always win)
  PERFORM apply_product_overrides(p.woo_id);
END;
$$;

-- ============================================================
-- apply_product_overrides(woo_id) — overlay manual overrides
-- ============================================================
CREATE OR REPLACE FUNCTION public.apply_product_overrides(_woo_id bigint)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  ovr record;
  sql text;
BEGIN
  FOR ovr IN
    SELECT field_name, override_value, override_array
    FROM public.product_filter_overrides
    WHERE woo_product_id = _woo_id
  LOOP
    -- whitelist columns we allow override on
    IF ovr.field_name NOT IN (
      'clean_primary_category','clean_subcategory','clean_product_type','clean_color_family',
      'clean_theme','clean_occasion','clean_character','clean_audience','clean_size',
      'clean_material','clean_pack_size','clean_balloon_type','clean_balloon_size',
      'clean_holiday','clean_brand','hidden_from_filters','is_approved'
    ) THEN
      CONTINUE;
    END IF;

    IF ovr.field_name IN ('hidden_from_filters','is_approved') THEN
      sql := format('UPDATE public.products_clean SET %I = %L::boolean WHERE woo_product_id = %s',
                    ovr.field_name, ovr.override_value, _woo_id);
    ELSE
      sql := format('UPDATE public.products_clean SET %I = %L WHERE woo_product_id = %s',
                    ovr.field_name, ovr.override_value, _woo_id);
    END IF;
    EXECUTE sql;
  END LOOP;
END;
$$;

-- ============================================================
-- classify_all_products() — batch backfill
-- ============================================================
CREATE OR REPLACE FUNCTION public.classify_all_products()
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  r record;
  n int := 0;
BEGIN
  FOR r IN SELECT woo_id FROM public.products WHERE status = 'publish' LOOP
    PERFORM classify_product(r.woo_id);
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;

-- Lock down execution: admins + service role only for batch / overrides
REVOKE ALL ON FUNCTION public.classify_product(bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.classify_all_products() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_product_overrides(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.classify_product(bigint) TO service_role;
GRANT EXECUTE ON FUNCTION public.classify_all_products() TO service_role;
GRANT EXECUTE ON FUNCTION public.apply_product_overrides(bigint) TO service_role;
