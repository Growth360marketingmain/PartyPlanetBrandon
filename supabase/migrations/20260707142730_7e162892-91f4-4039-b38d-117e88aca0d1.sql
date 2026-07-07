ALTER TABLE public.products REPLICA IDENTITY FULL;
ALTER TABLE public.woo_categories REPLICA IDENTITY FULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='woo_categories') THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.woo_categories';
  END IF;
END $$;