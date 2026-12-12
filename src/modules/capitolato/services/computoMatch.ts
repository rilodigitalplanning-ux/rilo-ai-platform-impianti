/**
 * Cruzamento computo (CME Generator) ↔ biblioteca elementi (Capitolato).
 *
 * Chiave di una voce = prezzario di provenienza + codice. Lo stesso codice in prezzari o edizioni
 * diverse non è mai la stessa voce. Il prezzario si confronta per id; se manca da una delle due
 * parti, per nome. Più voci del computo collegate allo stesso elemento danno un solo elemento.
 */

export interface VoceComputo {
  prezzarioId?: number | null;
  prezzarioNome?: string;
  codice: string;
}

export interface LinkElemento {
  element_id: string;
  prezzario_id: number | null;
  prezzario_nome: string;
  codice: string;
}

const norm = (s?: string | null) => (s ?? '').trim().toUpperCase();

/** Estrae le voci di prezzario usate dal computo (una per prezzario+codice). */
export function vociDelComputo(resultados: Iterable<readonly [string, any]> | undefined | null): VoceComputo[] {
  const out = new Map<string, VoceComputo>();
  const add = (v: VoceComputo) => {
    const c = norm(v.codice);
    if (!c) return;
    const k = `${v.prezzarioId ?? norm(v.prezzarioNome)}|${c}`;
    if (!out.has(k)) out.set(k, { prezzarioId: v.prezzarioId ?? null, prezzarioNome: v.prezzarioNome?.trim(), codice: c });
  };
  const isNvp = (x: any) => String(x?.status ?? '').toUpperCase() === 'NVP';
  for (const [, r] of resultados ?? []) {
    if (isNvp(r)) continue; // le NVP si inseriscono a mano nel capitolato
    const subs: any[] = (r?.subItems ?? []).filter((si: any) => !isNvp(si));
    for (const si of subs) {
      add({ prezzarioId: si.prezzarioId, prezzarioNome: si.prezzarioNome ?? r.originePrezzo, codice: si.codicePrezzarioTarget });
    }
    // computo senza composizione: vale la tariffa dell'elemento col suo prezzario di origine
    if (!(r?.subItems ?? []).length && r?.tariffaOriginal) add({ prezzarioNome: r.originePrezzo, codice: r.tariffaOriginal });
  }
  return [...out.values()];
}

const stessoPrezzario = (v: VoceComputo, l: LinkElemento) => {
  if (v.prezzarioId != null && l.prezzario_id != null) return v.prezzarioId === l.prezzario_id;
  if (v.prezzarioNome && l.prezzario_nome) return norm(v.prezzarioNome) === norm(l.prezzario_nome);
  return false; // prezzario non determinabile: nessun abbinamento (un codice da solo è ambiguo)
};

/** Elementi della libreria da includere + quante voci del computo non hanno un elemento. */
export function elementiCollegati(voci: VoceComputo[], links: LinkElemento[]): { elementIds: Set<string>; senzaElemento: number } {
  const perCodice = new Map<string, LinkElemento[]>();
  for (const l of links) perCodice.set(norm(l.codice), [...(perCodice.get(norm(l.codice)) ?? []), l]);
  const elementIds = new Set<string>();
  let senzaElemento = 0;
  for (const v of voci) {
    const hit = (perCodice.get(norm(v.codice)) ?? []).filter((l) => stessoPrezzario(v, l));
    if (hit.length === 0) senzaElemento++;
    for (const l of hit) elementIds.add(l.element_id);
  }
  return { elementIds, senzaElemento };
}
