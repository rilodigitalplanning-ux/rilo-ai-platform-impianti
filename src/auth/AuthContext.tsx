// Autenticazione dell'intera piattaforma (tutti i moduli), con Supabase Auth.
// Il profilo vive in public."User": l'accesso è consentito se is_approved = 1 oppure role = 'admin'.
// Solo per sviluppo: VITE_AUTH_BYPASS=true nel file .env salta il login.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authClient } from './supabase';
import { clearConsultaSession } from '../modules/cme-generator/lib/consultaSession';
import { MASTER_EMAIL } from './constants';
import { ALL_MODULE_IDS, knownModules } from './modules';
import { setCurrentLevel, can, type Level } from './permissions';

export interface PlatformUser { id: string; email: string; name?: string; role: string; level: Level; canManageUsers: boolean; modules: string[] }

interface AuthState {
  user: PlatformUser | null;
  /** true finché non si è verificata la sessione salvata */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
}

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === 'true';
const BYPASS_USER: PlatformUser = { id: '00000000-0000-0000-0000-000000000001', email: 'r.azevedo@rilodp.it', name: 'Rafael Azevedo', role: 'admin', level: 'master', canManageUsers: true, modules: ALL_MODULE_IDS };

const Ctx = createContext<AuthState | null>(null);

/** Messaggi leggibili al posto di quelli grezzi di Supabase */
export function authMessage(err: { message?: string } | null | undefined): string {
  const m = (err?.message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email o password non corrette.';
  if (m.includes('email not confirmed')) return 'Conferma prima il tuo indirizzo email.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Troppi tentativi. Riprova tra qualche minuto.';
  if (m.includes('fetch') || m.includes('network')) return 'Connessione non riuscita. Controlla la rete e riprova.';
  if (m.includes('same password') || m.includes('different from the old')) return 'La nuova password deve essere diversa da quella attuale.';
  if (m.includes('password') && m.includes('characters')) return 'La password è troppo corta.';
  return err?.message || 'Operazione non riuscita. Riprova.';
}

// Carica il profilo e verifica l'approvazione; null con messaggio se l'accesso non è consentito
async function loadProfile(userId: string, fallbackEmail: string): Promise<{ user: PlatformUser | null; reason?: string }> {
  const { data: p, error } = await authClient.from('User').select('*').eq('id', userId).maybeSingle();
  if (error) return { user: null, reason: 'Impossibile leggere il profilo. Riprova.' };
  if (!p) return { user: null, reason: 'Profilo non trovato. Contatta l’amministratore.' };
  const isMaster = (p.email ?? fallbackEmail).toLowerCase() === MASTER_EMAIL;
  if (!isMaster && p.is_approved !== 1) return { user: null, reason: 'Il tuo accesso è disattivato o in attesa di approvazione.' };
  const level: Level = isMaster ? 'master' : p.role === 'admin' ? 'admin' : 'user';
  return { user: { id: p.id, email: p.email ?? fallbackEmail, name: p.name || p.full_name || p.nome || p.display_name || undefined, role: p.role ?? 'user', level, canManageUsers: level !== 'user', modules: level === 'user' ? knownModules(p.accessible_modules) : ALL_MODULE_IDS } };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PlatformUser | null>(BYPASS ? BYPASS_USER : null);
  const [loading, setLoading] = useState(!BYPASS);

  useEffect(() => {
    if (BYPASS) return;
    let alive = true;
    const apply = async (session: { user: { id: string; email?: string } } | null) => {
      if (!session) { if (alive) { setUser(null); setLoading(false); } return; }
      const r = await loadProfile(session.user.id, session.user.email ?? '');
      if (!alive) return;
      if (!r.user) await authClient.auth.signOut().catch(() => {});
      setUser(r.user);
      setLoading(false);
    };
    authClient.auth.getSession().then(({ data }) => apply(data.session)).catch(() => alive && (setUser(null), setLoading(false)));
    // non si chiamano altre API Supabase direttamente nel callback (rischio di blocco): si rimanda
    const { data: sub } = authClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setUser(null);
      else if (event === 'TOKEN_REFRESHED' && !session) setUser(null);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await authClient.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) return authMessage(error);
    const r = await loadProfile(data.user.id, data.user.email ?? email);
    if (!r.user) { await authClient.auth.signOut().catch(() => {}); return r.reason ?? 'Accesso non consentito.'; }
    setUser(r.user);
    return null;
  }, []);

  const signOut = useCallback(async () => {
    clearConsultaSession(); // le conversazioni di Consulta BD non sopravvivono al logout
    await authClient.auth.signOut().catch(() => {});
    setUser(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    const { error } = await authClient.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    return error ? authMessage(error) : null;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await authClient.auth.updateUser({ password });
    return error ? authMessage(error) : null;
  }, []);

  useEffect(() => { setCurrentLevel(user?.level ?? null, user?.id ?? null); }, [user]);

  const value = useMemo(() => ({ user, loading, signIn, signOut, requestPasswordReset, updatePassword }), [user, loading, signIn, signOut, requestPasswordReset, updatePassword]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth deve essere usato dentro AuthProvider');
  return c;
}

/** Permessi dell'utente attuale, per mostrare o nascondere i comandi */
export function usePermissions() {
  const { user } = useAuth();
  const privileged = user?.level === 'master' || user?.level === 'admin';
  return { level: user?.level ?? 'user', isMaster: user?.level === 'master', canDeleteProject: can.deleteProject, canUploadPrezzari: privileged, canManageUsers: privileged };
}
