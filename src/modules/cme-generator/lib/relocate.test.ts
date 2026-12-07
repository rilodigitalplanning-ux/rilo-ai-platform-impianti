import { describe, it, expect } from 'vitest';
import { relocate } from './relocate';
import { dimensionValue } from './hierarchy';
import type { ResultadoItem } from '../types';

const item = (o: Partial<ResultadoItem> = {}) => ({
  idElemento: 'a', edificio: 'Ed A', livello: 'P1', zona: '', wbs: ['Ed A', 'P1'], categoria: 'Quadri', ...o,
}) as ResultadoItem;

describe('relocate', () => {
  it('cambia solo i livelli indicati', () => {
    const r = relocate(item(), { wbs2: 'P2' }, 3);
    expect(r.wbs).toEqual(['Ed A', 'P2']);
    expect(r.livello).toBe('P2');
    expect(r.edificio).toBe('Ed A');
    expect(r.categoria).toBe('Quadri');
  });
  it('aggiunge un livello più profondo riempiendo i vuoti con Generale', () => {
    const r = relocate(item(), { wbs4: 'Locale 1' }, 4);
    expect(r.wbs).toEqual(['Ed A', 'P1', 'Generale', 'Locale 1']);
    expect(dimensionValue(r, 'wbs4')).toBe('Locale 1');
  });
  it('cambia la categoria senza toccare la WBS', () => {
    const r = relocate(item(), { cat: 'Cavi' }, 2);
    expect(r.categoria).toBe('Cavi');
    expect(r.wbs).toEqual(['Ed A', 'P1']);
  });
});
