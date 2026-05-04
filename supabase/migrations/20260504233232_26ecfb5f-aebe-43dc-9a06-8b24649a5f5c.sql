
-- ============================================================
-- normalization_dictionary: editable mapping rules
-- ============================================================
CREATE TABLE IF NOT EXISTS public.normalization_dictionary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  raw_value text NOT NULL,
  normalized_value text NOT NULL,
  normalized_group text,
  source text NOT NULL DEFAULT 'seed',
  confidence numeric(3,2) NOT NULL DEFAULT 1.00 CHECK (confidence >= 0 AND confidence <= 1),
  reviewed boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, raw_value)
);

CREATE INDEX IF NOT EXISTS idx_normdict_kind ON public.normalization_dictionary (kind);
CREATE INDEX IF NOT EXISTS idx_normdict_kind_raw ON public.normalization_dictionary (kind, lower(raw_value));
CREATE INDEX IF NOT EXISTS idx_normdict_group ON public.normalization_dictionary (kind, normalized_group);

DROP TRIGGER IF EXISTS trg_normdict_updated_at ON public.normalization_dictionary;
CREATE TRIGGER trg_normdict_updated_at
  BEFORE UPDATE ON public.normalization_dictionary
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.normalization_dictionary ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Dictionary is readable by everyone" ON public.normalization_dictionary;
CREATE POLICY "Dictionary is readable by everyone"
  ON public.normalization_dictionary FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage dictionary" ON public.normalization_dictionary;
CREATE POLICY "Admins can manage dictionary"
  ON public.normalization_dictionary FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- ============================================================
-- normalization_unmapped: review queue of unknown raw values
-- ============================================================
CREATE TABLE IF NOT EXISTS public.normalization_unmapped (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  raw_value text NOT NULL,
  occurrences integer NOT NULL DEFAULT 1,
  example_product_id uuid,
  example_product_name text,
  resolved boolean NOT NULL DEFAULT false,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, raw_value)
);

CREATE INDEX IF NOT EXISTS idx_unmapped_kind ON public.normalization_unmapped (kind, resolved);
CREATE INDEX IF NOT EXISTS idx_unmapped_freq ON public.normalization_unmapped (occurrences DESC);

ALTER TABLE public.normalization_unmapped ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage unmapped" ON public.normalization_unmapped;
CREATE POLICY "Admins can manage unmapped"
  ON public.normalization_unmapped FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Bulk upsert helper used by the normalizer to log unmapped values
CREATE OR REPLACE FUNCTION public.log_unmapped(_kind text, _raw text, _product_id uuid, _product_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.normalization_unmapped (kind, raw_value, occurrences, example_product_id, example_product_name)
  VALUES (_kind, _raw, 1, _product_id, _product_name)
  ON CONFLICT (kind, raw_value) DO UPDATE
    SET occurrences = normalization_unmapped.occurrences + 1,
        last_seen_at = now(),
        example_product_id = COALESCE(normalization_unmapped.example_product_id, EXCLUDED.example_product_id),
        example_product_name = COALESCE(normalization_unmapped.example_product_name, EXCLUDED.example_product_name);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.log_unmapped(text,text,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_unmapped(text,text,uuid,text) TO service_role;

-- ============================================================
-- SEED DATA
-- All entries: source='seed', confidence=1.00, reviewed=false (so user can audit/approve)
-- ============================================================

-- helper: idempotent insert
-- using ON CONFLICT DO NOTHING so re-running migrations is safe

-- ----- COLORS (raw → exact, group=family) -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
-- Pink
('color','Hot Pink','Hot Pink','Pink'),
('color','Fuchsia','Fuchsia','Pink'),
('color','Magenta','Magenta','Pink'),
('color','Candy Pink','Candy Pink','Pink'),
('color','Light Pink','Light Pink','Pink'),
('color','Baby Pink','Baby Pink','Pink'),
('color','Pastel Pink','Pastel Pink','Pink'),
('color','Blush','Blush','Pink'),
('color','Rose','Rose','Pink'),
('color','Pink','Pink','Pink'),
-- Red
('color','Red','Red','Red'),
('color','Burgundy','Burgundy','Red'),
('color','Maroon','Maroon','Red'),
('color','Crimson','Crimson','Red'),
('color','Cherry','Cherry','Red'),
('color','Scarlet','Scarlet','Red'),
('color','Ruby','Ruby','Red'),
('color','Wine','Wine','Red'),
-- Orange
('color','Orange','Orange','Orange'),
('color','Coral','Coral','Orange'),
('color','Peach','Peach','Orange'),
('color','Tangerine','Tangerine','Orange'),
('color','Rust','Rust','Orange'),
-- Yellow
('color','Yellow','Yellow','Yellow'),
('color','Mustard','Mustard','Yellow'),
('color','Lemon','Lemon','Yellow'),
('color','Pastel Yellow','Pastel Yellow','Yellow'),
-- Gold
('color','Gold','Gold','Gold'),
('color','Rose Gold','Rose Gold','Gold'),
('color','Champagne','Champagne','Gold'),
-- Green
('color','Green','Green','Green'),
('color','Lime','Lime','Green'),
('color','Lime Green','Lime Green','Green'),
('color','Kelly Green','Kelly Green','Green'),
('color','Emerald','Emerald','Green'),
('color','Forest','Forest Green','Green'),
('color','Forest Green','Forest Green','Green'),
('color','Hunter Green','Hunter Green','Green'),
('color','Mint','Mint','Green'),
('color','Mint Green','Mint Green','Green'),
('color','Sage','Sage','Green'),
('color','Olive','Olive','Green'),
('color','Neon Green','Neon Green','Green'),
-- Blue
('color','Blue','Blue','Blue'),
('color','Navy','Navy','Blue'),
('color','Navy Blue','Navy','Blue'),
('color','Royal','Royal Blue','Blue'),
('color','Royal Blue','Royal Blue','Blue'),
('color','Light Blue','Light Blue','Blue'),
('color','Baby Blue','Baby Blue','Blue'),
('color','Powder Blue','Powder Blue','Blue'),
('color','Sky Blue','Sky Blue','Blue'),
('color','Pastel Blue','Pastel Blue','Blue'),
('color','Cobalt','Cobalt','Blue'),
('color','Cobalt Blue','Cobalt','Blue'),
('color','Turquoise','Turquoise','Blue'),
('color','Teal','Teal','Blue'),
('color','Aqua','Aqua','Blue'),
('color','Cyan','Cyan','Blue'),
('color','Caribbean','Caribbean Blue','Blue'),
('color','Caribbean Blue','Caribbean Blue','Blue'),
-- Purple
('color','Purple','Purple','Purple'),
('color','Lavender','Lavender','Purple'),
('color','Lilac','Lilac','Purple'),
('color','Violet','Violet','Purple'),
('color','Plum','Plum','Purple'),
('color','Eggplant','Eggplant','Purple'),
-- Brown
('color','Brown','Brown','Brown'),
('color','Tan','Tan','Brown'),
('color','Beige','Beige','Brown'),
('color','Chocolate','Chocolate','Brown'),
('color','Kraft','Kraft','Brown'),
-- White
('color','White','White','White'),
('color','Ivory','Ivory','White'),
('color','Cream','Cream','White'),
('color','Pearl','Pearl','White'),
-- Black
('color','Black','Black','Black'),
-- Gray
('color','Gray','Gray','Gray'),
('color','Grey','Gray','Gray'),
('color','Charcoal','Charcoal','Gray'),
-- Silver
('color','Silver','Silver','Silver'),
-- Clear
('color','Clear','Clear','Clear'),
('color','Transparent','Clear','Clear'),
-- Multi
('color','Multi','Multi','Multi'),
('color','Multicolor','Multi','Multi'),
('color','Multi-Color','Multi','Multi'),
('color','Multi Color','Multi','Multi'),
('color','Assorted','Assorted','Multi'),
('color','Rainbow','Rainbow','Multi'),
('color','Iridescent','Iridescent','Multi'),
('color','Holographic','Holographic','Multi'),
('color','Metallic','Metallic','Multi'),
('color','Neon','Neon','Multi')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- COSTUME SIZES -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('costume_size','XS','X-Small','X-Small'),
('costume_size','X-Small','X-Small','X-Small'),
('costume_size','Extra Small','X-Small','X-Small'),
('costume_size','S','Small','Small'),
('costume_size','Small','Small','Small'),
('costume_size','M','Medium','Medium'),
('costume_size','Medium','Medium','Medium'),
('costume_size','L','Large','Large'),
('costume_size','Large','Large','Large'),
('costume_size','XL','X-Large','X-Large'),
('costume_size','X-Large','X-Large','X-Large'),
('costume_size','Extra Large','X-Large','X-Large'),
('costume_size','XXL','XX-Large','XX-Large'),
('costume_size','XX-Large','XX-Large','XX-Large'),
('costume_size','2XL','XX-Large','XX-Large'),
('costume_size','3XL','XXX-Large','XXX-Large'),
('costume_size','XXXL','XXX-Large','XXX-Large'),
('costume_size','One Size','One Size','One Size'),
('costume_size','OS','One Size','One Size'),
('costume_size','Standard','One Size','One Size'),
-- Numeric ranges (child/teen/adult)
('costume_size','4-6','Small','Small'),
('costume_size','6-8','Small','Small'),
('costume_size','7-8','Medium','Medium'),
('costume_size','8-10','Medium','Medium'),
('costume_size','10-12','Medium','Medium'),
('costume_size','12-14','Large','Large'),
('costume_size','14-16','Large','Large'),
('costume_size','16-18','X-Large','X-Large'),
-- Toddler T-sizes
('costume_size','2T','Toddler','Toddler'),
('costume_size','3T','Toddler','Toddler'),
('costume_size','4T','Toddler','Toddler'),
('costume_size','2T-4T','Toddler','Toddler'),
('costume_size','3T-4T','Toddler','Toddler'),
('costume_size','4T-6T','Toddler','Toddler')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- BALLOON SIZES -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('balloon_size','5"','5 inch','Mini'),
('balloon_size','5 inch','5 inch','Mini'),
('balloon_size','9"','9 inch','Standard'),
('balloon_size','9 inch','9 inch','Standard'),
('balloon_size','9-12"','9-12 inch','Standard'),
('balloon_size','11"','11 inch','Standard'),
('balloon_size','11 inch','11 inch','Standard'),
('balloon_size','12"','12 inch','Standard'),
('balloon_size','12 inch','12 inch','Standard'),
('balloon_size','16"','16 inch','Large'),
('balloon_size','16 inch','16 inch','Large'),
('balloon_size','16-19"','16-19 inch','Large'),
('balloon_size','17"','17 inch','Large'),
('balloon_size','17 inch','17 inch','Large'),
('balloon_size','18"','18 inch','Large'),
('balloon_size','18 inch','18 inch','Large'),
('balloon_size','24"','24 inch','Jumbo'),
('balloon_size','24 inch','24 inch','Jumbo'),
('balloon_size','2ft','2 ft','Jumbo'),
('balloon_size','3ft','3 ft','Jumbo'),
('balloon_size','36"','36 inch','Jumbo'),
('balloon_size','36 inch','36 inch','Jumbo'),
('balloon_size','260Q','260Q','Twisting'),
('balloon_size','350Q','350Q','Twisting'),
('balloon_size','646Q','646Q','Twisting'),
('balloon_size','Jumbo','Jumbo','Jumbo'),
('balloon_size','Super Shape','Super Shape','Super Shape'),
('balloon_size','Mini Shape','Mini Shape','Mini')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- OCCASIONS -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('occasion','Birthday','Birthday','Birthday'),
('occasion','Bday','Birthday','Birthday'),
('occasion','Graduation','Graduation','Graduation'),
('occasion','Grad','Graduation','Graduation'),
('occasion','Baby Shower','Baby Shower','Baby Shower'),
('occasion','Gender Reveal','Gender Reveal','Baby Shower'),
('occasion','Bachelorette','Bachelorette','Bachelorette'),
('occasion','Bachelor','Bachelor','Bachelor'),
('occasion','Wedding','Wedding','Wedding'),
('occasion','Bridal','Bridal Shower','Wedding'),
('occasion','Bridal Shower','Bridal Shower','Wedding'),
('occasion','Engagement','Engagement','Wedding'),
('occasion','Anniversary','Anniversary','Anniversary'),
('occasion','Retirement','Retirement','Retirement'),
('occasion','Welcome Home','Welcome Home','Welcome Home'),
('occasion','Halloween','Halloween','Halloween'),
('occasion','Christmas','Christmas','Christmas'),
('occasion','Xmas','Christmas','Christmas'),
('occasion','Hanukkah','Hanukkah','Hanukkah'),
('occasion','Thanksgiving','Thanksgiving','Thanksgiving'),
('occasion','Easter','Easter','Easter'),
('occasion','Valentine','Valentine''s Day','Valentine''s Day'),
('occasion','Valentines','Valentine''s Day','Valentine''s Day'),
('occasion','Valentine''s Day','Valentine''s Day','Valentine''s Day'),
('occasion','New Year','New Year','New Year'),
('occasion','NYE','New Year','New Year'),
('occasion','Mother''s Day','Mother''s Day','Mother''s Day'),
('occasion','Mothers Day','Mother''s Day','Mother''s Day'),
('occasion','Father''s Day','Father''s Day','Father''s Day'),
('occasion','Fathers Day','Father''s Day','Father''s Day'),
('occasion','St Patrick','St. Patrick''s Day','St. Patrick''s Day'),
('occasion','St. Patrick''s Day','St. Patrick''s Day','St. Patrick''s Day'),
('occasion','Mardi Gras','Mardi Gras','Mardi Gras'),
('occasion','Gasparilla','Gasparilla','Gasparilla'),
('occasion','Pride','Pride','Pride'),
('occasion','Patriotic','Patriotic','Patriotic'),
('occasion','4th of July','4th of July','Patriotic'),
('occasion','Fourth of July','4th of July','Patriotic'),
('occasion','July 4','4th of July','Patriotic'),
('occasion','Memorial Day','Memorial Day','Patriotic'),
('occasion','Cinco de Mayo','Cinco de Mayo','Cinco de Mayo')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- HOLIDAYS (subset of occasions for the Seasonal page) -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('holiday','Halloween','Halloween','Fall'),
('holiday','Thanksgiving','Thanksgiving','Fall'),
('holiday','Christmas','Christmas','Winter'),
('holiday','Hanukkah','Hanukkah','Winter'),
('holiday','New Year','New Year','Winter'),
('holiday','Valentine''s Day','Valentine''s Day','Winter'),
('holiday','St. Patrick''s Day','St. Patrick''s Day','Spring'),
('holiday','Easter','Easter','Spring'),
('holiday','Mother''s Day','Mother''s Day','Spring'),
('holiday','Father''s Day','Father''s Day','Summer'),
('holiday','4th of July','4th of July','Summer'),
('holiday','Memorial Day','Memorial Day','Summer')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- THEMES -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('theme','Pirate','Pirate','Pirate'),
('theme','Princess','Princess','Princess'),
('theme','Superhero','Superhero','Superhero'),
('theme','Sports','Sports','Sports'),
('theme','Football','Football','Sports'),
('theme','Baseball','Baseball','Sports'),
('theme','Basketball','Basketball','Sports'),
('theme','Soccer','Soccer','Sports'),
('theme','Hockey','Hockey','Sports'),
('theme','Golf','Golf','Sports'),
('theme','Casino','Casino','Casino'),
('theme','Fiesta','Fiesta','Fiesta'),
('theme','Hawaiian','Hawaiian / Luau','Hawaiian / Luau'),
('theme','Tropical','Hawaiian / Luau','Hawaiian / Luau'),
('theme','Luau','Hawaiian / Luau','Hawaiian / Luau'),
('theme','Unicorn','Unicorn','Unicorn'),
('theme','Mermaid','Mermaid','Mermaid'),
('theme','Dinosaur','Dinosaur','Dinosaur'),
('theme','Dino','Dinosaur','Dinosaur'),
('theme','Fairy','Fairy','Fairy'),
('theme','Space','Space','Space'),
('theme','Outer Space','Space','Space'),
('theme','Jungle','Jungle','Animal / Jungle'),
('theme','Safari','Safari','Animal / Jungle'),
('theme','Animal','Animal','Animal / Jungle'),
('theme','Farm','Farm','Animal / Jungle'),
('theme','Construction','Construction','Construction'),
('theme','Transportation','Transportation','Transportation'),
('theme','Western','Western','Western'),
('theme','Cowboy','Western','Western'),
('theme','Disco','Disco','Decades'),
('theme','Retro','Retro','Decades'),
('theme','Vintage','Vintage','Decades'),
('theme','50s','50s','Decades'),
('theme','60s','60s','Decades'),
('theme','70s','70s','Decades'),
('theme','80s','80s','Decades'),
('theme','90s','90s','Decades'),
('theme','Boho','Boho','Boho / Rustic'),
('theme','Rustic','Rustic','Boho / Rustic'),
('theme','Elegant','Elegant','Elegant / Glam'),
('theme','Glam','Glam','Elegant / Glam'),
('theme','Rainbow','Rainbow','Rainbow'),
('theme','Scary','Horror','Horror'),
('theme','Horror','Horror','Horror'),
('theme','Spooky','Horror','Horror')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- CHARACTERS / LICENSES (combined; group=license) -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('character','Mickey','Mickey Mouse','Disney'),
('character','Mickey Mouse','Mickey Mouse','Disney'),
('character','Minnie','Minnie Mouse','Disney'),
('character','Minnie Mouse','Minnie Mouse','Disney'),
('character','Elsa','Elsa','Frozen'),
('character','Anna','Anna','Frozen'),
('character','Olaf','Olaf','Frozen'),
('character','Bo Peep','Bo Peep','Toy Story'),
('character','Woody','Woody','Toy Story'),
('character','Buzz','Buzz Lightyear','Toy Story'),
('character','Buzz Lightyear','Buzz Lightyear','Toy Story'),
('character','Spider-Man','Spider-Man','Marvel'),
('character','Spiderman','Spider-Man','Marvel'),
('character','Iron Man','Iron Man','Marvel'),
('character','Hulk','Hulk','Marvel'),
('character','Batman','Batman','DC'),
('character','Superman','Superman','DC'),
('character','Wonder Woman','Wonder Woman','DC'),
('character','Barbie','Barbie','Barbie'),
('character','Bluey','Bluey','Bluey'),
('character','Sonic','Sonic','Sonic'),
('character','Mario','Mario','Super Mario'),
('character','Luigi','Luigi','Super Mario'),
('character','CatNap','CatNap','Smiling Critters'),
('character','Dalmatian','Dalmatian','101 Dalmatians')
ON CONFLICT (kind, raw_value) DO NOTHING;

INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('license','Frozen','Frozen','Disney'),
('license','Frozen 2','Frozen','Disney'),
('license','Disney','Disney','Disney'),
('license','Toy Story','Toy Story','Disney'),
('license','101 Dalmatians','101 Dalmatians','Disney'),
('license','Marvel','Marvel','Marvel'),
('license','Spider-Man','Spider-Man','Marvel'),
('license','Spiderman','Spider-Man','Marvel'),
('license','DC','DC','DC'),
('license','Batman','Batman','DC'),
('license','Superman','Superman','DC'),
('license','Harry Potter','Harry Potter','Harry Potter'),
('license','Star Wars','Star Wars','Star Wars'),
('license','Barbie','Barbie','Barbie'),
('license','Bluey','Bluey','Bluey'),
('license','Paw Patrol','Paw Patrol','Paw Patrol'),
('license','Pokemon','Pokemon','Pokemon'),
('license','Sonic','Sonic','Sonic'),
('license','Super Mario','Super Mario','Super Mario'),
('license','Mario','Super Mario','Super Mario'),
('license','Smiling Critters','Smiling Critters','Smiling Critters')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- BRANDS -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('brand','Tuftex','Tuftex','Balloon'),
('brand','Qualatex','Qualatex','Balloon'),
('brand','Sempertex','Sempertex','Balloon'),
('brand','Anagram','Anagram','Balloon'),
('brand','Betallatex','Betallatex','Balloon'),
('brand','Betallic','Betallic','Balloon'),
('brand','Gemar','Gemar','Balloon'),
('brand','Kalisan','Kalisan','Balloon'),
('brand','PartyDeco','PartyDeco','Party'),
('brand','Unique','Unique','Party'),
('brand','Amscan','Amscan','Party'),
('brand','Creative Converting','Creative Converting','Party'),
('brand','Wilton','Wilton','Baking'),
('brand','Hallmark','Hallmark','Party'),
('brand','Pioneer','Pioneer','Party')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- MATERIALS -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('material','Latex','Latex','Latex'),
('material','Foil','Foil','Foil'),
('material','Mylar','Foil','Foil'),
('material','Bubble','Bubble','Bubble'),
('material','Paper','Paper','Paper'),
('material','Tissue','Tissue Paper','Paper'),
('material','Tissue Paper','Tissue Paper','Paper'),
('material','Cardstock','Cardstock','Paper'),
('material','Cardboard','Cardboard','Paper'),
('material','Plastic','Plastic','Plastic'),
('material','Vinyl','Vinyl','Plastic'),
('material','Acrylic','Acrylic','Plastic'),
('material','Satin','Satin','Fabric'),
('material','Velvet','Velvet','Fabric'),
('material','Cotton','Cotton','Fabric'),
('material','Polyester','Polyester','Fabric'),
('material','Fabric','Fabric','Fabric'),
('material','Wood','Wood','Wood'),
('material','Metal','Metal','Metal'),
('material','Glass','Glass','Glass'),
('material','Ceramic','Ceramic','Ceramic')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- AUDIENCE -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('audience','Men','Men','Men'),
('audience','Men''s','Men','Men'),
('audience','Mens','Men','Men'),
('audience','Male','Men','Men'),
('audience','Mr','Men','Men'),
('audience','Women','Women','Women'),
('audience','Women''s','Women','Women'),
('audience','Womens','Women','Women'),
('audience','Female','Women','Women'),
('audience','Lady','Women','Women'),
('audience','Ladies','Women','Women'),
('audience','Boys','Boys','Boys'),
('audience','Boy','Boys','Boys'),
('audience','Girls','Girls','Girls'),
('audience','Girl','Girls','Girls'),
('audience','Kids','Kids','Kids'),
('audience','Child','Kids','Kids'),
('audience','Children','Kids','Kids'),
('audience','Toddler','Toddler','Toddler'),
('audience','Baby','Baby','Baby'),
('audience','Infant','Baby','Baby'),
('audience','Adult','Adult','Adult'),
('audience','Adults','Adult','Adult'),
('audience','Teen','Teen','Teen'),
('audience','Teens','Teen','Teen'),
('audience','Unisex','Unisex','Unisex')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- AGE GROUPS -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('age_group','Infant','Infant','Infant'),
('age_group','Baby','Infant','Infant'),
('age_group','Toddler','Toddler','Toddler'),
('age_group','Child','Child','Child'),
('age_group','Kids','Child','Child'),
('age_group','Children','Child','Child'),
('age_group','Boy','Child','Child'),
('age_group','Boys','Child','Child'),
('age_group','Girl','Child','Child'),
('age_group','Girls','Child','Child'),
('age_group','Teen','Teen','Teen'),
('age_group','Teens','Teen','Teen'),
('age_group','Adult','Adult','Adult'),
('age_group','Adults','Adult','Adult')
ON CONFLICT (kind, raw_value) DO NOTHING;

-- ----- PRODUCT TYPES -----
INSERT INTO public.normalization_dictionary (kind, raw_value, normalized_value, normalized_group) VALUES
('product_type','Balloon','Balloon','Balloons'),
('product_type','Balloons','Balloon','Balloons'),
('product_type','Latex Balloon','Balloon','Balloons'),
('product_type','Foil Balloon','Balloon','Balloons'),
('product_type','Mylar Balloon','Balloon','Balloons'),
('product_type','Costume','Costume','Costumes'),
('product_type','Costumes','Costume','Costumes'),
('product_type','Wig','Wig','Costumes'),
('product_type','Mask','Mask','Costumes'),
('product_type','Plate','Plate','Tableware'),
('product_type','Plates','Plate','Tableware'),
('product_type','Napkin','Napkin','Tableware'),
('product_type','Napkins','Napkin','Tableware'),
('product_type','Cup','Cup','Tableware'),
('product_type','Cups','Cup','Tableware'),
('product_type','Tablecloth','Tablecloth','Tableware'),
('product_type','Cutlery','Cutlery','Tableware'),
('product_type','Banner','Banner','Decorations'),
('product_type','Garland','Garland','Decorations'),
('product_type','Centerpiece','Centerpiece','Decorations'),
('product_type','Confetti','Confetti','Decorations'),
('product_type','Streamer','Streamer','Decorations'),
('product_type','Backdrop','Backdrop','Decorations'),
('product_type','Yard Sign','Yard Sign','Decorations'),
('product_type','Candy','Candy','Candy & Favors'),
('product_type','Favor','Favor','Candy & Favors'),
('product_type','Favors','Favor','Candy & Favors'),
('product_type','Goodie Bag','Goodie Bag','Candy & Favors'),
('product_type','Gift Bag','Gift Bag','Candy & Favors'),
('product_type','Pinata','Pinata','Party Supplies'),
('product_type','Piñata','Pinata','Party Supplies')
ON CONFLICT (kind, raw_value) DO NOTHING;
