-- Reapply keyword-based subcategory classification (overwritten by Woo resync)
-- Helper: append cat to product if not already present
CREATE OR REPLACE FUNCTION public._add_cat(_cat int, _pattern text)
RETURNS int LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  WITH upd AS (
    UPDATE public.products
       SET category_ids = array_append(category_ids, _cat)
     WHERE status='publish'
       AND catalog_visibility IN ('visible','catalog')
       AND NOT (_cat = ANY(category_ids))
       AND name ~* _pattern
     RETURNING 1
  ) SELECT count(*) INTO n FROM upd;
  RETURN n;
END $$;

-- COSTUMES subcategories (parent 1171)
SELECT public._add_cat(1189, '\m(kid|kids|child|children|toddler|boys?|girls?|youth|junior)\M'); -- Kids
SELECT public._add_cat(1188, '\m(women|woman|womens|ladies|female|girls?\s+adult|sexy)\M'); -- Women's
SELECT public._add_cat(1190, '\m(movie|tv|disney|pixar|marvel|star\s*wars|harry\s*potter|frozen|barbie|minion|mario|sonic|pokemon|spider[-\s]?man|batman|superman|wonder\s*woman)\M'); -- Movie & TV
SELECT public._add_cat(1193, '\m(zombie|vampire|ghost|witch|skeleton|skull|demon|devil|grim\s*reaper|scary|horror|killer|psycho|chucky|freddy|jason|michael\s*myers|pennywise|scream|nightmare|werewolf|mummy)\M'); -- Horror & Scary
SELECT public._add_cat(1191, '\m(superhero|super\s*hero|spider[-\s]?man|batman|superman|wonder\s*woman|captain\s*america|iron\s*man|hulk|thor|avengers|flash|aquaman|green\s*lantern|deadpool|wolverine|x[-\s]?men)\M'); -- Superheroes
SELECT public._add_cat(1192, '\m(funny|silly|humor|hilarious|joke|gag|inflatable|sumo|chicken|banana|hot\s*dog|taco|pickle|beer|pizza)\M'); -- Funny
SELECT public._add_cat(1208, '\m(cowboy|cowgirl|western|sheriff|indian|saloon|wild\s*west|outlaw|bandit|gunslinger)\M'); -- Western

-- Women's Costumes -> Scary/Horror subset (1242)
SELECT public._add_cat(1242, '\m(zombie|vampire|witch|ghost|skeleton|demon|devil|reaper|scary|horror|killer|psycho|nightmare|werewolf|mummy)\M')
 WHERE EXISTS (SELECT 1);

-- 70s subcategory (1844)
SELECT public._add_cat(1844, '\m(70s|seventies|disco|hippie|hippy|groovy|bell[-\s]?bottom|afro|flower\s*power)\M');

-- COSTUME ACCESSORIES subcategories
SELECT public._add_cat(1199, '\m(hat|cap|crown|tiara|headband|beanie|fedora|sombrero|top\s*hat|cowboy\s*hat|witch\s*hat|wizard\s*hat)\M'); -- Hats
SELECT public._add_cat(1200, '\m(makeup|make[-\s]?up|cosmetic|face\s*paint|lipstick|eyeshadow|mascara|blush|foundation)\M'); -- Makeup
SELECT public._add_cat(1197, '\m(fx|special\s*effects|fake\s*blood|prosthetic|latex\s*wound|scar|fake\s*skin|liquid\s*latex|spirit\s*gum)\M'); -- FX Makeup
SELECT public._add_cat(1198, '\m(sword|knife|axe|gun|pistol|rifle|weapon|dagger|machete|chainsaw|scythe|spear|bow|nunchaku|nunchuck)\M'); -- Weapons

DROP FUNCTION public._add_cat(int, text);

-- Recompute category counts in smaller chunk to avoid timeout — direct counts only
UPDATE public.woo_categories c
   SET product_count = coalesce(d.cnt, 0)
  FROM (
    SELECT unnest(p.category_ids) AS cid, count(*) AS cnt
      FROM public.products p
     WHERE p.status='publish' AND p.catalog_visibility IN ('visible','catalog')
     GROUP BY 1
  ) d
 WHERE c.id = d.cid;

UPDATE public.woo_categories SET product_count = 0
 WHERE id NOT IN (
   SELECT DISTINCT unnest(category_ids) FROM public.products
    WHERE status='publish' AND catalog_visibility IN ('visible','catalog')
 );