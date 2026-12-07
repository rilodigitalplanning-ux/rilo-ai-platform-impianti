// Paleta comandi (Ctrl/Cmd + K): azioni del computo e salto a un elemento
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';

export interface PaletteCommand { id: string; label: string; hint?: string; run: () => void }

export function CommandPalette({ commands, onClose }: { commands: PaletteCommand[]; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? commands.filter(c => c.label.toLowerCase().includes(t)) : commands).slice(0, 12);
  }, [q, commands]);
  useEffect(() => setI(0), [q]);
  const go = (c?: PaletteCommand) => { if (!c) return; onClose(); c.run(); };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/30 pt-[14vh]" onMouseDown={onClose}>
      <div
        role="dialog" aria-label="Comandi"
        className="w-[min(520px,92vw)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#141C2B]"
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-200 px-3 dark:border-white/10">
          <Search size={14} className="text-slate-400" />
          <input
            ref={ref} value={q} onChange={e => setQ(e.target.value)} placeholder="Cerca un comando o un elemento"
            onKeyDown={e => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(list.length - 1, x + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(0, x - 1)); }
              else if (e.key === 'Enter') go(list[i]);
            }}
            className="h-11 flex-1 bg-transparent text-[13px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <kbd className="rounded border border-slate-200 px-1.5 font-mono text-[11px] text-slate-400 dark:border-white/10">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-1">
          {list.length === 0 && <li className="px-4 py-6 text-center text-[12px] text-slate-400">Nessun risultato</li>}
          {list.map((c, n) => (
            <li key={c.id}>
              <button
                onMouseEnter={() => setI(n)} onClick={() => go(c)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-[13px] text-slate-800 dark:text-slate-100 ${n === i ? 'bg-slate-100 dark:bg-white/10' : ''}`}
              >
                <span className="truncate">{c.label}</span>
                {c.hint && <span className="shrink-0 text-[11px] text-slate-400">{c.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
