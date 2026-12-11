import { authClient } from './supabase';

export interface ManagedUser {
  id: string; email: string; name: string;
  isMaster: boolean; role: 'master' | 'admin' | 'user'; modules: string[];
  status: 'invited' | 'active' | 'disabled'; invitedAt: string | null; lastSignInAt: string | null;
}

async function call<T>(method: 'GET' | 'POST', body?: unknown): Promise<T> {
  const { data } = await authClient.auth.getSession();
  const res = await fetch('/api/users', {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null);
  if (!res) throw new Error('Connessione non riuscita. Riprova.');
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error || 'Operazione non riuscita.');
  return json as T;
}

export const listUsers = () => call<{ users: ManagedUser[]; caller: { isMaster: boolean } }>('GET');
export const inviteUser = (v: { email: string; name: string; role: 'admin' | 'user'; modules: string[] }) => call('POST', { action: 'invite', ...v });
export const resendInvite = (id: string) => call('POST', { action: 'resend', id });
export const updateUser = (v: { id: string; name?: string; role?: 'admin' | 'user'; modules?: string[]; active?: boolean }) => call('POST', { action: 'update', ...v });
export const removeUser = (id: string) => call('POST', { action: 'remove', id });
