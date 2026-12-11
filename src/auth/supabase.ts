import { createClient } from '@supabase/supabase-js';

// Client di autenticazione della piattaforma (schema "public": tabella "User" con i profili).
// Usa lo stesso progetto Supabase dei moduli, quindi la sessione salvata nel browser è condivisa.
const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://placeholder.supabase.co';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'placeholder';

export const authClient = createClient(url, anonKey);
