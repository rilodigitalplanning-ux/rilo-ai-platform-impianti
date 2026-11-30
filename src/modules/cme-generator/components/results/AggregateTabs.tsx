import { labelOf, type HierarchyItem } from '../../lib/hierarchy';
import type { ResultadoItem } from '../../types';

const th = 'text-right py-3 px-4';
const headRow = 'text-xs text-gray-500 dark:text-white/40 uppercase tracking-widest border-b border-gray-300 dark:border-white/10';
const bodyRow = 'border-b border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/5';

/** Totali per categoria o per edificio, con numero di voci e incidenza percentuale */
export function TotalsByTab({ results, by, hierarchy, total, showTotalRow }: {
  results: ResultadoItem[]; by: 'categoria' | 'edificio'; hierarchy: HierarchyItem[] | undefined; total: number; showTotalRow?: boolean;
}) {
  const map = new Map<string, { n: number; total: number }>();
  results.forEach(r => {
    const e = map.get(r[by]) ?? { n: 0, total: 0 };
    map.set(r[by], { n: e.n + 1, total: e.total + r.total });
  });
  const rows = [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  return (
    <div className="flex-1 overflow-auto p-6">
      <table className="w-full text-sm">
        <thead><tr className={headRow}>
          <th className="text-left py-3 px-4">{labelOf(hierarchy, by === 'categoria' ? 'cat' : 'wbs1')}</th>
          <th className={th}>Voci</th>
          <th className={th}>Totale (€)</th>
          <th className={th}>%</th>
        </tr></thead>
        <tbody>
          {rows.map(([name, e]) => (
            <tr key={name} className={bodyRow}>
              <td className="py-3 px-4 text-gray-900 dark:text-white">{name}</td>
              <td className="py-3 px-4 text-gray-600 dark:text-white/60 text-right">{e.n}</td>
              <td className="py-3 px-4 text-gray-900 dark:text-white font-bold text-right">€{e.total.toFixed(2)}</td>
              <td className="py-3 px-4 text-gray-500 dark:text-white/40 text-right">{total > 0 ? ((e.total / total) * 100).toFixed(1) : 0}%</td>
            </tr>
          ))}
          {showTotalRow && (
            <tr className="border-t-2 border-gray-300 dark:border-white/20">
              <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">TOTALE</td>
              <td className="py-3 px-4 font-bold text-gray-900 dark:text-white text-right">{results.length}</td>
              <td className="py-3 px-4 font-bold text-[#E94560] text-right">€{total.toFixed(2)}</td>
              <td className="py-3 px-4 text-gray-500 dark:text-white/40 text-right">100%</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Matrice livello x edificio */
export function LivelloTab({ results, hierarchy }: { results: ResultadoItem[]; hierarchy: HierarchyItem[] | undefined }) {
  const livelli = [...new Set(results.map(r => r.livello))].sort();
  const edificios = [...new Set(results.map(r => r.edificio))].sort();
  const cell = new Map<string, number>();
  const key = (lv: string, ed: string) => lv + '\u0000' + ed;
  results.forEach(r => cell.set(key(r.livello, r.edificio), (cell.get(key(r.livello, r.edificio)) ?? 0) + r.total));
  const head = 'py-3 px-4 text-gray-500 dark:text-white/40 text-xs uppercase';
  return (
    <div className="flex-1 overflow-auto p-6">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-300 dark:border-white/10">
            <th className={`text-left ${head}`}>{labelOf(hierarchy, 'wbs2')}</th>
            {edificios.map(ed => <th key={ed} className={`text-right ${head}`}>{ed}</th>)}
            <th className={`text-right ${head}`}>Totale</th>
          </tr>
        </thead>
        <tbody>
          {livelli.map(lv => {
            const lvTotal = edificios.reduce((s, ed) => s + (cell.get(key(lv, ed)) ?? 0), 0);
            return (
              <tr key={lv} className={bodyRow}>
                <td className="py-3 px-4 text-gray-900 dark:text-white font-bold">{lv}</td>
                {edificios.map(ed => {
                  const t = cell.get(key(lv, ed)) ?? 0;
                  return <td key={ed} className="py-3 px-4 text-gray-700 dark:text-white/70 text-right">{t > 0 ? `€${t.toFixed(2)}` : '—'}</td>;
                })}
                <td className="py-3 px-4 text-gray-900 dark:text-white font-bold text-right">€{lvTotal.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
