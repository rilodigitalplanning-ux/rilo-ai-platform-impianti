// Pannello dettagli a destra: mostra e modifica l'elemento selezionato (o riassume una selezione multipla)
import { useEffect, useState } from 'react';
import { FolderInput, MessageSquare, Pencil, SquarePen, Trash2, X } from 'lucide-react';
import { dimensionValue, labelOf, type HierarchyItem } from '../../lib/hierarchy';
import { eur } from '../../lib/format';
import { toNumber } from '../../services/cmeSheet';
import type { ResultadoItem } from '../../types';

interface Props {
  items: ResultadoItem[];
  levelIds: string[];
  hierarchy: HierarchyItem[];
  onQty: (r: ResultadoItem, q: number) => void;
  onEditGroup: (r: ResultadoItem) => void;
  onEditNvp: (r: ResultadoItem) => void;
  onMove: (ids: string[]) => void;
  onAI: (r: ResultadoItem) => void;
  onDelete: (ids: string[]) => void;
  onClose: () => void;
}

const btn = 'flex w-full items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-left text-[12px] text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5';
const label = 'text-[11px] text-slate-400 dark:text-slate-500';

export function InspectorPanel({ items, levelIds, hierarchy, onQty, onEditGroup, onEditNvp, onMove, onAI, onDelete, onClose }: Props) {
  const one = items.length === 1 ? items[0] : null;
  const [qty, setQty] = useState('');
  useEffect(() => { if (one) setQty(String(one.quantitaElemento).replace('.', ',')); }, [one?.idElemento, one?.quantitaElemento]);
  const commit = () => {
    if (!one) return;
    const q = toNumber(qty, NaN);
    if (q >= 0 && q !== one.quantitaElemento) onQty(one, q);
    else setQty(String(one.quantitaElemento).replace('.', ','));
  };
  const ids = items.map(i => i.idElemento);

  return (
    <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto border-l border-slate-200 bg-white dark:border-white/10 dark:bg-[#0B1018] lg:flex" aria-label="Dettagli elemento">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-white/10">
        <span className="text-[12px] text-slate-500 dark:text-slate-400">{one ? 'Elemento' : `${items.length} elementi selezionati`}</span>
        <button onClick={onClose} className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10" aria-label="Chiudi il pannello"><X size={14} /></button>
      </div>

      {one ? (
        <div className="space-y-4 px-4 py-3">
          <div>
            <div className="text-[14px] font-medium leading-snug text-slate-900 dark:text-white">{one.descrizioneElemento}</div>
            {one.tariffaOriginal && <div className="mt-0.5 font-mono text-[11px] text-slate-500">{one.tariffaOriginal}</div>}
          </div>

          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <div>
              <label htmlFor="insp-qty" className={label}>Quantità ({one.unidade || 'cad'})</label>
              <input
                id="insp-qty" value={qty} onChange={e => setQty(e.target.value)} onBlur={commit}
                onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-transparent px-2.5 text-right font-mono text-[13px] tabular-nums text-slate-900 outline-none transition-colors focus:border-[#0F3460] dark:border-white/10 dark:text-white"
              />
            </div>
            <div className="text-right">
              <div className={label}>Prezzo unitario</div>
              <div className="mt-1 flex h-9 items-center justify-end font-mono text-[13px] tabular-nums text-slate-700 dark:text-slate-200">{eur(one.valoreUnitario)}</div>
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 dark:border-white/10">
            <span className={label}>Importo</span>
            <span className="font-mono text-[16px] font-medium tabular-nums text-slate-900 dark:text-white">{eur(one.total)}</span>
          </div>

          <div>
            <div className={`${label} mb-1`}>Posizione</div>
            <dl className="space-y-1 text-[12px]">
              {levelIds.map(id => (
                <div key={id} className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{labelOf(hierarchy, id)}</dt>
                  <dd className="truncate text-right text-slate-800 dark:text-slate-100">{dimensionValue(one, id) || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>

          {one.subItems.length > 0 && (
            <div>
              <div className={`${label} mb-1`}>Voci ({one.subItems.length})</div>
              <ul className="divide-y divide-slate-100 text-[12px] dark:divide-white/5">
                {one.subItems.map((s, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate text-slate-700 dark:text-slate-200" title={s.descrizionePrezzarioTarget}>{s.descrizionePrezzarioTarget || s.descrizioneDei}</span>
                    <span className="shrink-0 font-mono tabular-nums text-slate-500">{s.quantitaComposizione} × {eur(s.valoreUnitario)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1.5 border-t border-slate-200 pt-3 dark:border-white/10">
            <button onClick={() => onEditGroup(one)} className={btn}><SquarePen size={14} /> Modifica gruppo</button>
            {one.status === 'NVP' && <button onClick={() => onEditNvp(one)} className={btn}><Pencil size={14} /> Modifica NVP</button>}
            <button onClick={() => onMove(ids)} className={btn}><FolderInput size={14} /> Cambia posizione</button>
            <button onClick={() => onAI(one)} className={btn}><MessageSquare size={14} /> Parla con l’IA</button>
            <button onClick={() => onDelete(ids)} className={`${btn} text-red-700 dark:text-red-400`}><Trash2 size={14} /> Elimina elemento</button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 px-4 py-3">
          <div className="flex items-baseline justify-between">
            <span className={label}>Importo totale</span>
            <span className="font-mono text-[16px] font-medium tabular-nums text-slate-900 dark:text-white">{eur(items.reduce((s, r) => s + r.total, 0))}</span>
          </div>
          <div className="space-y-1.5 border-t border-slate-200 pt-3 dark:border-white/10">
            <button onClick={() => onMove(ids)} className={btn}><FolderInput size={14} /> Cambia posizione</button>
            <button onClick={() => onDelete(ids)} className={`${btn} text-red-700 dark:text-red-400`}><Trash2 size={14} /> Elimina {items.length} elementi</button>
          </div>
          <p className="text-[11px] text-slate-400">Ctrl o Maiusc + clic per aggiungere o togliere righe. Esc per deselezionare.</p>
        </div>
      )}
    </aside>
  );
}
