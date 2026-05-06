
UPDATE bouquet_template_slots SET x=510, y=220, w=430, h=430 WHERE slot_key='topper' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=380, y=395, w=240, h=240 WHERE slot_key='latex_1' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=570, y=410, w=250, h=250 WHERE slot_key='latex_2' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=320, y=565, w=240, h=240 WHERE slot_key='latex_3' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=470, y=580, w=250, h=250 WHERE slot_key='latex_4' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=660, y=555, w=260, h=260 WHERE slot_key='latex_5' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
UPDATE bouquet_template_slots SET x=520, y=925, w=100, h=110 WHERE slot_key='weight' AND template_id=(SELECT id FROM bouquet_templates WHERE slug='standard-bouquet-1');
