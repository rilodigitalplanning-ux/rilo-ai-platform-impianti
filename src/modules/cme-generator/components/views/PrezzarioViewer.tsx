import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Loader2, Search } from 'lucide-react';
import { loadVoci } from '../../services/prezzarioService';
import type { PrezzarioRecord, PrezzarioVoce } from '../../types';

const SEP = ' › ';
const NONE = 'Senza categoria';
const PAGE = 300;
const eur = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });

interface Node { path: string; name: string; count: number; children: Map<string, Node> }

function buildTree(voci: PrezzarioVoce[]): Node {
  const root: Node = { path: '', name: 'Tutte le voci', count: voci.length, children: new Map() };
  for (const v of voci) {
    const parts = (v.categoria || NONE).split(SEP).map(s => s.trim()).filter(Boolean);
    let node = root;
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join(SEP);
      let child = node.children.get(name);
      if (!child) { child = { path, name, count: 0, children: new Map() }; node.children.set(name, child); }
      child.count++;
      node = child;
    });
  }
  return root;
}

// Vista di sola lettura di un prezzario: categorie a sinistra, voci a destra
export const PrezzarioViewer: React.FC<{ prezzario: PrezzarioRecord; onBack: () => void }> = ({ prezzario, onBack }) => {
  const [voci, setVoci] = useState<PrezzarioVoce[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState('');          // '' = tutte
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    let alive = true;
    loadVoci(prezzario.id!).then(v => alive && setVoci(v)).catch(e => alive && setError(e?.message || String(e)));
    return () => { alive = false; };
  }, [prezzario.id]);

  const tree = useMemo(() => buildTree(voci ?? []), [voci]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (voci ?? []).filter(v => {
      const cat = v.categoria || NONE;
      if (selected && cat !== selected && !cat.startsWith(selected + SEP)) return false;
      return !q || v.codice.toLowerCase().includes(q) || v.descrizione.toLowerCase().includes(q);
    });
  }, [voci, selected, query]);

  useEffect(() => { setLimit(PAGE); }, [selected, query]);

  const toggle = (path: string) => setOpen(prev => { const n = new Set(prev); n.has(path) ? n.delete(path) : n.add(path); return n; });

  const renderNode = (n: Node, depth: number): React.ReactNode => {
    const hasKids = n.children.size > 0;
    const isOpen = open.has(n.path);
    return (
      <div key={n.path}>
        <div
          className={`group flex items-center gap-1 pr-2 text-[12px] cursor-pointer ${selected === n.path ? 'bg-slate-200/70 dark:bg-white/10 font-medium' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}
          style={{ paddingLeft: 8 + depth * 14 }}
          onClick={() => setSelected(n.path)}
        >
          <button
            onClick={e => { e.stopPropagation(); if (hasKids) toggle(n.path); }}
            className={`p-0.5 shrink-0 ${hasKids ? 'text-slate-500' : 'invisible'}`}
            aria-label={isOpen ? 'Comprimi' : 'Espandi'}
          >{isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</button>
          <span className="truncate py-1" title={n.name}>{n.name}</span>
          <span className="ml-auto pl-2 text-[11px] text-slate-400 tabular-nums">{n.count.toLocaleString('it-IT')}</span>
        </div>
        {hasKids && isOpen && [...n.children.values()].map(c => renderNode(c, depth + 1))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-white/10">
        <button onClick={onBack} className="flex items-center gap-1.5 text-[12px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white">
          <ArrowLeft size={14} /> Prezzari
        </button>
        <h2 className="text-[14px] font-medium truncate">{prezzario.nome}</h2>
        <span className="text-[12px] text-slate-500 dark:text-slate-400">{prezzario.totalVoci.toLocaleString('it-IT')} voci</span>
        <div className="relative ml-auto">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query} onChange={e => setQuery(e.target.value)} placeholder="Cerca codice o descrizione" aria-label="Cerca nel prezzario"
            className="w-72 h-8 pl-8 pr-2 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 text-[12px] outline-none focus:border-[#0F3460]"
          />
        </div>
      </div>

      {error && <div className="mx-4 mt-2 rounded border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[12px] text-red-700 dark:text-red-300">{error}</div>}
      {!voci && !error && <div className="flex justify-center py-16 opacity-40"><Loader2 className="animate-spin" /></div>}

      {voci && (
        <div className="flex flex-1 min-h-0">
          <aside className="w-72 shrink-0 overflow-auto border-r border-slate-200 dark:border-white/10 py-1">
            <div
              className={`flex items-center gap-1 px-3 py-1 text-[12px] cursor-pointer ${selected === '' ? 'bg-slate-200/70 dark:bg-white/10 font-medium' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}
              onClick={() => setSelected('')}
            >
              <span>Tutte le voci</span>
              <span className="ml-auto text-[11px] text-slate-400 tabular-nums">{voci.length.toLocaleString('it-IT')}</span>
            </div>
            {[...tree.children.values()].map(c => renderNode(c, 0))}
          </aside>

          <section className="flex-1 min-w-0 overflow-auto">
            <div className="px-4 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/5">
              {selected ? selected : 'Tutte le voci'} · {shown.length.toLocaleString('it-IT')} {shown.length === 1 ? 'voce' : 'voci'}
            </div>
            <table className="w-full text-[12px] border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#0E1522]">
                <tr className="text-left text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-1.5 font-medium w-40 border-b border-slate-200 dark:border-white/10">Codice</th>
                  <th className="py-1.5 font-medium border-b border-slate-200 dark:border-white/10">Descrizione</th>
                  <th className="py-1.5 font-medium w-16 border-b border-slate-200 dark:border-white/10">UM</th>
                  <th className="px-4 py-1.5 font-medium text-right w-28 border-b border-slate-200 dark:border-white/10">Prezzo</th>
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, limit).map((v, i) => (
                  <tr key={v.id ?? i} className="border-t border-slate-100 dark:border-white/5 align-top hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-4 py-1.5 font-mono text-[11px] whitespace-nowrap">{v.codice}</td>
                    <td className="py-1.5 pr-3 leading-snug">{v.descrizione}</td>
                    <td className="py-1.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">{v.um}</td>
                    <td className="px-4 py-1.5 text-right font-mono tabular-nums whitespace-nowrap">{eur.format(v.valore)}</td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={4} className="py-12 text-center text-slate-400">Nessuna voce</td></tr>}
              </tbody>
            </table>
            {shown.length > limit && (
              <div className="flex justify-center py-3">
                <button onClick={() => setLimit(l => l + PAGE)} className="rounded border border-slate-300 dark:border-white/15 px-3 py-1.5 text-[12px] hover:bg-slate-100 dark:hover:bg-white/10">
                  Mostra altre {Math.min(PAGE, shown.length - limit).toLocaleString('it-IT')} di {(shown.length - limit).toLocaleString('it-IT')}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
