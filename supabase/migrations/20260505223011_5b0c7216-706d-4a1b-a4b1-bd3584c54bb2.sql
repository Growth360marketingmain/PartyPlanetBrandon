INSERT INTO public.bouquet_slots (slot_key, label, slot_type, position, row_index, col_index, required, helper_text, enabled)
VALUES ('weight', 'Balloon Weight', 'weight', 55, 3, 0, true, 'Anchors your bouquet so it stands tall.', true)
ON CONFLICT DO NOTHING;