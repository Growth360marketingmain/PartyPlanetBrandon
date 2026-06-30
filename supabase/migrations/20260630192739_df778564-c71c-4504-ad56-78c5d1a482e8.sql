ALTER TABLE public.delivery_bookings REPLICA IDENTITY FULL;
DO $$ BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_bookings;
  EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;