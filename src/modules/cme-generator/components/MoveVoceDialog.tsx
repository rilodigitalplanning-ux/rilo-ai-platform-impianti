import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCme } from '../context/CmeContext';
import { activeItems, dimensionValue } from '../lib/hierarchy';
import { relocate } from '../lib/relocate';
import { LevelFields } from './LevelFields';
import type { Changes } from '../services/pricing';

interface Props {
  /** Elementi da spostare */
  ids: string[];
  onApply: (changes: Changes) => void;
  onClose: () => void;
}

const hair = 'border-slate-200 dark:border-white/10';
const muted = 'text-slate-500 dark:text-slate-400';

// Cambia WBS, categoria e altri livelli di uno o più elementi del computo. I campi lasciati vuoti restano invariati.
export function MoveVoceDialog({ ids, onApply, onClose }: Props) {
  const { moduleTheme } = useApp();
  const { getAllEffectiveResults, hierarchy, state } = useCme();
  const results = useMemo(() => getAllEffectiveResults(), [getAllEffectiveResults]);
  const targets = useMemo(() => results.filter(r => ids.includes(r.idElemento)), [results, ids]);
  const levels = useMemo(() => activeItems(hierarchy), [hierarchy]);
  const depth = hierarchy.filter(h => h.id.startsWith('wbs')).length;

  // valore iniziale di ogni livello: quello comune a tutti gli elementi, altrimenti vuoto (misto)
  const initial = useMemo(() => Object.fromEntries(levels.map(l => {
    const vals = new Set(targets.map(r => dimensionValue(r, l.id)));
    return [l.id, vals.size === 1 ? [...vals][0] : ''];
  })), [levels, targets]);
  const mixed = (id: string) => new Set(targets.map(r => dimensionValue(r, id))).size > 1;
  const [pos, setPos] = useState<Record<string, string>>(initial);

  const changes = Object.fromEntries(levels
    .filter(l => (pos[l.id] ?? '').trim() !== '' && (pos[l.id] ?? '').trim() !== initial[l.id])
    .map(l => [l.id, pos[l.id].trim()]));
  const ready = Object.keys(changes).length > 0 && targets.length > 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: 'easeOut' }}
        role="dialog" aria-modal="true" aria-label="Cambia posizione"
        className={`relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border bg-white text-slate-900 shadow-xl dark:bg-[#0E1522] dark:text-white dark:shadow-none ${hair}`}
      >
        <div className={`flex shrink-0 items-center gap-3 border-b px-5 py-3.5 ${hair}`}>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-medium">Cambia posizione</h2>
            <p className={`truncate text-[12px] ${muted}`}>
              {targets.length === 1 ? targets[0].descrizioneElemento : `${targets.length} elementi selezionati`}
            </p>
          </div>
          <button onClick={onClose} aria-label="Chiudi" className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <LevelFields
            levels={levels} pos={pos} onChange={(id, v) => setPos(p => ({ ...p, [id]: v }))}
            results={results} alternative={state.settings?.alternative} idPrefix="mv"
            placeholder={id => (mixed(id) ? 'Valori diversi: invariato' : 'Generale')}
          />
          <p className={`text-[11px] ${muted}`}>
            Scegli un valore esistente o scrivine uno nuovo per creare il livello. I campi che non cambi restano come sono.
          </p>
        </div>

        <div className={`flex shrink-0 items-center justify-end gap-2 border-t px-5 py-3 ${hair}`}>
          <button onClick={onClose} className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10">
            Annulla
          </button>
          <button
            onClick={() => ready && onApply({ upsert: targets.map(r => relocate(r, changes, depth)), remove: [] })} disabled={!ready}
            title={ready ? undefined : 'Cambia almeno un livello'}
            className="h-9 rounded-lg border border-transparent px-6 text-[12px] font-medium text-white transition-colors enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20"
            style={{ backgroundColor: moduleTheme.primary }}
          >OK</button>
        </div>
      </motion.div>
    </div>
  );
}
