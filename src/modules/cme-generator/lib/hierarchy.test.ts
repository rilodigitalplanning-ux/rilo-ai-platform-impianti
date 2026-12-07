import { describe, it, expect } from 'vitest';
import { defaultHierarchy, resolveHierarchy } from './hierarchy';

describe('livelli WBS minimi', () => {
  it('un computo vuoto parte con due livelli WBS e la categoria', () => {
    expect(defaultHierarchy([]).map(h => h.id)).toEqual(['wbs1', 'wbs2', 'cat']);
  });
  it('il numero di livelli delle impostazioni estende la gerarchia', () => {
    expect(defaultHierarchy([], 4).map(h => h.id)).toEqual(['wbs1', 'wbs2', 'wbs3', 'wbs4', 'cat']);
    expect(resolveHierarchy(undefined, [], 3).map(h => h.id)).toEqual(['wbs1', 'wbs2', 'wbs3', 'cat']);
  });
});
