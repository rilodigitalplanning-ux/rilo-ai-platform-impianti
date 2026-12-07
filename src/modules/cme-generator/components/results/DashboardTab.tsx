import { DashboardRiepilogo } from '../DashboardRiepilogo';
import type { HierarchyItem } from '../../lib/hierarchy';
import type { ResultadoItem } from '../../types';

export function DashboardTab({ results, hierarchy }: { results: ResultadoItem[]; hierarchy: HierarchyItem[] | undefined }) {
  const count = (s: ResultadoItem['status']) => results.filter(r => r.status === s).length;
  const cards = [
    { label: 'Totale Generale', value: `€${results.reduce((s, r) => s + r.total, 0).toFixed(2)}`, color: '#E94560' },
    { label: 'Voci OK', value: count('OK'), color: '#27ae60' },
    { label: 'Avvisi', value: count('ALERT'), color: '#f39c12' },
    { label: 'Non Trovato', value: count('NAO_ENCONTRADO'), color: '#e74c3c' },
  ];
  return (
    <div className="flex-1 overflow-auto p-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        {cards.map(({ label, value, color }) => (
          <div key={label} className="bg-white dark:bg-[#101827] border border-slate-200 dark:border-white/10 rounded-lg p-3">
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-1">{label}</p>
            <p className="text-xl font-medium font-mono tabular-nums" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>
      <DashboardRiepilogo results={results} hierarchy={hierarchy} />
    </div>
  );
}
