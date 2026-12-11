// Gestione utenti lato server: usa la chiave service_role di Supabase, che NON deve mai arrivare al browser.
// Usato sia dalla funzione Vercel (api/users.ts) sia dal server di sviluppo (vite.config.ts).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ALL_MODULE_IDS, knownModules } from '../src/auth/modules.js';

export interface UsersEnv { url: string; serviceKey: string; masterEmail: string }
export interface UsersRequest { method: string; authorization?: string; origin?: string; body?: any }
export interface UsersResponse { status: number; json: unknown }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fail = (status: number, error: string): UsersResponse => ({ status, json: { error } });

interface Caller { id: string; email: string; isMaster: boolean }

async function authorize(admin: SupabaseClient, env: UsersEnv, authorization?: string): Promise<Caller | UsersResponse> {
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return fail(401, 'Accesso richiesto.');
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return fail(401, 'Sessione non valida. Accedi di nuovo.');
  const email = (data.user.email ?? '').toLowerCase();
  const isMaster = email === env.masterEmail.toLowerCase();
  if (!isMaster) {
    const { data: p } = await admin.from('User').select('role, is_approved').eq('id', data.user.id).maybeSingle();
    if (!p || p.is_approved !== 1 || p.role !== 'admin') return fail(403, 'Non hai il permesso di gestire gli utenti.');
  }
  return { id: data.user.id, email, isMaster };
}

export async function handleUsers(req: UsersRequest, env: UsersEnv): Promise<UsersResponse> {
  if (!env.url || !env.serviceKey) return fail(500, 'Server non configurato: manca SUPABASE_SERVICE_ROLE_KEY.');
  const admin = createClient(env.url, env.serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const caller = await authorize(admin, env, req.authorization);
  if ('status' in caller) return caller;
  const master = env.masterEmail.toLowerCase();

  // ── Elenco ──
  if (req.method === 'GET') {
    const { data: list, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
    if (error) return fail(500, 'Impossibile leggere gli utenti.');
    const { data: profiles } = await admin.from('User').select('id, name, full_name, role, is_approved, accessible_modules');
    const byId = new Map((profiles ?? []).map(p => [p.id as string, p]));
    const users = list.users.map(u => {
      const p = byId.get(u.id);
      const email = (u.email ?? '').toLowerCase();
      const banned = !!u.banned_until && new Date(u.banned_until).getTime() > Date.now();
      const isMaster = email === master;
      const isAdmin = isMaster || p?.role === 'admin';
      return {
        id: u.id, email: u.email ?? '', name: p?.name || p?.full_name || (u.user_metadata?.name as string) || '',
        isMaster, role: isMaster ? 'master' : isAdmin ? 'admin' : 'user',
        modules: isAdmin ? ALL_MODULE_IDS : knownModules(p?.accessible_modules),
        // disattivato > invitato (non ha ancora scelto la password) > attivo
        status: banned || (p && p.is_approved !== 1 && !isMaster) ? 'disabled' : u.last_sign_in_at ? 'active' : 'invited',
        invitedAt: u.invited_at ?? u.created_at, lastSignInAt: u.last_sign_in_at ?? null,
      };
    }).sort((a, b) => Number(b.isMaster) - Number(a.isMaster) || a.email.localeCompare(b.email));
    return { status: 200, json: { users, caller: { isMaster: caller.isMaster } } };
  }

  if (req.method !== 'POST') return fail(405, 'Metodo non consentito.');
  const b = req.body ?? {};
  // il link di registrazione deve puntare all'origine da cui parte la richiesta
  const redirectTo = req.origin ? `${req.origin}/reset-password` : undefined;

  // ── Invito / reinvio ──
  if (b.action === 'invite' || b.action === 'resend') {
    let email = String(b.email ?? '').trim().toLowerCase();
    let name = String(b.name ?? '').trim();
    if (b.action === 'resend') {
      const { data, error } = await admin.auth.admin.getUserById(String(b.id ?? ''));
      if (error || !data.user) return fail(404, 'Utente non trovato.');
      if (data.user.last_sign_in_at) return fail(409, 'Questa persona ha già attivato l’account.');
      email = (data.user.email ?? '').toLowerCase();
      name = name || String(data.user.user_metadata?.name ?? '');
    }
    if (!EMAIL_RE.test(email)) return fail(400, 'Indirizzo email non valido.');
    if (b.action === 'invite') {
      if (!name) return fail(400, 'Inserisci il nome della persona.');
      const { data: all } = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
      if (((all?.users ?? []) as { email?: string }[]).some(u => (u.email ?? '').toLowerCase() === email)) return fail(409, 'Esiste già un account con questo indirizzo. Se non ha ancora attivato l’account, usa "Reinvia l’invito".');
    }
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { name }, redirectTo });
    if (error || !data.user) return fail(502, `Invio dell’email non riuscito: ${error?.message ?? 'errore sconosciuto'}`);
    if (b.action === 'invite') {
      const role = b.role === 'admin' ? 'admin' : 'user';
      const { error: e2 } = await admin.from('User').upsert({ id: data.user.id, email, name, full_name: name, role, is_approved: 1, accessible_modules: knownModules(b.modules) }, { onConflict: 'id' });
      if (e2) return fail(500, 'Invito inviato, ma il profilo non è stato salvato. Riprova.');
    }
    return { status: 200, json: { ok: true } };
  }

  // ── Modifica ──
  if (b.action === 'update') {
    const id = String(b.id ?? '');
    const { data, error } = await admin.auth.admin.getUserById(id);
    if (error || !data.user) return fail(404, 'Utente non trovato.');
    if ((data.user.email ?? '').toLowerCase() === master) return fail(403, 'L’utente master non si può modificare.');
    const patch: Record<string, unknown> = {};
    if (typeof b.name === 'string' && b.name.trim()) { patch.name = b.name.trim(); patch.full_name = b.name.trim(); }
    if (Array.isArray(b.modules)) patch.accessible_modules = knownModules(b.modules);
    if (b.role === 'admin' || b.role === 'user') {
      if (data.user.id === caller.id) return fail(400, 'Non puoi cambiare il tuo stesso ruolo.');
      patch.role = b.role;
    }
    // disattivare = nessun accesso (profilo non approvato e account bloccato); riattivare lo ripristina
    if (typeof b.active === 'boolean') {
      if (data.user.id === caller.id) return fail(400, 'Non puoi disattivare il tuo stesso account.');
      patch.is_approved = b.active ? 1 : 0;
      const { error: e3 } = await admin.auth.admin.updateUserById(id, { ban_duration: b.active ? 'none' : '876000h' });
      if (e3) return fail(500, 'Impossibile cambiare lo stato dell’account.');
    }
    if (Object.keys(patch).length === 0) return fail(400, 'Niente da modificare.');
    const { error: e2 } = await admin.from('User').update(patch).eq('id', id);
    return e2 ? fail(500, 'Modifica non riuscita.') : { status: 200, json: { ok: true } };
  }

  // ── Rimozione ──
  if (b.action === 'remove') {
    const id = String(b.id ?? '');
    if (id === caller.id) return fail(400, 'Non puoi rimuovere il tuo stesso account.');
    const { data, error } = await admin.auth.admin.getUserById(id);
    if (error || !data.user) return fail(404, 'Utente non trovato.');
    if ((data.user.email ?? '').toLowerCase() === master) return fail(403, 'L’utente master non si può rimuovere.');
    const { error: e2 } = await admin.auth.admin.deleteUser(id);
    return e2 ? fail(500, 'Rimozione non riuscita.') : { status: 200, json: { ok: true } };
  }

  return fail(400, 'Azione non riconosciuta.');
}

export const MASTER_EMAIL_DEFAULT = 'r.azevedo@rilodp.it';
