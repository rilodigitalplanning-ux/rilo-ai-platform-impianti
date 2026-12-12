import { describe, it, expect } from 'vitest';
import { vociDelComputo, elementiCollegati, type LinkElemento } from './computoMatch';

const sub = (prezzarioId: number, prezzarioNome: string, codicePrezzarioTarget: string) => ({ prezzarioId, prezzarioNome, codicePrezzarioTarget });
const link = (element_id: string, prezzario_id: number | null, prezzario_nome: string, codice: string): LinkElemento => ({ element_id, prezzario_id, prezzario_nome, codice });

describe('computoMatch', () => {
  it('ignora maiuscole/minuscole nei codici', () => {
    const voci = vociDelComputo([['a', { subItems: [sub(6, 'DEI 2026 ELETTRICI', '025070K')] }]]);
    expect(elementiCollegati(voci, [link('passerella', 6, 'DEI 2026 ELETTRICI', '025070k')]).elementIds).toEqual(new Set(['passerella']));
  });
  it('lo stesso codice in un altro prezzario non corrisponde', () => {
    const voci = vociDelComputo([['a', { subItems: [sub(7, 'DEI 2026 MEC', '025159c')] }]]);
    const r = elementiCollegati(voci, [link('tubo', 6, 'DEI 2026 ELETTRICI', '025159c')]);
    expect(r.elementIds.size).toBe(0);
    expect(r.senzaElemento).toBe(1);
  });
  it('più voci dello stesso elemento: elemento una sola volta', () => {
    const voci = vociDelComputo([['a', { subItems: [sub(6, 'DEI 2026 ELETTRICI', '025070k'), sub(6, 'DEI 2026 ELETTRICI', '025070l')] }]]);
    const r = elementiCollegati(voci, [link('passerella', 6, 'DEI 2026 ELETTRICI', '025070k'), link('passerella', 6, 'DEI 2026 ELETTRICI', '025070l')]);
    expect([...r.elementIds]).toEqual(['passerella']);
    expect(r.senzaElemento).toBe(0);
  });
  it('senza id si confronta il nome; senza prezzario non c\'è abbinamento', () => {
    const conNome = vociDelComputo([['a', { tariffaOriginal: 'X1', originePrezzo: 'dei 2026 elettrici' }]]);
    expect(elementiCollegati(conNome, [link('e', null, 'DEI 2026 ELETTRICI', 'x1')]).elementIds.size).toBe(1);
    const senza = vociDelComputo([['a', { tariffaOriginal: 'X1' }]]);
    expect(elementiCollegati(senza, [link('e', 6, 'DEI 2026 ELETTRICI', 'x1')]).elementIds.size).toBe(0);
  });
  it('lo stesso codice può appartenere a due elementi', () => {
    const voci = vociDelComputo([['a', { subItems: [sub(3, 'DEI 2025 ELETTRICI', '095113')] }]]);
    const r = elementiCollegati(voci, [link('utp', 3, 'DEI 2025 ELETTRICI', '095113'), link('dati', 3, 'DEI 2025 ELETTRICI', '095113')]);
    expect(r.elementIds.size).toBe(2);
  });
  it('le NVP non entrano nel cruzamento', () => {
    const voci = vociDelComputo([['a', { status: 'NVP', tariffaOriginal: 'NVP001' }], ['b', { subItems: [{ status: 'NVP', prezzarioId: 6, codicePrezzarioTarget: 'Z9' }] }]]);
    expect(voci).toEqual([]);
  });
});
