import { dimensionValue, type HierarchyItem } from '../lib/hierarchy';
import type { ResultadoItem } from '../types';

const muted = 'text-slate-500 dark:text-slate-400';
const field = 'h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#0F3460] dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400';

/** Valori proposti per il livello i: le alternative delle impostazioni e quelli già presenti sotto i livelli superiori scelti */
export function levelOptions(levels: HierarchyItem[], i: number, pos: Record<string, string>, results: ResultadoItem[], alternative?: Record<string, string[]>): string[] {
  const parents = levels.slice(0, i).filter(l => (pos[l.id] ?? '').trim());
  const set = new Set<string>(alternative?.[levels[i].id] ?? []);
  for (const r of results) {
    if (parents.every(l => dimensionValue(r, l.id) === pos[l.id].trim())) {
      const v = dimensionValue(r, levels[i].id);
      if (v) set.add(v);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
}

interface Props {
  levels: HierarchyItem[];
  pos: Record<string, string>;
  onChange: (id: string, value: string) => void;
  results: ResultadoItem[];
  alternative?: Record<string, string[]>;
  idPrefix: string;
  placeholder?: (id: string) => string;
}

// Un campo con suggerimenti per ogni livello della gerarchia (usato da "Inserisci voce" e "Cambia posizione")
export function LevelFields({ levels, pos, onChange, results, alternative, idPrefix, placeholder }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {levels.map((l, i) => (
        <div key={l.id}>
          <label htmlFor={`${idPrefix}-lv-${l.id}`} className={`mb-1 block text-[11px] ${muted}`}>{l.label}</label>
          <input
            id={`${idPrefix}-lv-${l.id}`} list={`${idPrefix}-dl-${l.id}`} value={pos[l.id] ?? ''}
            onChange={e => onChange(l.id, e.target.value)}
            placeholder={placeholder?.(l.id) ?? 'Generale'} className={field}
          />
          <datalist id={`${idPrefix}-dl-${l.id}`}>{levelOptions(levels, i, pos, results, alternative).map(o => <option key={o} value={o} />)}</datalist>
        </div>
      ))}
    </div>
  );
}
