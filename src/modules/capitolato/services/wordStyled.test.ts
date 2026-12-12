import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import PizZip from 'pizzip';
import { DOMParser } from '@xmldom/xmldom';
import { buildStyledDocx, ordinaPerCategoria } from './wordStyled';

const el = (id: string, titolo: string, extra: object = {}) => ({ id, titolo, ...extra });

describe('buildStyledDocx', () => {
  it('genera un docx valido con gli stili del template', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: true, arrayBuffer: async () => { const b = readFileSync('public/capitolato-base.docx'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } }));
    const mats = [
      el('1', 'Passerella & canale', { descrizione: 'Canale metallico.\nSeconda riga', riferimenti_normativi: '1) CEI 23-31\nCNR 22-1972\nEN 50173-1 / EN 50174-2', caratteristiche_tecniche: 'MATERIALI:\n- acciaio zincato\n- spessore 15/10', marca: 'Sati' }),
      el('2', 'Cavo FG16', { caratteristiche_tecniche: '[{"nome":"Tensione","valore":"0,6/1 kV"}]' }),
    ] as any;
    const items = [{ id: '1', type: 'element', title: 'x', elementId: '1' }, { id: '2', type: 'element', title: 'y', elementId: '2' }] as any;
    const blob = await buildStyledDocx(items, mats);
    const zip = new PizZip(await blob.arrayBuffer());
    const xml = zip.file('word/document.xml')!.asText();
    const errors: string[] = [];
    new DOMParser({ onError: (_l: string, m: string) => errors.push(m) }).parseFromString(xml, 'application/xml');
    expect(errors).toEqual([]);
    expect(xml).toContain('w:val="Titolo2"');
    expect(xml.match(/<w:pageBreakBefore\/>/g)?.length).toBe(1); // tra il 1° e il 2° elemento
    expect(xml).toContain('<w:b/><w:i/>'); // sottotitoli in grassetto corsivo
    expect(xml).toContain('Passerella &amp; canale');
    expect(xml).toContain('w:numId w:val="3"'); // elenco puntato
    expect(xml).toContain('Sati o SIMILE');
    // le norme sono voci di elenco, non sottotitoli in grassetto corsivo
    const dopoEtichetta = xml.slice(xml.indexOf('Riferimenti normativi'));
    const norme = dopoEtichetta.slice(dopoEtichetta.indexOf('</w:p>'), dopoEtichetta.lastIndexOf('<w:p>', dopoEtichetta.indexOf('Caratteristiche tecniche')));
    expect((norme.match(/w:numId w:val="3"/g) ?? []).length).toBe(3);
    expect(norme).not.toContain('<w:b/>');
    expect(xml).toContain('Tensione: 0,6/1 kV');
    expect(zip.file('word/styles.xml')).toBeTruthy();
    expect(zip.file('word/numbering.xml')).toBeTruthy();
  });
});

describe('ordinaPerCategoria', () => {
  const cats = [{ id: 'fm' }, { id: 'luce' }, { id: 'fire' }];
  const mats = [
    el('a', 'Torretta', { category_id: 'fm' }), el('b', 'Gruppo prese', { category_id: 'fm' }),
    el('c', 'Illuminazione', { category_id: 'luce' }), el('d', 'Rilevatore', { category_id: 'fire' }),
    el('e', 'Zeta senza categoria'), el('f', 'Apparecchio emergenza', { category_id: 'luce' }),
  ] as any;
  const mk = (id: string) => ({ id, type: 'element', title: id, elementId: id }) as any;
  it('categorie nell\'ordine della libreria, alfabetico dentro ciascuna, senza categoria in fondo', () => {
    const r = ordinaPerCategoria(['a', 'e', 'd', 'c', 'f', 'b'].map(mk), mats, cats);
    expect(r.map((x) => x.id)).toEqual(['b', 'a', 'f', 'c', 'd', 'e']);
  });
});
