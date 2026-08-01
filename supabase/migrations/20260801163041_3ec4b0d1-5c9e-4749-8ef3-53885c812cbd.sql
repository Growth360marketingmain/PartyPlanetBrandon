UPDATE public.products
SET main_image_url = regexp_replace(main_image_url, '^https://(www\.)?partyplanetbrandon\.com/wp-content/', 'https://backendpartyplanetbrandon.com/wp-content/')
WHERE main_image_url ~ '^https://(www\.)?partyplanetbrandon\.com/wp-content/';