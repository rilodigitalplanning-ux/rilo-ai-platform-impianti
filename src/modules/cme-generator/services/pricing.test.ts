import { describe, it, expect } from 'vitest';
import type { ResultadoItem, SubItem } from '../types';
import {
  computeNvp, noleggiRows, recomputeResult, groupVoci, replaceVoce, deleteVoce, buildManualItem,
  updateNvpElement, buildCompositeItem, compositionItem, compositionOf, removeVoceFromElement, groupMembers, updateGroup, saveGroupAs, subFromChoice, subFromNvp, subKey, elementKey, nvpText, type NvpDetails, type VoceChoice,
} from './pricing';

const sub = (codice: string, valore: number, qc = 1, extra: Partial<SubItem> = {}): SubItem => ({
  codiceDeiOriginal: 'X', descrizioneDei: 'dei', codicePrezzarioTarget: codice,
  descrizionePrezzarioTarget: `desc ${codice}`, confiancaMatch: 0.9, quantitaComposizione: qc,
  valoreUnitario: valore, status: 'OK', unidade: 'm', ...extra,
});

const res = (id: string, subs: SubItem[], qty: number, extra: Partial<ResultadoItem> = {}): ResultadoItem => ({
  idElemento: id, edificio: 'E1', livello: 'L1', zona: 'Z1', categoria: 'Cavi', descrizioneElemento: `el ${id}`,
  tipoPrezzo: 'PREZZARIO', quantitaElemento: qty, unidade: 'm', valoreUnitario: 0, total: 0,
  originePrezzo: 'DEI 2025', status: 'OK', subItems: subs, ...extra,
});

const nvp: NvpDetails = {
  materiali: [{ id: '1', descrizione: 'm', um: 'cad', quantita: 2, prezzoUnitario: 50 }],
  scontoPercentuale: 10,
  manoDOpera: [{ id: '1', descrizione: 'op', um: 'ora', quantita: 2, prezzoUnitario: 28 }],
  noleggi: 10, trasportiPercentuale: 3, speseGeneraliPercentuale: 15, utiliPercentuale: 10, fonte: 'Preventivo',
};

const voceB: VoceChoice = { codice: 'B.1', descrizione: 'Voce B', um: 'cad', valore: 20, prezzarioNome: 'Regione 2024', prezzarioId: 7 };

describe('computeNvp', () => {
  it('replica la formula del modale (A scontato + B + C + D, poi SG e utili)', () => {
    const r = computeNvp(nvp);
    const A = 100, scont = 90, B = 56, C = 10, D = 2.7;
    const E = scont + B + C + D; // 158.7
    const F = E * 0.15;
    const G = (E + F) * 0.10;
    expect(r.totaleA).toBeCloseTo(A);
    expect(r.totaleE).toBeCloseTo(E);
    expect(r.totaleFinale).toBeCloseTo(E + F + G);
  });
});

describe('noleggi dal prezzario', () => {
  it('somma le righe di noleggio (quantità × prezzo del prezzario)', () => {
    const r = computeNvp({
      ...nvp,
      noleggi: [
        { id: 'a', descrizione: 'Autocarro', um: 'ora', quantita: 2, prezzoUnitario: 45, codice: 'N.01', prezzario: 'DEI' },
        { id: 'b', descrizione: 'Piattaforma', um: 'giorno', quantita: 1, prezzoUnitario: 120 },
      ],
    });
    expect(r.totaleC).toBe(210);
  });
  it('NVP salvate con noleggi numerico restano valide e diventano una riga', () => {
    expect(computeNvp(nvp).totaleC).toBe(10);
    const rows = noleggiRows(nvp);
    expect(rows).toHaveLength(1);
    expect(rows[0].prezzoUnitario).toBe(10);
    expect(noleggiRows({ ...nvp, noleggi: 0 })).toEqual([]);
  });
});

describe('recomputeResult', () => {
  it('ricalcola da sottovoci e fattori di composizione', () => {
    const r = recomputeResult(res('a', [sub('A', 10, 2), sub('B', 5, 1)], 3));
    expect(r.valoreUnitario).toBe(25);
    expect(r.total).toBe(75);
  });
  it('NVP senza sottovoci: usa nvpDetails', () => {
    const r = recomputeResult(res('n', [], 4, { status: 'NVP', nvpDetails: nvp }));
    expect(r.valoreUnitario).toBeCloseTo(computeNvp(nvp).totaleFinale);
    expect(r.total).toBeCloseTo(r.valoreUnitario * 4, 1);
  });
});

describe('groupVoci', () => {
  it('un elemento composito contribuisce a due voci con importo per voce', () => {
    const rows = groupVoci([
      res('a', [sub('A', 10), sub('B', 5)], 2),
      res('b', [sub('A', 10)], 3),
    ]);
    const a = rows.find(r => r.codice === 'A')!;
    expect(a.nElementi).toBe(2);
    expect(a.quantita).toBe(5);
    expect(a.importo).toBe(50);
    expect(rows.find(r => r.codice === 'B')!.importo).toBe(10);
  });
  it('NVP con stessa tariffa e descrizione si raggruppano in una riga', () => {
    const rows = groupVoci([
      res('n1', [], 1, { status: 'NVP', valoreUnitario: 100, total: 100, tariffaOriginal: 'T' }),
      res('n2', [], 2, { status: 'NVP', valoreUnitario: 100, total: 200, tariffaOriginal: 'T', descrizioneElemento: 'el n1' }),
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0].kind).toBe('nvp');
    expect(rows[0].nElementi).toBe(2);
    expect(rows[0].importo).toBe(300);
  });
});

describe('replaceVoce', () => {
  it('sostituisce una voce in tutti gli elementi e ricalcola i totali', () => {
    const a = res('a', [sub('A', 10), sub('C', 4)], 2);
    const b = res('b', [sub('A', 10)], 3);
    const c = res('c', [sub('Z', 1)], 1);
    const key = subKey(a, a.subItems[0]);
    const { upsert, remove } = replaceVoce([a, b, c], key, { kind: 'voce', voce: voceB });
    expect(remove).toHaveLength(0);
    expect(upsert.map(r => r.idElemento).sort()).toEqual(['a', 'b']);
    const ua = upsert.find(r => r.idElemento === 'a')!;
    expect(ua.valoreUnitario).toBe(24); // 20 + 4
    expect(ua.total).toBe(48);
    expect(ua.subItems[0].prezzarioNome).toBe('Regione 2024');
    expect(upsert.find(r => r.idElemento === 'b')!.originePrezzo).toBe('Regione 2024');
  });

  it('NVP su elemento con una sola voce: l\'elemento diventa NVP e il totale è coerente', () => {
    const b = res('b', [sub('A', 10, 2)], 3); // qty effettiva 6
    const key = subKey(b, b.subItems[0]);
    const { upsert } = replaceVoce([b], key, { kind: 'nvp', valoreUnitario: 0, fonte: 'Prev.', nvpDetails: nvp });
    const n = upsert[0];
    expect(n.status).toBe('NVP');
    expect(n.subItems).toHaveLength(0);
    expect(n.quantitaElemento).toBe(6);
    expect(n.total).toBeCloseTo(computeNvp(nvp).totaleFinale * 6, 1);
  });

  it('NVP su una sottovoce di un elemento composito: resta sottovoce NVP', () => {
    const a = res('a', [sub('A', 10), sub('C', 4)], 1);
    const { upsert } = replaceVoce([a], subKey(a, a.subItems[0]), { kind: 'nvp', valoreUnitario: 0, fonte: 'P', nvpDetails: nvp });
    expect(upsert[0].subItems[0].nvpDetails).toBeTruthy();
    expect(upsert[0].subItems[1].codicePrezzarioTarget).toBe('C');
    expect(upsert[0].valoreUnitario).toBeCloseTo(computeNvp(nvp).totaleFinale + 4, 4);
  });

  it('una NVP sostituita con una voce di prezzario torna a elemento standard', () => {
    const n = recomputeResult(res('n', [], 2, { status: 'NVP', nvpDetails: nvp, tariffaOriginal: 'T', categoria: 'NVP' }));
    const { upsert } = replaceVoce([n], elementKey(n), { kind: 'voce', voce: voceB });
    expect(upsert[0].status).toBe('OK');
    expect(upsert[0].nvpDetails).toBeUndefined();
    expect(upsert[0].total).toBe(40);
    expect(upsert[0].categoria).toBe('Generale');
  });
});

describe('deleteVoce', () => {
  it('toglie la sottovoce e ricalcola; elimina l\'elemento se resta senza voci', () => {
    const a = res('a', [sub('A', 10), sub('C', 4)], 2);
    const b = res('b', [sub('A', 10)], 3);
    const { upsert, remove } = deleteVoce([a, b], subKey(a, a.subItems[0]));
    expect(remove).toEqual(['b']);
    expect(upsert).toHaveLength(1);
    expect(upsert[0].total).toBe(8);
  });
});

describe('buildManualItem / updateNvpElement', () => {
  it('crea un elemento manuale con voce di prezzario', () => {
    const m = buildManualItem({ descrizione: 'Nuovo', um: 'cad', quantita: 5, edificio: '', livello: '', zona: '', replacement: { kind: 'voce', voce: voceB } });
    expect(m.idElemento.startsWith('MAN_')).toBe(true);
    expect(m.total).toBe(100);
    expect(m.edificio).toBe('Generale');
  });
  it('aggiorna l\'analisi di una NVP e il totale', () => {
    const n = recomputeResult(res('n', [], 2, { status: 'NVP', nvpDetails: nvp }));
    const u = updateNvpElement(n, { ...nvp, noleggi: 110 }, 'Nuova fonte');
    expect(u.valoreUnitario).toBeGreaterThan(n.valoreUnitario);
    expect(u.originePrezzo).toBe('Nuova fonte');
  });
});

describe('risorse (manodopera/noleggi dal prezzario) in Elenco Prezzi', () => {
  const mo = { id: 'm', descrizione: 'Operaio specializzato', um: 'ora', quantita: 2, prezzoUnitario: 30, codice: 'MO.1', prezzario: 'DEI' };
  const withRes: NvpDetails = { ...nvp, manoDOpera: [mo, { id: 'x', descrizione: 'manuale', um: 'ora', quantita: 1, prezzoUnitario: 20 }], noleggi: [] };
  const mk = (id: string, qty: number) => recomputeResult(res(id, [], qty, { status: 'NVP', nvpDetails: withRes }));

  it('aggrega per codice+prezzario e ignora le righe manuali', () => {
    const rows = groupVoci([mk('a', 3), mk('b', 2)]).filter(r => r.kind === 'risorsa');
    expect(rows).toHaveLength(1);
    expect(rows[0].tipoRisorsa).toBe('Manodopera');
    expect(rows[0].quantita).toBe(10); // 2 × (3+2)
    expect(rows[0].importo).toBe(300);
    expect(rows[0].nElementi).toBe(2);
  });

  it('sostituzione aggiorna la riga e ricalcola il totale della NVP', () => {
    const a = mk('a', 1);
    const key = groupVoci([a]).find(r => r.kind === 'risorsa')!.key;
    const { upsert } = replaceVoce([a], key, { kind: 'voce', voce: { ...voceB, codice: 'MO.2', valore: 50 } });
    expect(upsert[0].nvpDetails!.manoDOpera[0].codice).toBe('MO.2');
    expect(upsert[0].valoreUnitario).toBeGreaterThan(a.valoreUnitario);
  });

  it('eliminazione rimuove la riga dall\'analisi', () => {
    const a = mk('a', 1);
    const key = groupVoci([a]).find(r => r.kind === 'risorsa')!.key;
    const { upsert } = deleteVoce([a], key);
    expect(upsert[0].nvpDetails!.manoDOpera).toHaveLength(1);
    expect(upsert[0].valoreUnitario).toBeLessThan(a.valoreUnitario);
  });
});

describe('descrizione della voce NVP', () => {
  it('nvpText usa il testo scritto dall utente, altrimenti il ripiego', () => {
    expect(nvpText({ ...nvp, descrizione: '  Fornitura e posa a corpo  ' }, 'QE-FC-14')).toBe('Fornitura e posa a corpo');
    expect(nvpText(nvp, 'QE-FC-14')).toBe('QE-FC-14');
    expect(nvpText({ ...nvp, descrizione: '   ' }, 'QE-FC-14')).toBe('QE-FC-14');
    expect(nvpText(null, 'QE-FC-14')).toBe('QE-FC-14');
  });
  it('Elenco Prezzi mostra la descrizione scritta nella analisi', () => {
    const r = recomputeResult(res('N1', [], 1, { status: 'NVP', tariffaOriginal: 'NP.01', nvpDetails: { ...nvp, descrizione: 'Impianto a corpo completo' } }));
    const row = groupVoci([r]).find(v => v.kind === 'nvp')!;
    expect(row.descrizione).toBe('Impianto a corpo completo');
  });
});

describe('buildManualItem con percorso WBS', () => {
  it('colloca la voce nel percorso e nella categoria scelti', () => {
    const r = buildManualItem({
      descrizione: 'Quadro aggiuntivo', um: 'cad', quantita: 2, wbs: ['Residence', 'P1', 'Zona A'], categoria: 'Quadri', replacement: { kind: 'voce', voce: voceB },
    });
    expect(r.wbs).toEqual(['Residence', 'P1', 'Zona A']);
    expect([r.edificio, r.livello, r.zona, r.categoria]).toEqual(['Residence', 'P1', 'Zona A', 'Quadri']);
    expect(r.total).toBe(40);
  });
});

describe('elementi composti', () => {
  const lines = () => [subFromChoice(voceB, 2), subFromChoice({ ...voceB, codice: 'B.2', valore: 5 }, 4)];

  it('crea un elemento con piu voci: prezzo = somma(valore x quantita per unita)', () => {
    const r = buildCompositeItem({ descrizione: 'Rack', um: 'UN', quantita: 3, wbs: ['Ed A'], categoria: 'Cablaggio', subs: lines() });
    expect(r.subItems).toHaveLength(2);
    expect(r.valoreUnitario).toBe(60);   // 20x2 + 5x4
    expect(r.total).toBe(180);
    expect([r.edificio, r.categoria, r.status]).toEqual(['Ed A', 'Cablaggio', 'OK']);
  });

  it('una sola NVP con quantita 1 resta una NVP dell intero elemento', () => {
    const r = buildCompositeItem({ descrizione: 'Quadro', um: 'cad', quantita: 2, categoria: 'Quadri', subs: [subFromNvp({ fonte: 'Prev', details: nvp }, 'Quadro')] });
    expect(r.status).toBe('NVP');
    expect(r.subItems).toHaveLength(0);
    expect(r.categoria).toBe('Quadri');
    expect(r.total).toBeCloseTo(2 * r.valoreUnitario, 2);
  });

  it('modifica di un elemento: cambia quantita di una voce e ricalcola', () => {
    const r = buildCompositeItem({ descrizione: 'Rack', um: 'UN', quantita: 1, subs: lines() });
    const subs = compositionOf(r).map((s, i) => (i === 1 ? { ...s, quantitaComposizione: 10 } : s));
    const next = compositionItem(r, { descrizione: 'Rack 2', um: 'UN', quantita: 2, subs });
    expect(next.descrizioneElemento).toBe('Rack 2');
    expect(next.valoreUnitario).toBe(90);   // 20x2 + 5x10
    expect(next.total).toBe(180);
  });

  it('compositionOf di una NVP intera restituisce una voce NVP', () => {
    const r = buildManualItem({ descrizione: 'Q', um: 'cad', quantita: 1, replacement: { kind: 'nvp', valoreUnitario: 100, fonte: 'F', nvpDetails: nvp } });
    expect(compositionOf(r)).toHaveLength(1);
    expect(compositionOf(r)[0].nvpDetails).toBeTruthy();
  });

  it('removeVoceFromElement toglie una sola voce da un solo elemento', () => {
    const a = buildCompositeItem({ descrizione: 'A', um: 'UN', quantita: 1, subs: lines() });
    const b = buildCompositeItem({ descrizione: 'B', um: 'UN', quantita: 1, subs: lines() });
    const ch = removeVoceFromElement(a, subKey(a, a.subItems[0]));
    expect(ch.remove).toEqual([]);
    expect(ch.upsert[0].subItems).toHaveLength(1);
    expect(ch.upsert[0].valoreUnitario).toBe(20);   // resta 5x4
    expect(b.subItems).toHaveLength(2);              // l altro elemento non cambia
  });

  it('togliendo l ultima voce l elemento viene eliminato', () => {
    const a = buildCompositeItem({ descrizione: 'A', um: 'UN', quantita: 1, subs: [subFromChoice(voceB)] });
    expect(removeVoceFromElement(a, subKey(a, a.subItems[0])).remove).toEqual([a.idElemento]);
  });
});

describe('gruppi con lo stesso codice', () => {
  const mk = (id: string, qty: number, code: string, name = 'Rack', subs = [subFromChoice(voceB, 1)]) =>
    ({ ...buildCompositeItem({ descrizione: name, um: 'UN', quantita: qty, tariffa: code, subs }), idElemento: id });
  const all = () => [mk('a', 1, 'RACK-01'), mk('b', 4, 'rack-01 ', 'rack'), mk('c', 2, 'ALTRO'), mk('d', 1, ''), mk('e', 1, 'RACK-01', 'Altro rack')];

  it('i membri hanno lo stesso codice e la stessa descrizione (senza maiuscole ne spazi)', () => {
    const r = all();
    expect(groupMembers(r, r[0]).map(x => x.idElemento)).toEqual(['a', 'b']);
    expect(groupMembers(r, r[3]).map(x => x.idElemento)).toEqual(['d']);   // senza codice: solo se stesso
    expect(groupMembers(r, r[4]).map(x => x.idElemento)).toEqual(['e']);   // stesso codice ma gruppo diverso
  });

  it('aggiorna le voci di tutti i membri senza toccare quantita e nome', () => {
    const r = all();
    const subs = [subFromChoice(voceB, 2), subFromChoice({ ...voceB, codice: 'B.2', valore: 5 }, 4)];
    const ch = updateGroup(groupMembers(r, r[0]), subs);
    expect(ch.upsert.map(x => x.idElemento)).toEqual(['a', 'b']);
    expect(ch.upsert.map(x => x.valoreUnitario)).toEqual([60, 60]);
    expect(ch.upsert.map(x => x.total)).toEqual([60, 240]);   // quantita 1 e 4
    expect(ch.upsert[1].descrizioneElemento).toBe('rack');
  });

  it('salva come: solo l elemento scelto passa al nuovo codice', () => {
    const r = all();
    const ch = saveGroupAs(r[0], [subFromChoice(voceB, 3)], 'RACK-01-B', 'Rack speciale');
    expect(ch.upsert).toHaveLength(1);
    expect(ch.upsert[0].tariffaOriginal).toBe('RACK-01-B');
    expect(ch.upsert[0].descrizioneElemento).toBe('Rack speciale');
    expect(ch.upsert[0].valoreUnitario).toBe(60);
    expect(groupMembers([ch.upsert[0], r[1]], ch.upsert[0])).toHaveLength(1);   // non e piu nel gruppo di b
  });
});
