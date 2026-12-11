// Livelli di accesso della piattaforma:
//   master — controllo totale (l'indirizzo è fissato in constants.ts);
//   admin  — tutti i moduli e funzioni, gestisce gli utenti;
//   user   — accede ai moduli abilitati; elimina solo i progetti creati da lui, non carica prezzari e non gestisce utenti.
// Questi controlli nascondono i comandi e bloccano le funzioni dell'app; la gestione utenti è protetta anche dal server.
export type Level = 'master' | 'admin' | 'user';

let current: Level | null = null;
let currentId: string | null = null;
export const setCurrentLevel = (l: Level | null, userId: string | null = null) => { current = l; currentId = userId; };
export const getCurrentUserId = () => currentId;

const isPrivileged = () => current === 'master' || current === 'admin';

export const can = {
  /** master/admin eliminano qualsiasi progetto; l'utente solo quelli che ha creato (createdBy registrato alla creazione) */
  deleteProject: (createdBy?: string | null) => isPrivileged() || (!!createdBy && createdBy === currentId),
  uploadPrezzari: isPrivileged,
  manageUsers: isPrivileged,
};

/** Per le funzioni di servizio: interrompe l'operazione se il livello attuale non la consente */
export function assertCanDeleteProject(createdBy: string | null | undefined, message: string): void {
  if (!can.deleteProject(createdBy)) throw new Error(message);
}

export function assertCan(action: 'uploadPrezzari' | 'manageUsers', message: string): void {
  if (!can[action]()) throw new Error(message);
}
