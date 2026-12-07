// ─────────────────────────────────────────────────────────────────────────────
// src/modules/cme-generator/services/pricing.ts
// Funzioni pure per i prezzi del progetto in corso: analisi NVP, ricalcolo dei
// totali, raggruppamento per voce (Elenco Prezzi) e sostituzione/eliminazione
// di una voce in tutto il progetto.
//
// Invariante da mantenere (gli export Excel e le viste leggono `total` memorizzato):
//   valoreUnitario = Σ sottovoce.valoreUnitario × sottovoce.quantitaComposizione
//   total          = round2(valoreUnitario × quantitaElemento)
// Le NVP "di elemento" non hanno sottovoci: valoreUnitario = totale dell'analisi.
// ─────────────────────────────────────────────────────────────────────────────
import type { ResultadoItem, SubItem } from '../types';

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

// ── Analisi NVP ───────────────────────────────────────────────────────────────
/** Esito di una NVP saltata dall'utente: nessun prezzo, da completare in Analisi Prezzi */
export const SKIPPED_NVP = { valoreUnitario: 0, originePrezzo: 'NVP — Non indicato', nvpDetails: null } as const;

export interface NvpRow {
  id: string;
  descrizione: string;
  um: string;
  quantita: number;
  prezzoUnitario: number;
  /** Se la riga proviene da una voce di prezzario: codice e nome del prezzario */
  codice?: string;
  prezzario?: string;
}

export interface NvpDetails {
  materiali: NvpRow[];
  scontoPercentuale: number;
  manoDOpera: NvpRow[];
  /** Righe di noleggio (dal prezzario); le NVP salvate in passato hanno un solo importo numerico */
  noleggi: NvpRow[] | number;
  trasportiPercentuale: number;
  speseGeneraliPercentuale: number;
  utiliPercentuale: number;
  fonte: string;
  /** Testo descrittivo della voce NVP (come la descrizione di una voce di prezzario). Se vuoto si usa il nome dell'elemento. */
  descrizione?: string;
}

export interface NvpBreakdown {
  totaleA: number;         // materiali
  totaleScontato: number;  // materiali scontati
  totaleB: number;         // manodopera
  totaleC: number;         // noleggi
  totaleD: number;         // trasporti
  totaleE: number;         // totale costo
  totaleF: number;         // spese generali
  totaleG: number;         // utili d'impresa
  totaleFinale: number;
}

export function computeNvp(d: Partial<NvpDetails>): NvpBreakdown {
  const totaleA = (d.materiali ?? []).reduce((s, m) => s + m.quantita * m.prezzoUnitario, 0);
  const totaleScontato = totaleA * (1 - (d.scontoPercentuale ?? 0) / 100);
  const totaleB = (d.manoDOpera ?? []).reduce((s, m) => s + m.quantita * m.prezzoUnitario, 0);
  const totaleC = Array.isArray(d.noleggi)
    ? d.noleggi.reduce((s, m) => s + m.quantita * m.prezzoUnitario, 0)
    : (d.noleggi ?? 0);
  const totaleD = totaleScontato * ((d.trasportiPercentuale ?? 0) / 100);
  const totaleE = totaleScontato + totaleB + totaleC + totaleD;
  const totaleF = totaleE * ((d.speseGeneraliPercentuale ?? 0) / 100);
  const totaleG = (totaleE + totaleF) * ((d.utiliPercentuale ?? 0) / 100);
  return { totaleA, totaleScontato, totaleB, totaleC, totaleD, totaleE, totaleF, totaleG, totaleFinale: totaleE + totaleF + totaleG };
}

// Normalizza i noleggi di NVP salvate in passato (importo unico) in una riga
export function noleggiRows(d: Partial<NvpDetails> | undefined | null): NvpRow[] {
  const n = d?.noleggi;
  if (Array.isArray(n)) return n;
  if (typeof n === 'number' && n > 0) {
    return [{ id: 'legacy', descrizione: 'Noleggi', um: 'cad', quantita: 1, prezzoUnitario: n }];
  }
  return [];
}

export const computeNvpTotal = (d: Partial<NvpDetails>) => computeNvp(d).totaleFinale;

// ── Ricalcolo del risultato ───────────────────────────────────────────────────
export function recomputeResult(r: ResultadoItem): ResultadoItem {
  let valoreUnitario = r.valoreUnitario;
  if (r.subItems.length > 0) {
    valoreUnitario = r.subItems.reduce((s, sub) => s + sub.valoreUnitario * sub.quantitaComposizione, 0);
  } else if (r.nvpDetails) {
    valoreUnitario = computeNvpTotal(r.nvpDetails);
  }
  return { ...r, valoreUnitario, total: round2(valoreUnitario * r.quantitaElemento) };
}

// ── Raggruppamento per voce (Elenco Prezzi) ───────────────────────────────────
export type VoceRowKind = 'voce' | 'nvp' | 'nf' | 'risorsa';

export interface VoceRow {
  key: string;
  kind: VoceRowKind;
  codice: string;
  descrizione: string;
  um: string;
  prezzario: string;
  nElementi: number;
  quantita: number;
  valoreUnitario: number;
  importo: number;
  elementIds: string[];
  /** Solo per kind 'risorsa': manodopera o noleggio preso dal prezzario dentro un'analisi NVP */
  tipoRisorsa?: RisorsaTipo;
  /** Testi descrittivi distinti (normalizzati per il confronto) con cui compare la stessa tariffa */
  descrizioni: string[];
  /** Stessa tariffa con testi descrittivi diversi: la tariffa deve essere univoca */
  conflitto?: boolean;
}

export type RisorsaTipo = 'Manodopera' | 'Noleggio';

const prezzarioOf = (r: ResultadoItem, sub: SubItem) => sub.prezzarioNome || r.originePrezzo || '';

// La TARIFFA (codice di prezzario o NVP) identifica la voce: stessa tariffa = stessa voce, anche con
// testi descrittivi diversi (in quel caso si segnala un conflitto). Confronto senza maiuscole né spazi.
export const normTariffa = (code: string | undefined | null) => String(code ?? '').toUpperCase().replace(/\s+/g, '');
export const normText = (t: string | undefined | null) => String(t ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Descrizione di una NVP: quella scritta dall'utente nell'analisi, altrimenti il testo di ripiego */
export const nvpText = (details: Partial<NvpDetails> | null | undefined, fallback: string): string =>
  details?.descrizione?.trim() || fallback;

export const isNvpSub = (sub: SubItem) => sub.status === 'NVP' || !!sub.nvpDetails;
/** Tariffa NVP di una sottovoce (dopo una conversione in NVP il codice originale resta in codiceDeiOriginal) */
export const nvpCodeOfSub = (sub: SubItem) =>
  sub.codicePrezzarioTarget && sub.codicePrezzarioTarget !== 'NVP' ? sub.codicePrezzarioTarget : (sub.codiceDeiOriginal || '');
/** Chiave di una NVP; senza tariffa si ripiega sulla descrizione */
export const nvpKey = (code: string | undefined | null, fallbackText: string) =>
  `N|${normTariffa(code) || '~' + normText(fallbackText)}`;

export const subKey = (r: ResultadoItem, sub: SubItem) =>
  isNvpSub(sub) ? nvpKey(nvpCodeOfSub(sub), r.descrizioneElemento)
    : `V|${normTariffa(sub.codicePrezzarioTarget)}|${normText(sub.descrizionePrezzarioTarget)}|${prezzarioOf(r, sub)}`;

export const elementKey = (r: ResultadoItem) =>
  r.status === 'NVP' ? nvpKey(r.tariffaOriginal, r.descrizioneElemento) : `F|${r.tariffaOriginal || ''}|${r.descrizioneElemento}`;

// ── Risorse (manodopera / noleggi dal prezzario) dentro le analisi NVP ─────────
const risorsaKey = (tipo: RisorsaTipo, codice: string, prezzario?: string) => `R|${tipo}|${codice}|${prezzario ?? ''}`;
const isRisorsaKey = (key: string) => key.startsWith('R|');

// Analisi NVP di un risultato (di elemento o di sottovoce) con la quantità a cui si applica
function nvpSources(r: ResultadoItem): { details: NvpDetails; qty: number }[] {
  const out: { details: NvpDetails; qty: number }[] = [];
  if (r.subItems.length === 0 && r.nvpDetails) out.push({ details: r.nvpDetails, qty: r.quantitaElemento });
  for (const s of r.subItems) {
    if (s.nvpDetails) out.push({ details: s.nvpDetails, qty: r.quantitaElemento * s.quantitaComposizione });
  }
  return out;
}

function risorseOf(d: NvpDetails): [RisorsaTipo, NvpRow[]][] {
  return [
    ['Manodopera', d.manoDOpera ?? []],
    ['Noleggio', Array.isArray(d.noleggi) ? d.noleggi : []],
  ];
}

export function groupVoci(results: ResultadoItem[]): VoceRow[] {
  const map = new Map<string, VoceRow>();
  const touch = (key: string, init: () => VoceRow, id: string, qty: number, amount: number, text = '') => {
    const row = map.get(key) ?? init();
    row.quantita += qty;
    row.importo += amount;
    const t = normText(text);
    if (t && !row.descrizioni.includes(t)) row.descrizioni.push(t);
    if (!row.elementIds.includes(id)) { row.elementIds.push(id); row.nElementi++; }
    map.set(key, row);
  };

  for (const r of results) {
    if (r.subItems.length > 0) {
      for (const sub of r.subItems) {
        const qty = r.quantitaElemento * sub.quantitaComposizione;
        touch(
          subKey(r, sub),
          () => ({
            key: subKey(r, sub),
            kind: isNvpSub(sub) ? 'nvp' : 'voce',
            codice: isNvpSub(sub) ? nvpCodeOfSub(sub) : sub.codicePrezzarioTarget,
            descrizione: isNvpSub(sub) ? nvpText(sub.nvpDetails, sub.descrizionePrezzarioTarget || sub.descrizioneDei) : (sub.descrizionePrezzarioTarget || sub.descrizioneDei),
            um: sub.unidade || r.unidade,
            prezzario: prezzarioOf(r, sub),
            nElementi: 0, quantita: 0, valoreUnitario: sub.valoreUnitario, importo: 0, elementIds: [], descrizioni: [],
          }),
          r.idElemento, qty, qty * sub.valoreUnitario,
          isNvpSub(sub) ? nvpText(sub.nvpDetails, r.descrizioneElemento) : (sub.descrizionePrezzarioTarget || sub.descrizioneDei),
        );
      }
    } else {
      const isNvp = r.status === 'NVP';
      touch(
        elementKey(r),
        () => ({
          key: elementKey(r),
          kind: isNvp ? 'nvp' : 'nf',
          codice: r.tariffaOriginal || '',
          descrizione: isNvp ? nvpText(r.nvpDetails, r.descrizioneElemento) : r.descrizioneElemento,
          um: r.unidade,
          prezzario: isNvp ? 'NVP' : r.originePrezzo,
          nElementi: 0, quantita: 0, valoreUnitario: r.valoreUnitario, importo: 0, elementIds: [], descrizioni: [],
        }),
        r.idElemento, r.quantitaElemento, r.total, isNvp ? nvpText(r.nvpDetails, r.descrizioneElemento) : r.descrizioneElemento,
      );
    }
  }
  // Voci di manodopera/noleggio scelte dal prezzario nelle analisi NVP. Il loro importo è già
  // compreso nel prezzo delle NVP: sono informative e non vanno sommate al totale del computo.
  for (const r of results) {
    for (const src of nvpSources(r)) {
      for (const [tipo, rows] of risorseOf(src.details)) {
        for (const row of rows) {
          if (!row.codice) continue; // righe inserite a mano: nessuna voce di prezzario
          const key = risorsaKey(tipo, row.codice, row.prezzario);
          const qty = row.quantita * src.qty;
          touch(
            key,
            () => ({
              key, kind: 'risorsa', tipoRisorsa: tipo, codice: row.codice!, descrizione: row.descrizione, um: row.um,
              prezzario: row.prezzario ?? '', nElementi: 0, quantita: 0, valoreUnitario: row.prezzoUnitario, importo: 0, elementIds: [], descrizioni: [],
            }),
            r.idElemento, qty, qty * row.prezzoUnitario,
          );
        }
      }
    }
  }
  const rows = [...map.values()];
  // Tariffa univoca: la stessa tariffa con testi descrittivi diversi è un conflitto da segnalare
  const byCode = new Map<string, VoceRow[]>();
  for (const row of rows) {
    if (row.kind !== 'voce' && row.kind !== 'nvp') continue;
    const k = normTariffa(row.codice);
    if (!k) continue;
    byCode.set(k, [...(byCode.get(k) ?? []), row]);
  }
  for (const group of byCode.values()) {
    const texts = new Set(group.flatMap(r => r.descrizioni));
    if (texts.size > 1) group.forEach(r => { r.conflitto = true; });
  }
  return rows;
}

// ── Sostituzione / eliminazione di una voce in tutto il progetto ──────────────
export interface VoceChoice {
  codice: string;
  descrizione: string;
  um: string;
  valore: number;
  categoria?: string;
  prezzarioId?: number;
  prezzarioNome: string;
}

export type Replacement =
  | { kind: 'voce'; voce: VoceChoice }
  | { kind: 'nvp'; valoreUnitario: number; fonte: string; nvpDetails: NvpDetails };

export interface Changes {
  upsert: ResultadoItem[];
  remove: string[];
}

const subFromVoce = (base: Partial<SubItem>, v: VoceChoice): SubItem => ({
  codiceDeiOriginal: base.codiceDeiOriginal ?? '',
  descrizioneDei: base.descrizioneDei ?? '',
  codicePrezzarioTarget: v.codice,
  descrizionePrezzarioTarget: v.descrizione,
  confiancaMatch: 1,
  quantitaComposizione: base.quantitaComposizione ?? 1,
  valoreUnitario: v.valore,
  status: 'OK',
  unidade: v.um,
  prezzarioId: v.prezzarioId,
  prezzarioNome: v.prezzarioNome,
});

// Converte un elemento senza sottovoci (NVP / non trovato / manuale) secondo la sostituzione
function convertElement(r: ResultadoItem, rep: Replacement): ResultadoItem {
  if (rep.kind === 'voce') {
    const v = rep.voce;
    return recomputeResult({
      ...r,
      categoria: v.categoria || (r.categoria === 'NVP' ? 'Generale' : r.categoria) || 'Generale',
      tipoPrezzo: 'PREZZARIO',
      unidade: v.um || r.unidade,
      originePrezzo: v.prezzarioNome,
      status: 'OK',
      nvpDetails: undefined,
      subItems: [subFromVoce({ codiceDeiOriginal: r.tariffaOriginal || '', descrizioneDei: r.descrizioneElemento }, v)],
    });
  }
  return recomputeResult({
    ...r,
    categoria: 'NVP',
    tipoPrezzo: 'NVP',
    originePrezzo: rep.fonte || 'Analisi Prezzo NVP',
    status: 'NVP',
    subItems: [],
    nvpDetails: rep.nvpDetails,
    valoreUnitario: rep.valoreUnitario,
  });
}

function deriveStatus(subs: SubItem[]): ResultadoItem['status'] {
  if (subs.some(s => s.status === 'NAO_ENCONTRADO')) return 'NAO_ENCONTRADO';
  if (subs.some(s => s.status === 'ALERT')) return 'ALERT';
  return 'OK';
}

function replaceInResult(r: ResultadoItem, key: string, rep: Replacement): ResultadoItem | null {
  if (r.subItems.length === 0) {
    return elementKey(r) === key ? convertElement(r, rep) : null;
  }

  const matching = r.subItems.filter(s => subKey(r, s) === key);
  if (matching.length === 0) return null;

  // NVP su un elemento con una sola voce: l'intero elemento diventa NVP
  // (la quantità incorpora il fattore di composizione, così il totale non cambia di scala).
  if (rep.kind === 'nvp' && r.subItems.length === 1) {
    return convertElement({ ...r, quantitaElemento: r.quantitaElemento * r.subItems[0].quantitaComposizione, subItems: [] }, rep);
  }

  const subs = r.subItems.map(s => {
    if (subKey(r, s) !== key) return s;
    if (rep.kind === 'voce') return subFromVoce(s, rep.voce);
    return {
      ...s,
      codicePrezzarioTarget: 'NVP',
      descrizionePrezzarioTarget: s.descrizionePrezzarioTarget || s.descrizioneDei,
      confiancaMatch: 1,
      valoreUnitario: computeNvpTotal(rep.nvpDetails),
      status: 'NVP' as const,
      prezzarioNome: rep.fonte || 'Analisi Prezzo NVP',
      nvpDetails: rep.nvpDetails,
    };
  });
  const onlyOne = r.subItems.length === 1 && rep.kind === 'voce';
  return recomputeResult({
    ...r,
    subItems: subs,
    status: deriveStatus(subs),
    originePrezzo: onlyOne ? rep.voce.prezzarioNome : r.originePrezzo,
    categoria: onlyOne && rep.voce.categoria ? rep.voce.categoria : r.categoria,
  });
}

// Applica una modifica (o rimozione, se fn ritorna null) alle righe di manodopera/noleggio con la chiave data
function risorsaChanges(results: ResultadoItem[], key: string, fn: (row: NvpRow) => NvpRow | null): Changes {
  const mapDetails = (d: NvpDetails): NvpDetails | null => {
    let changed = false;
    const apply = (tipo: RisorsaTipo, rows: NvpRow[]) => rows.flatMap(row => {
      if (row.codice && risorsaKey(tipo, row.codice, row.prezzario) === key) {
        changed = true;
        const n = fn(row);
        return n ? [n] : [];
      }
      return [row];
    });
    const manoDOpera = apply('Manodopera', d.manoDOpera ?? []);
    const noleggi = Array.isArray(d.noleggi) ? apply('Noleggio', d.noleggi) : d.noleggi;
    return changed ? { ...d, manoDOpera, noleggi } : null;
  };

  const upsert: ResultadoItem[] = [];
  for (const r of results) {
    let next = r;
    let changed = false;
    if (r.subItems.length === 0 && r.nvpDetails) {
      const d = mapDetails(r.nvpDetails);
      if (d) { next = { ...next, nvpDetails: d }; changed = true; }
    }
    if (r.subItems.some(s => s.nvpDetails)) {
      const subs = r.subItems.map(s => {
        if (!s.nvpDetails) return s;
        const d = mapDetails(s.nvpDetails);
        if (!d) return s;
        changed = true;
        return { ...s, nvpDetails: d, valoreUnitario: computeNvpTotal(d) };
      });
      next = { ...next, subItems: subs };
    }
    if (changed) upsert.push(recomputeResult(next));
  }
  return { upsert, remove: [] };
}

export function replaceVoce(results: ResultadoItem[], key: string, rep: Replacement): Changes {
  if (isRisorsaKey(key)) {
    if (rep.kind !== 'voce') return { upsert: [], remove: [] };
    const v = rep.voce;
    return risorsaChanges(results, key, row => ({
      ...row, descrizione: v.descrizione, um: v.um, prezzoUnitario: v.valore, codice: v.codice, prezzario: v.prezzarioNome,
    }));
  }
  const upsert: ResultadoItem[] = [];
  for (const r of results) {
    const next = replaceInResult(r, key, rep);
    if (next) upsert.push(next);
  }
  return { upsert, remove: [] };
}

export function deleteVoce(results: ResultadoItem[], key: string): Changes {
  if (isRisorsaKey(key)) return risorsaChanges(results, key, () => null);
  const upsert: ResultadoItem[] = [];
  const remove: string[] = [];
  for (const r of results) {
    if (r.subItems.length === 0) {
      if (elementKey(r) === key) remove.push(r.idElemento);
      continue;
    }
    const remaining = r.subItems.filter(s => subKey(r, s) !== key);
    if (remaining.length === r.subItems.length) continue;
    if (remaining.length === 0) remove.push(r.idElemento);
    else upsert.push(recomputeResult({ ...r, subItems: remaining, status: deriveStatus(remaining) }));
  }
  return { upsert, remove };
}

// ── Aggiornamento dell'analisi di una NVP (Analisi Prezzi) ────────────────────
export function updateNvpElement(r: ResultadoItem, nvpDetails: NvpDetails, fonte: string): ResultadoItem {
  return recomputeResult({
    ...r,
    nvpDetails,
    originePrezzo: fonte || 'Analisi Prezzo NVP',
    valoreUnitario: computeNvpTotal(nvpDetails),
  });
}

export function updateNvpSub(r: ResultadoItem, subIndex: number, nvpDetails: NvpDetails, fonte: string): ResultadoItem {
  const subs = r.subItems.map((s, i) => i === subIndex
    ? { ...s, nvpDetails, prezzarioNome: fonte || 'Analisi Prezzo NVP', valoreUnitario: computeNvpTotal(nvpDetails) }
    : s);
  return recomputeResult({ ...r, subItems: subs });
}

// ── Nuovo elemento manuale (Elenco Prezzi → Aggiungi) ─────────────────────────
export interface ManualItemInput {
  descrizione: string;
  um: string;
  quantita: number;
  edificio?: string;
  livello?: string;
  zona?: string;
  /** Percorso WBS completo (ha la precedenza su edificio/livello/zona) */
  wbs?: string[];
  categoria?: string;
  modello?: string;
  /** Codice del gruppo (gli elementi con lo stesso codice condividono le voci) */
  tariffa?: string;
  replacement: Replacement;
}

let manualCounter = 0;

function manualBase(input: Omit<ManualItemInput, 'replacement'>): ResultadoItem {
  manualCounter++;
  return {
    idElemento: `MAN_${Date.now()}_${manualCounter}`,
    edificio: input.wbs ? (input.wbs[0] ?? '') : (input.edificio || 'Generale'),
    livello: input.wbs ? (input.wbs[1] ?? '') : (input.livello || 'Generale'),
    zona: input.wbs ? (input.wbs[2] ?? '') : (input.zona || 'Generale'),
    ...(input.wbs ? { wbs4: input.wbs[3] ?? '', wbs: input.wbs } : {}),
    ...(input.modello ? { modello: input.modello } : {}),
    categoria: input.categoria || 'Generale',
    descrizioneElemento: input.descrizione,
    tipoPrezzo: '',
    quantitaElemento: input.quantita,
    unidade: input.um,
    valoreUnitario: 0,
    total: 0,
    originePrezzo: 'Inserimento manuale',
    status: 'NAO_ENCONTRADO',
    subItems: [],
    tariffaOriginal: input.tariffa?.trim() ?? '',
  };
}

export function buildManualItem(input: ManualItemInput): ResultadoItem {
  return convertElement(manualBase(input), input.replacement);
}

// ── Elementi composti: un elemento con più voci agganciate (ognuna con la sua quantità per unità) ──
export const subFromChoice = (v: VoceChoice, quantita = 1): SubItem => subFromVoce({ quantitaComposizione: quantita }, v);

export function subFromNvp(nvp: { fonte: string; details: NvpDetails }, fallback: string, quantita = 1): SubItem {
  return {
    codiceDeiOriginal: '',
    descrizioneDei: fallback,
    codicePrezzarioTarget: 'NVP',
    descrizionePrezzarioTarget: nvpText(nvp.details, fallback),
    confiancaMatch: 1,
    quantitaComposizione: quantita,
    valoreUnitario: computeNvpTotal(nvp.details),
    status: 'NVP',
    unidade: 'cad',
    prezzarioNome: nvp.fonte || 'Analisi Prezzo NVP',
    nvpDetails: nvp.details,
  };
}

/** Le voci di un elemento: le sottovoci, oppure (NVP dell'intero elemento) una sola voce NVP */
export function compositionOf(r: ResultadoItem): SubItem[] {
  if (r.subItems.length > 0) return r.subItems;
  if (r.nvpDetails) return [subFromNvp({ fonte: r.originePrezzo, details: r.nvpDetails }, r.descrizioneElemento)];
  return [];
}

export interface CompositionInput { descrizione: string; um: string; quantita: number; subs: SubItem[] }

/** Applica a un elemento nome, quantità, unità e voci. Una sola NVP con quantità 1 resta una NVP dell'intero elemento. */
export function compositionItem(r: ResultadoItem, p: CompositionInput): ResultadoItem {
  const base: ResultadoItem = { ...r, descrizioneElemento: p.descrizione, quantitaElemento: p.quantita, unidade: p.um };
  const only = p.subs.length === 1 ? p.subs[0] : null;
  if (only && only.quantitaComposizione === 1 && only.nvpDetails) {
    const out = convertElement({ ...base, subItems: [] }, { kind: 'nvp', valoreUnitario: computeNvpTotal(only.nvpDetails), fonte: only.prezzarioNome || '', nvpDetails: only.nvpDetails });
    return { ...out, categoria: r.categoria && r.categoria !== 'Generale' ? r.categoria : 'NVP' };
  }
  const origins = [...new Set(p.subs.map(s => s.prezzarioNome).filter(Boolean))];
  return recomputeResult({
    ...base,
    subItems: p.subs,
    nvpDetails: undefined,
    valoreUnitario: 0,
    tipoPrezzo: 'PREZZARIO',
    status: p.subs.length ? deriveStatus(p.subs) : 'NAO_ENCONTRADO',
    originePrezzo: origins.length === 1 ? origins[0]! : origins.length > 1 ? 'Più prezzari' : r.originePrezzo,
  });
}

/** Nuovo elemento (anche composto) con le voci indicate */
export function buildCompositeItem(input: Omit<ManualItemInput, 'replacement'> & { subs: SubItem[] }): ResultadoItem {
  return compositionItem(manualBase(input), { descrizione: input.descrizione, um: input.um, quantita: input.quantita, subs: input.subs });
}

// ── Gruppi: gli elementi con lo stesso codice (tariffa) e la stessa descrizione sono lo stesso gruppo ──
// (il codice da solo non basta: spesso è quello della voce principale e lo condividono gruppi diversi)
/** Gli elementi dello stesso gruppo di r; senza codice, solo r */
export function groupMembers(results: ResultadoItem[], r: ResultadoItem): ResultadoItem[] {
  const code = normTariffa(r.tariffaOriginal);
  const name = normText(r.descrizioneElemento);
  return code
    ? results.filter(x => normTariffa(x.tariffaOriginal) === code && normText(x.descrizioneElemento) === name)
    : results.filter(x => x.idElemento === r.idElemento);
}

/** Dà le stesse voci a tutti gli elementi del gruppo; quantità, nome e posizione di ognuno restano i suoi */
export function updateGroup(members: ResultadoItem[], subs: SubItem[], newCode?: string): Changes {
  return {
    upsert: members.map(m => compositionItem(newCode !== undefined ? { ...m, tariffaOriginal: newCode } : m, {
      descrizione: m.descrizioneElemento, um: m.unidade, quantita: m.quantitaElemento, subs,
    })),
    remove: [],
  };
}

/** "Salva come": solo questo elemento passa a un gruppo diverso (nuovo codice), gli altri non cambiano */
export function saveGroupAs(r: ResultadoItem, subs: SubItem[], code: string, descrizione?: string): Changes {
  return {
    upsert: [compositionItem({ ...r, tariffaOriginal: code }, {
      descrizione: descrizione?.trim() || r.descrizioneElemento, um: r.unidade, quantita: r.quantitaElemento, subs,
    })],
    remove: [],
  };
}

/** Toglie una voce da un solo elemento (a differenza di deleteVoce, che la toglie da tutto il computo) */
export function removeVoceFromElement(r: ResultadoItem, key: string): Changes {
  const remaining = r.subItems.filter(s => subKey(r, s) !== key);
  if (remaining.length === r.subItems.length) return { upsert: [], remove: [] };
  if (remaining.length === 0) return { upsert: [], remove: [r.idElemento] };
  return { upsert: [recomputeResult({ ...r, subItems: remaining, status: deriveStatus(remaining) })], remove: [] };
}
