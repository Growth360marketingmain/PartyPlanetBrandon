CREATE TABLE public.email_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'welcome_popup',
  created_at timestamptz not null default now()
);
CREATE UNIQUE INDEX email_signups_email_key ON public.email_signups (lower(email));
GRANT INSERT ON public.email_signups TO anon, authenticated;
GRANT ALL ON public.email_signups TO service_role;
ALTER TABLE public.email_signups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can subscribe" ON public.email_signups FOR INSERT TO anon, authenticated WITH CHECK (true);