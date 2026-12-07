import type { ResultadoItem } from '../types';
import { MODELLO_ID, CAT_ID, wbsLevelOf, dimensionValue } from './hierarchy';
import { legacyWbsFields } from './wbs';

/**
 * Sposta un elemento in un'altra posizione del computo. `changes` associa l'id di un livello
 * (wbs1…wbsN, cat, modello) al nuovo valore; i livelli non indicati restano quelli attuali.
 * `depth` è il numero di livelli WBS del computo.
 */
export function relocate(r: ResultadoItem, changes: Record<string, string>, depth: number): ResultadoItem {
  const next: ResultadoItem = { ...r };
  const touchesWbs = Object.keys(changes).some(id => wbsLevelOf(id) > 0);
  if (touchesWbs) {
    const levels = Array.from({ length: depth }, (_, n) => {
      const id = `wbs${n + 1}`;
      return (changes[id] ?? dimensionValue(r, id)).trim();
    });
    // i livelli finali vuoti si tolgono; quelli vuoti in mezzo diventano "Generale" per non spostare gli altri
    while (levels.length && !levels[levels.length - 1]) levels.pop();
    const wbs = levels.map(v => v || 'Generale');
    Object.assign(next, { wbs }, legacyWbsFields(wbs));
  }
  if (changes[CAT_ID] !== undefined) next.categoria = changes[CAT_ID].trim() || 'Generale';
  if (changes[MODELLO_ID] !== undefined) (next as ResultadoItem & { modello?: string }).modello = changes[MODELLO_ID].trim() || undefined;
  return next;
}
