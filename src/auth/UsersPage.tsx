// Gestione utenti della piattaforma (modulo esterno ai moduli di lavoro): visibile solo all'utente master
// e a chi ha ricevuto il permesso di gestire gli utenti.
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Mail, MoreHorizontal, Plus, Search, X } from 'lucide-react';
import { useAuth } from './AuthContext';
import { PLATFORM_MODULES as ALL_PLATFORM_MODULES, FROZEN_MODULES } from './modules';

// nell'elenco dei permessi non compaiono i moduli congelati
const PLATFORM_MODULES = ALL_PLATFORM_MODULES.filter(m => !FROZEN_MODULES.includes(m.id));
import { inviteUser, listUsers, removeUser, resendInvite, updateUser, type ManagedUser } from './usersApi';
import { fieldCls, labelCls, primaryBtn } from './AuthLayout';

const dateFmt = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmt = (s: string | null) => (s ? dateFmt.format(new Date(s)) : '—');
const ghost = 'rounded-md border border-black/15 px-3 py-1.5 text-[12px] text-black/70 transition-colors hover:bg-black/5 dark:border-white/15 dark:text-white/70 dark:hover:bg-white/10';
const chip = 'rounded bg-black/5 px-1.5 py-0.5 text-[11px] text-black/60 dark:bg-white/10 dark:text-white/60';
const moduleLabel = (id: string) => PLATFORM_MODULES.find(m => m.id === id)?.label ?? id;

export function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<ManagedUser[] | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');

  const load = useCallback(async () => {
    try { const r = await listUsers(); setUsers(r.users); setError(''); }
    catch (e) { setError((e as Error).message); setUsers([]); }
  }, []);
  useEffect(() => { if (user?.canManageUsers) void load(); }, [user?.canManageUsers, load]);

  const shown = useMemo(() => (users ?? []).filter(u => {
    const t = query.trim().toLowerCase();
    return (!t || u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t)) && (roleFilter === 'all' || (roleFilter === 'admin' ? u.role !== 'user' : u.role === 'user'));
  }), [users, query, roleFilter]);

  if (!user?.canManageUsers) return <Navigate to="/" replace />;

  const act = async (id: string, fn: () => Promise<unknown>, ok: string) => {
    setMenu(null); setBusyId(id); setNotice(''); setError('');
    try { await fn(); setNotice(ok); await load(); } catch (e) { setError((e as Error).message); }
    setBusyId(null);
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black dark:bg-[#0a0a0a] dark:text-white">
      <header className="flex h-14 items-center justify-between border-b border-black/5 bg-white px-6 dark:border-white/5 dark:bg-[#141414]">
        <Link to="/" className="flex items-center gap-2 text-[13px] text-black/60 transition-colors hover:text-black dark:text-white/60 dark:hover:text-white">
          <ArrowLeft size={16} /> Moduli
        </Link>
        <span className="text-[13px] font-medium">Gestione utenti</span>
        <span className="w-16" />
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[20px] font-medium">Utenti</h1>
            <p className="mt-1 text-[13px] text-black/50 dark:text-white/50">Invita una persona: riceverà un’email con il link per scegliere la password.</p>
          </div>
          <button onClick={() => setInviting(true)} className="flex h-10 items-center gap-2 rounded-lg bg-[#81292C] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#6a2124]">
            <Plus size={16} /> Invita una persona
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/30 dark:text-white/30" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cerca per nome o email" aria-label="Cerca" className={`${fieldCls} !h-9 w-64 !pl-9 !text-[13px]`} />
          </div>
          <div className="flex items-center gap-1 text-[12px]" role="group" aria-label="Filtra per ruolo">
            {([['all', 'Tutti'], ['admin', 'Amministratori'], ['user', 'Utenti']] as const).map(([id, label]) => (
              <button key={id} onClick={() => setRoleFilter(id)} className={`rounded-md px-2.5 py-1.5 transition-colors ${roleFilter === id ? 'bg-black/10 font-medium dark:bg-white/15' : 'text-black/50 hover:bg-black/5 dark:text-white/50 dark:hover:bg-white/10'}`}>{label}</button>
            ))}
          </div>
        </div>

        {error && <p role="alert" className="mb-4 text-[13px] text-red-600 dark:text-red-400">{error}</p>}
        {notice && <p role="status" className="mb-4 text-[13px] text-emerald-700 dark:text-emerald-400">{notice}</p>}

        <div className="overflow-visible rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#141414]">
          {users === null ? (
            <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin text-black/40 dark:text-white/40" /></div>
          ) : (
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-black/10 text-[12px] text-black/50 dark:border-white/10 dark:text-white/50">
                  <th className="px-5 py-3 font-normal">Nome</th>
                  <th className="px-5 py-3 font-normal">Ruolo</th>
                  <th className="hidden px-5 py-3 font-normal md:table-cell">Moduli</th>
                  <th className="px-5 py-3 font-normal">Stato</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody>
                {shown.map(u => (
                  <tr key={u.id} className="border-b border-black/5 last:border-0 dark:border-white/5">
                    <td className="px-5 py-3">
                      <div className="font-medium">{u.name || u.email}</div>
                      <div className="text-[12px] text-black/50 dark:text-white/50">{u.email}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={chip}>{u.role === 'master' ? 'Master' : u.role === 'admin' ? 'Amministratore' : 'Utente'}</span>
                      </div>
                    </td>
                    <td className="hidden px-5 py-3 md:table-cell">
                      {u.role !== 'user' ? <span className="text-black/50 dark:text-white/50">Tutti</span>
                        : u.modules.length === 0 ? <span className="text-black/40 dark:text-white/40">Nessuno</span>
                        : <span title={u.modules.map(moduleLabel).join(', ')}>{u.modules.filter(id => PLATFORM_MODULES.some(m => m.id === id)).length} di {PLATFORM_MODULES.length}</span>}
                    </td>
                    <td className="px-5 py-3">
                      {u.status === 'active' ? <span className="text-emerald-700 dark:text-emerald-400">Attivo · {fmt(u.lastSignInAt)}</span>
                        : u.status === 'invited' ? <span className="text-amber-700 dark:text-amber-400">Invitato il {fmt(u.invitedAt)}</span>
                        : <span className="text-red-600 dark:text-red-400">Disattivato</span>}
                    </td>
                    <td className="relative px-2 py-3 text-right">
                      {busyId === u.id ? <Loader2 size={16} className="ml-auto mr-3 animate-spin text-black/40 dark:text-white/40" /> : !u.isMaster && (
                        <>
                          <button onClick={() => setMenu(m => (m === u.id ? null : u.id))} aria-label={`Azioni per ${u.email}`} className="rounded-md p-2 text-black/40 transition-colors hover:bg-black/5 hover:text-black dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"><MoreHorizontal size={16} /></button>
                          {menu === u.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                              <div className="absolute right-4 top-11 z-20 w-56 rounded-lg border border-black/10 bg-white py-1 text-left shadow-xl dark:border-white/10 dark:bg-[#1b1b1b]">
                                <button onClick={() => { setMenu(null); setEditing(u); }} className="w-full px-3 py-2 text-left text-[13px] hover:bg-black/5 dark:hover:bg-white/10">Modifica</button>
                                {u.status === 'invited' && (
                                  <button onClick={() => act(u.id, () => resendInvite(u.id), `Invito inviato di nuovo a ${u.email}`)} className="flex w-full items-center gap-2 px-3 py-2 text-[13px] hover:bg-black/5 dark:hover:bg-white/10"><Mail size={14} /> Reinvia l’invito</button>
                                )}
                                {u.status === 'disabled'
                                  ? <button onClick={() => act(u.id, () => updateUser({ id: u.id, active: true }), 'Accesso riattivato')} className="w-full px-3 py-2 text-left text-[13px] hover:bg-black/5 dark:hover:bg-white/10">Riattiva l’accesso</button>
                                  : <button onClick={() => act(u.id, () => updateUser({ id: u.id, active: false }), 'Accesso disattivato')} className="w-full px-3 py-2 text-left text-[13px] hover:bg-black/5 dark:hover:bg-white/10">Disattiva l’accesso</button>}
                                <button
                                  onClick={() => { if (window.confirm(`Rimuovere ${u.name || u.email}? L’account verrà eliminato e non si può annullare.`)) void act(u.id, () => removeUser(u.id), 'Utente rimosso'); else setMenu(null); }}
                                  className="w-full px-3 py-2 text-left text-[13px] text-red-600 hover:bg-black/5 dark:text-red-400 dark:hover:bg-white/10"
                                >Rimuovi l’utente</button>
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && !error && <tr><td colSpan={5} className="px-5 py-10 text-center text-black/40 dark:text-white/40">Nessun utente</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {inviting && <UserDialog onClose={() => setInviting(false)} onDone={(msg) => { setInviting(false); setNotice(msg); void load(); }} />}
      {editing && <UserDialog user={editing} onClose={() => setEditing(null)} onDone={(msg) => { setEditing(null); setNotice(msg); void load(); }} />}
    </div>
  );
}

// Invito di una nuova persona o modifica di un utente esistente
function UserDialog({ user, onClose, onDone }: { user?: ManagedUser; onClose: () => void; onDone: (msg: string) => void }) {
  const editing = !!user;
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [role, setRole] = useState<'admin' | 'user'>(user?.role === 'admin' ? 'admin' : 'user');
  const [modules, setModules] = useState<string[]>(user?.modules ?? PLATFORM_MODULES.map(m => m.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggle = (id: string) => setModules(m => (m.includes(id) ? m.filter(x => x !== id) : [...m, id]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (editing) {
        await updateUser({ id: user!.id, name: name.trim(), modules, role });
        onDone('Modifiche salvate');
      } else {
        await inviteUser({ name: name.trim(), email: email.trim(), role, modules });
        onDone(`Invito inviato a ${email.trim()}`);
      }
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={onClose}>
      <form onSubmit={submit} onMouseDown={e => e.stopPropagation()} role="dialog" aria-label={editing ? 'Modifica utente' : 'Invita una persona'} className="max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-[#141414]">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-[17px] font-medium">{editing ? 'Modifica utente' : 'Invita una persona'}</h2>
            <p className="mt-1 text-[13px] text-black/50 dark:text-white/50">{editing ? user!.email : 'Riceverà un’email con il link per creare la password.'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Chiudi" className="rounded-md p-1 text-black/40 hover:text-black dark:text-white/40 dark:hover:text-white"><X size={16} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label htmlFor="u-name" className={labelCls}>Nome e cognome</label>
            <input id="u-name" autoFocus value={name} onChange={e => setName(e.target.value)} className={fieldCls} />
          </div>
          {!editing && (
            <div>
              <label htmlFor="u-email" className={labelCls}>Email</label>
              <input id="u-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@azienda.it" className={fieldCls} />
            </div>
          )}
          <div>
            <span className={labelCls}>Livello di accesso</span>
            <div className="flex gap-2">
              {([['user', 'Utente'], ['admin', 'Amministratore']] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={role === id}
                  className={`h-9 flex-1 rounded-lg border text-[13px] transition-colors ${role === id ? 'border-[#81292C] bg-[#81292C]/10 font-medium text-[#81292C] dark:text-[#e07a7e]' : 'border-black/15 text-black/60 hover:bg-black/5 dark:border-white/15 dark:text-white/60 dark:hover:bg-white/10'}`}>{label}</button>
              ))}
            </div>
            <p className="mt-1.5 text-[12px] text-black/50 dark:text-white/50">
              {role === 'admin' ? 'Accede a tutti i moduli e gestisce gli utenti.' : 'Non elimina progetti salvati, non carica prezzari e non gestisce gli utenti.'}
            </p>
          </div>
          {role !== 'admin' && (
            <div>
              <span className={labelCls}>Moduli a cui può accedere</span>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {PLATFORM_MODULES.map(m => (
                  <label key={m.id} className="flex cursor-pointer items-center gap-2 text-[13px] text-black/70 dark:text-white/70">
                    <input type="checkbox" checked={modules.includes(m.id)} onChange={() => toggle(m.id)} className="h-4 w-4 accent-[#81292C]" />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
          )}
          {error && <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className={ghost}>Annulla</button>
            <button type="submit" disabled={busy || !name.trim() || (!editing && !email.trim())} className={`${primaryBtn} !h-9 !w-auto px-5 !text-[13px]`}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : editing ? 'Salva' : 'Invia l’invito'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
