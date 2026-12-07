// Albero dei livelli a sinistra: filtra il computo per il primo e il secondo livello
import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { dimensionValue } from '../../lib/hierarchy';
import { eur } from '../../lib/format';
import type { ResultadoItem } from '../../types';

export interface TreeSel { l1?: string; l2?: string }

interface Node { name: string; n: number; total: number; kids: Map<string, { n: number; total: number }> }

export function LevelTree({ results, ids, sel, onSelect }: { results: ResultadoItem[]; ids: string[]; sel: TreeSel; onSelect: (s: TreeSel) => void }) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [id1, id2] = ids;
  const nodes = useMemo(() => {
    const m = new Map<string, Node>();
    for (const r of results) {
      const a = dimensionValue(r, id1) || '—';
      const node = m.get(a) ?? { name: a, n: 0, total: 0, kids: new Map() };
      node.n++; node.total += r.total;
      if (id2) {
        const b = dimensionValue(r, id2) || '—';
        const k = node.kids.get(b) ?? { n: 0, total: 0 };
        k.n++; k.total += r.total; node.kids.set(b, k);
      }
      m.set(a, node);
    }
    return [...m.values()];
  }, [results, id1, id2]);
  const all = !sel.l1;
  const row = 'flex w-full items-center gap-1 rounded-md px-2 py-1 text-left text-[12px] transition-colors';
  const on = 'bg-slate-100 font-medium text-slate-900 dark:bg-white/10 dark:text-white';
  const off = 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5';

  return (
    <nav className="hidden w-52 shrink-0 overflow-y-auto border-r border-slate-200 px-2 py-2 dark:border-white/10 xl:block" aria-label="Livelli del computo">
      <button onClick={() => onSelect({})} className={`${row} justify-between ${all ? on : off}`}>
        <span>Tutto il computo</span><span className="font-mono text-[11px] tabular-nums text-slate-400">{results.length}</span>
      </button>
      <div className="mt-1 space-y-0.5">
        {nodes.map(nd => {
          const isOpen = open.has(nd.name);
          const active = sel.l1 === nd.name && !sel.l2;
          return (
            <div key={nd.name}>
              <div className="flex items-center">
                {id2 && nd.kids.size > 0 ? (
                  <button
                    onClick={() => setOpen(p => { const n = new Set(p); n.has(nd.name) ? n.delete(nd.name) : n.add(nd.name); return n; })}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white" aria-label={isOpen ? 'Comprimi' : 'Espandi'}
                  ><ChevronRight size={12} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} /></button>
                ) : <span className="w-6" />}
                <button onClick={() => onSelect({ l1: nd.name })} className={`${row} min-w-0 flex-1 justify-between ${active ? on : off}`} title={`${nd.name} · ${eur(nd.total)}`}>
                  <span className="truncate">{nd.name}</span><span className="font-mono text-[11px] tabular-nums text-slate-400">{nd.n}</span>
                </button>
              </div>
              {isOpen && [...nd.kids.entries()].map(([k, v]) => (
                <button
                  key={k} onClick={() => onSelect({ l1: nd.name, l2: k })}
                  className={`${row} ml-7 w-[calc(100%-1.75rem)] justify-between ${sel.l1 === nd.name && sel.l2 === k ? on : off}`} title={`${k} · ${eur(v.total)}`}
                >
                  <span className="truncate">{k}</span><span className="font-mono text-[11px] tabular-nums text-slate-400">{v.n}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
