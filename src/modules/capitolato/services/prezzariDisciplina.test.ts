import { describe, it, expect } from 'vitest';
import { prezzarioServe } from './prezzariLink';

describe('prezzarioServe', () => {
  it('prezzari elettrici solo per Elettrico, MEC solo per Meccanico, regionali per entrambi', () => {
    expect(prezzarioServe('DEI 2026 ELETTRICI', 'ELE')).toBe(true);
    expect(prezzarioServe('DEI 2026 ELETTRICI', 'MEC')).toBe(false);
    expect(prezzarioServe('DEI 2026 MEC', 'MEC')).toBe(true);
    expect(prezzarioServe('DEI 2026 MEC', 'ELE')).toBe(false);
    expect(prezzarioServe('Prezzario Regione Umbria 2025', 'ELE')).toBe(true);
    expect(prezzarioServe('Prezzario Regione Umbria 2025', 'MEC')).toBe(true);
    expect(prezzarioServe('DEI 2024 CIVILE', 'MEC')).toBe(true);
  });
});
