-- Registra chi ha creato ogni progetto (utente reale della piattaforma).
-- Gli utenti con livello USER possono eliminare solo i progetti creati da loro;
-- master e admin eliminano qualsiasi progetto. I progetti già esistenti restano
-- senza creatore (NULL): li eliminano solo master e admin.
ALTER TABLE cme_generator.cme_projects ADD COLUMN IF NOT EXISTS created_by UUID;
ALTER TABLE public."ProjectGroup"      ADD COLUMN IF NOT EXISTS "createdBy" UUID;
NOTIFY pgrst, 'reload schema';
