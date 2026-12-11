// Lettura della scheda CME esportata da Revit:
//   RDP_WBS1..4 | CME_CATEGORIE | Nome Tipo | CME_01..05 (codici) + CME_QT01..05 (quantità di ciascun codice) | Quantita | Unita misura
// Formato precedente, ancora letto: CME_ELE01..10 (coppie codice/fattore nelle colonne consecutive)
import { parseItNumber } from '../lib/parseNumber';
import type { Componente, Elemento } from '../types';

const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Una voce è una NVP se il codice contiene "NVP" o "NP" come sigla (es. NVP.ELE.01, NVP_QE_MUR, NP_01, QE.NP.02)
export function isNvpCode(codice: string): boolean {
  const up = codice.trim().toUpperCase();
  if (!up) return false;
  if (up.includes('NVP')) return true;
  return up.split(/[^A-Z0-9]+/).some(tok => tok === 'NP' || /^NP\d+$/.test(tok));
}

function isBlankCell(v: unknown): boolean {
  const s = String(v ?? '').trim();
  return s === '' || s.toLowerCase() === 'nan' || s === '-';
}

// Numeri della scheda: "39.39" (punto decimale del file Revit) oppure "1.250,00" (formato italiano)
export function toNumber(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : fallback;
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  const n = parseItNumber(s);
  return Number.isFinite(n) ? n : fallback;
}

export interface CmeColumns {
  wbs: number[];        // indici di RDP_WBS1..4 (-1 se assente)
  categoria: number;
  nome: number;
  /** Coppie (colonna del codice, colonna della quantità; -1 se assente), in ordine */
  pairs: { codice: number; fattore: number }[];
  quantita: number;
  um: number;
}

// Riconosce il formato dalle intestazioni; null se non è una scheda CME
export function detectCmeColumns(headers: unknown[]): CmeColumns | null {
  const h = headers.map(norm);
  const wbs = [1, 2, 3, 4].map(n => h.findIndex(x => x === `rdpwbs${n}` || x === `wbs${n}`));
  const numbered = (re: RegExp) => new Map(h.flatMap((x, i) => { const m = re.exec(x); return m ? [[Number(m[1]), i] as [number, number]] : []; }));
  // nuovo formato: CME_01.. (codici) e CME_QT01.. (quantità); precedente: CME_ELE01.. a coppie consecutive
  const codes = numbered(/^cme(\d+)$/);
  const qts = numbered(/^cmeqt(\d+)$/);
  let pairs: { codice: number; fattore: number }[] = [...codes.keys()].sort((a, b) => a - b)
    .map(n => ({ codice: codes.get(n)!, fattore: qts.get(n) ?? -1 }));
  if (pairs.length === 0) {
    const eleIdx = [...numbered(/^cmeele(\d+)$/).entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]);
    if (eleIdx.length < 2) return null;
    pairs = [];
    for (let k = 0; k < eleIdx.length; k += 2) pairs.push({ codice: eleIdx[k], fattore: eleIdx[k + 1] ?? -1 });
  }
  if (wbs.every(i => i === -1)) return null;
  const find = (...names: string[]) => h.findIndex(x => names.includes(x));
  return {
    wbs,
    categoria: find('cmecategorie', 'cmecategoria'),
    nome: find('nometipo', 'nome'),
    pairs,
    quantita: find('quantita'),
    um: find('unitamisura', 'um'),
  };
}

export interface CmeParseOutput {
  elementos: Elemento[];
  warnings: string[];
}

// rows[0] = intestazioni. `nextId` genera l'id univoco di ogni elemento.
export function parseCmeRows(
  rows: unknown[][],
  cols: CmeColumns,
  bimStatus: 'BIM ON' | 'BIM OFF',
  nextId: (wbs1: string, wbs2: string, wbs3: string) => string,
  sheetName = '',
): CmeParseOutput {
  const warnings: string[] = [];
  const elementos: Elemento[] = [];
  const cell = (r: unknown[], i: number) => (i >= 0 ? r[i] : '');
  const text = (r: unknown[], i: number) => String(cell(r, i) ?? '').trim();
  const where = sheetName ? ` [${sheetName}]` : '';

  for (let ri = 1; ri < rows.length; ri++) {
    const r = rows[ri] ?? [];
    if (r.every(isBlankCell)) continue;

    const nome = text(r, cols.nome);
    const componenti: Componente[] = [];
    for (const p of cols.pairs) {
      const codice = text(r, p.codice);
      if (isBlankCell(codice)) continue;
      const fRaw = cell(r, p.fattore);
      componenti.push({ codice, fattore: isBlankCell(fRaw) ? 1 : toNumber(fRaw, 1), isNvp: isNvpCode(codice) });
    }
    if (componenti.length === 0) {
      warnings.push(`Riga ${ri + 1}${where}: "${nome || 'senza nome'}" senza codici in CME_01.., ignorata.`);
      continue;
    }

    const wbs = cols.wbs.map(i => text(r, i));
    const quantita = toNumber(cell(r, cols.quantita), 0);
    if (!(quantita > 0)) warnings.push(`Riga ${ri + 1}${where}: "${nome}" con quantità non valida (${text(r, cols.quantita) || 'vuota'}).`);

    elementos.push({
      idUnico: nextId(wbs[0], wbs[1], wbs[2]),
      edificio: wbs[0],
      livello: wbs[1],
      zona: wbs[2],
      wbs4: wbs[3],
      wbs: wbs.filter(Boolean),
      descricao: nome || componenti[0].codice,
      tariffa: componenti[0].codice,
      fatorWBS: componenti[0].fattore,
      quantita,
      countRevit: quantita,
      unidade: text(r, cols.um) || undefined,
      categoriaCme: text(r, cols.categoria) || undefined,
      componenti,
      bimStatus,
    });
  }
  return { elementos, warnings };
}
