-- Rilo AI Platform — correzione delle policy della tabella public."User"
-- Da eseguire nel SQL Editor di Supabase.
--
-- Sintomo: leggendo public."User" Supabase risponde 42P17 "infinite recursion detected in policy
-- for relation User". Il login della piattaforma legge il proprio profilo da questa tabella, quindi
-- con l'errore nessuno riesce ad entrare. La causa è una policy che interroga "User" dentro la
-- propria condizione. La funzione is_admin() deve essere SECURITY DEFINER (aggira la RLS) e le
-- policy devono usarla invece di fare una SELECT su "User".

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;

-- 1. Funzione di controllo ruolo che non passa dalla RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public."User" WHERE id = auth.uid() AND role = 'admin');
$$;

-- 2. Si tolgono TUTTE le policy attuali di "User" (anche quelle con nomi sconosciuti)
DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'User' LOOP
    EXECUTE format('DROP POLICY %I ON public."User"', p.policyname);
  END LOOP;
END $$;

-- 3. Policy corrette
CREATE POLICY "Users can view own profile" ON public."User"
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public."User"
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update profiles" ON public."User"
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete profiles" ON public."User"
  FOR DELETE USING (public.is_admin());

-- 4. Controllo: senza accesso (chiave anon) la tabella non deve restituire righe né errori
--    curl "<URL>/rest/v1/User?select=id" -H "apikey: <ANON_KEY>"   →   []
