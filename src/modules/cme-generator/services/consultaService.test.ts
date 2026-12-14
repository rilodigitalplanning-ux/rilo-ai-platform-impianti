import { describe, it, expect, beforeEach, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('sessionStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
});
Object.defineProperty(globalThis.sessionStorage, 'keys', { value: () => [...store.keys()] });
const realKeys = Object.keys;
vi.spyOn(Object, 'keys').mockImplementation((o: object) => (o === (globalThis as any).sessionStorage ? [...store.keys()] : realKeys(o)));

const svc = await import('./consultaService');

describe('conversazioni Consulta BD (solo sessione, private per utente)', () => {
  beforeEach(() => store.clear());

  it('non usano il database: salvano nella sessione e rileggono', async () => {
    svc.setConsultaOwner('user-a');
    const c = await svc.createConversation('Sabbia nei cavidotti');
    await svc.saveMessage(c.id, 'user', 'Serve una voce per la sabbia');
    await svc.saveMessage(c.id, 'assistant', 'Ecco le voci');
    const msgs = await svc.loadMessages(c.id);
    expect(msgs.map((m) => m.role)).toEqual(['user', 'assistant']);
    expect((await svc.listConversations()).length).toBe(1);
  });

  it('un altro utente non vede le conversazioni', async () => {
    svc.setConsultaOwner('user-a');
    const c = await svc.createConversation('Privata');
    await svc.saveMessage(c.id, 'user', 'segreto');
    svc.setConsultaOwner('user-b');
    expect(await svc.listConversations()).toEqual([]);
    expect(await svc.loadMessages(c.id)).toEqual([]);
  });

  it('le immagini restano in memoria e non finiscono nello storage', async () => {
    svc.setConsultaOwner('user-a');
    const c = await svc.createConversation('Foto');
    await svc.saveMessage(c.id, 'user', 'guarda', [{ mediaType: 'image/jpeg', data: 'QUJD' }]);
    expect([...store.values()].join('')).not.toContain('QUJD');
    expect((await svc.loadMessages(c.id))[0].images.length).toBe(1);
  });

  it('il logout cancella tutto', async () => {
    svc.setConsultaOwner('user-a');
    await svc.createConversation('x');
    svc.clearConsultaSession();
    expect(await svc.listConversations()).toEqual([]);
  });
});
