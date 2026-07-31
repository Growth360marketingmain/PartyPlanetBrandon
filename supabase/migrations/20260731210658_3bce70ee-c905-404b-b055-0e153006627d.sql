
-- Scope admin-only sync tables to authenticated role explicitly
DROP POLICY IF EXISTS "Admins can view sync runs" ON public.sync_runs;
CREATE POLICY "Admins can view sync runs"
ON public.sync_runs FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can view sync state" ON public.sync_state;
CREATE POLICY "Admins can view sync state"
ON public.sync_state FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'::app_role));

-- Scope profile write policies to authenticated role explicitly
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
