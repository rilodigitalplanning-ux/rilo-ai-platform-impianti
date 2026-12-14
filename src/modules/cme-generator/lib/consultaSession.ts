// Conversazioni di "Consulta BD": vivono solo in sessionStorage (svuotato alla chiusura della scheda)
// e vengono cancellate al logout. File volutamente senza dipendenze, perché lo importa anche l'auth.
export const SESSION_PREFIX = 'cme_consulta_v1:';

/** Cancella tutte le conversazioni della sessione (logout). */
export function clearConsultaSession() {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(SESSION_PREFIX)) sessionStorage.removeItem(k);
  } catch {
    /* storage non disponibile */
  }
}
