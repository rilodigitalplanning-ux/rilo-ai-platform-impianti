-- Rilo AI Platform — gestione utenti (utente master + permesso "gestire utenti")
-- Da eseguire nel SQL Editor di Supabase DOPO supabase-auth-fix.sql.

-- 1. Permesso per accedere alla gestione utenti (solo il master lo concede)
ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS can_manage_users BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Il trigger di registrazione non assegna più ruoli speciali a indirizzi scritti nel codice:
--    ogni nuovo profilo parte come utente semplice; l'invito (server) lo approva.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public."User" (id, email, is_approved, role, name, full_name)
  VALUES (
    NEW.id, NEW.email, 0, 'user',
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- 3. Utente master: amministratore approvato con permesso di gestire gli utenti.
--    L'utente deve già esistere in Authentication › Users (se non c'è, crealo da lì con "Add user").
UPDATE public."User"
SET role = 'admin', is_approved = 1, can_manage_users = TRUE
WHERE lower(email) = 'r.azevedo@rilodp.it';

-- Controllo: deve mostrare 1 riga con role = admin, is_approved = 1, can_manage_users = true
SELECT email, role, is_approved, can_manage_users FROM public."User" WHERE lower(email) = 'r.azevedo@rilodp.it';
