import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, Pencil } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCme } from '../context/CmeContext';
import { eur, fmt } from '../lib/format';
import { activeItems, wbsLevelOf, CAT_ID, MODELLO_ID } from '../lib/hierarchy';
import { LevelFields } from './LevelFields';
import { VocePicker } from './VocePicker';
import { NvpBuilderModal } from './NvpBuilderModal';
import {
  buildCompositeItem, compositionOf, groupMembers, nvpText, normTariffa, normText, saveGroupAs, subFromChoice, subFromNvp, updateGroup,
  type Changes,
} from '../services/pricing';
import { parseItNumber } from '../lib/parseNumber';
import type { ResultadoItem, SubItem } from '../types';

interface Props {
  /** 'new': inserisce un elemento nuovo; 'edit': modifica il gruppo (le voci) di un elemento esistente e di quelli con lo stesso codice */
  mode?: 'new' | 'edit';
  element?: ResultadoItem;
  /** Livelli precompilati (id della dimensione → valore), per esempio quelli della riga su cui si è cliccato */
  defaults?: Record<string, string>;
  onApply: (changes: Changes, label?: string) => void;
  onClose: () => void;
}

interface Line { key: string; sub: SubItem; q: string }

const hair = 'border-slate-200 dark:border-white/10';
const muted = 'text-slate-500 dark:text-slate-400';
const field = 'h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#0F3460] dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400';
const label = `mb-1.5 block text-[11px] ${muted}`;
const ghostBtn = 'h-8 shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10';
const qStr = (n: number) => String(n).replace('.', ',');

// Inserisce o modifica un elemento del computo. Un elemento può avere più voci (di prezzario o NVP),
// ognuna con la sua quantità per unità dell'elemento: il prezzo dell'elemento è la somma.
export function ElementDialog({ mode = 'new', element, defaults, onApply, onClose }: Props) {
  const edit = mode === 'edit' && !!element;
  const { moduleTheme } = useApp();
  const { state, getAllEffectiveResults, hierarchy } = useCme();
  const results = useMemo(() => getAllEffectiveResults(), [getAllEffectiveResults]);
  const levels = useMemo(() => activeItems(hierarchy), [hierarchy]);

  const counter = useRef(0);
  const mk = (sub: SubItem): Line => ({ key: `l${++counter.current}`, sub, q: qStr(sub.quantitaComposizione) });
  const [lines, setLines] = useState<Line[]>(() => (edit ? compositionOf(element!).map(mk) : []));
  const [tab, setTab] = useState<'prezzario' | 'nvp'>('prezzario');
  const [nvpEdit, setNvpEdit] = useState<{ key: string | null } | null>(null);
  const [descrizione, setDescrizione] = useState(edit ? element!.descrizioneElemento : '');
  const [um, setUm] = useState<string | null>(edit ? element!.unidade : null);
  const [quantita, setQuantita] = useState(edit ? qStr(element!.quantitaElemento) : '1');
  const [pos, setPos] = useState<Record<string, string>>(() => ({ ...(defaults ?? {}) }));
  // gruppo: gli elementi con lo stesso codice hanno le stesse voci
  const existingCode = edit ? (element!.tariffaOriginal ?? '').trim() : '';
  const [code, setCode] = useState('');
  const members = useMemo(() => (edit ? groupMembers(results, element!) : []), [edit, results, element]);
  const [saveAs, setSaveAs] = useState<{ code: string; name: string } | null>(null);
  const startSaveAs = () => setSaveAs({ code: existingCode, name: `${element!.descrizioneElemento} (copia)` });

  const qty = parseItNumber(quantita);
  const lineQty = (l: Line) => parseItNumber(l.q);
  const first = lines.length === 1 ? lines[0].sub : null;
  const defaultDesc = first ? (first.nvpDetails ? nvpText(first.nvpDetails, '') : first.descrizionePrezzarioTarget) : '';
  const effDesc = descrizione.trim() || defaultDesc || '';
  const effUm = um ?? first?.unidade ?? 'cad';
  const unit = lines.reduce((s, l) => s + l.sub.valoreUnitario * (lineQty(l) || 0), 0);
  const linesOk = lines.length > 0 && lines.every(l => lineQty(l) > 0);
  const ready = linesOk && (edit || (qty > 0 && effDesc !== ''));
  // un gruppo è identificato da codice + descrizione: il nuovo gruppo non deve coincidere con uno già presente
  const saveAsCodeTaken = !!saveAs && results.some(r => r.idElemento !== element?.idElemento
    && normTariffa(r.tariffaOriginal) === normTariffa(saveAs.code) && normText(r.descrizioneElemento) === normText(saveAs.name));

  const setLine = (key: string, patch: Partial<Line>) => setLines(ls => ls.map(l => (l.key === key ? { ...l, ...patch } : l)));

  function handleOk() {
    if (!ready) return;
    const subs = lines.map(l => ({ ...l.sub, quantitaComposizione: lineQty(l) }));
    if (edit) {
      // senza codice solo questo elemento cambia (e, se scritto, riceve il codice del gruppo)
      onApply(updateGroup(members, subs, existingCode ? undefined : code.trim() || undefined), members.length > 1 ? `Gruppo aggiornato in ${members.length} elementi` : 'Gruppo aggiornato');
      return;
    }
    const val = (id: string) => (pos[id] ?? '').trim();
    // tutti i livelli WBS del progetto (anche quelli disattivati nella vista), così il percorso resta allineato
    const maxWbs = Math.max(0, ...hierarchy.map(h => wbsLevelOf(h.id)));
    const wbs = Array.from({ length: maxWbs }, (_, n) => val(`wbs${n + 1}`) || 'Generale');
    onApply({
      upsert: [buildCompositeItem({
        descrizione: effDesc, um: effUm || 'cad', quantita: qty, subs,
        wbs: wbs.length > 0 ? wbs : undefined, categoria: val(CAT_ID) || undefined, modello: val(MODELLO_ID) || undefined,
        tariffa: code.trim() || undefined,
      })],
      remove: [],
    });
  }

  function handleSaveAs() {
    if (!saveAs || !linesOk || !saveAs.name.trim() || saveAsCodeTaken) return;
    const subs = lines.map(l => ({ ...l.sub, quantitaComposizione: lineQty(l) }));
    onApply(saveGroupAs(element!, subs, saveAs.code.trim(), saveAs.name), `Elemento salvato come nuovo gruppo: ${saveAs.name.trim()}`);
  }

  if (nvpEdit) {
    const target = nvpEdit.key ? lines.find(l => l.key === nvpEdit.key) : null;
    return (
      <NvpBuilderModal
        elemento={{ descricao: effDesc || 'Nuovo elemento', descrizioneElemento: effDesc || 'Nuovo elemento', edificio: pos.wbs1 || 'Generale', livello: pos.wbs2 || 'Generale' }}
        initialNvpDetails={target?.sub.nvpDetails}
        onConfirm={(_valore, fonte, details) => {
          if (details) {
            const fallback = effDesc || 'NVP';
            if (target) setLine(target.key, { sub: subFromNvp({ fonte, details }, fallback, lineQty(target) || 1) });
            else setLines(ls => [...ls, mk(subFromNvp({ fonte, details }, fallback))]);
          }
          setNvpEdit(null);
        }}
        onSkip={() => setNvpEdit(null)}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/60" />
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: 'easeOut' }}
        role="dialog" aria-modal="true" aria-label={edit ? 'Modifica gruppo' : 'Inserisci voce nel computo'}
        className={`relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-white text-slate-900 shadow-xl dark:bg-[#0E1522] dark:text-white dark:shadow-none ${hair}`}
      >
        <div className={`flex shrink-0 items-center gap-3 border-b px-5 py-3.5 ${hair}`}>
          <h2 className="flex-1 text-[15px] font-medium">{edit ? 'Modifica gruppo' : 'Inserisci voce nel computo'}</h2>
          <button onClick={onClose} aria-label="Chiudi" className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Gruppo (modifica): chi è e quanti elementi condividono le sue voci */}
          {edit && (
            <section className={`rounded-lg border px-4 py-3 ${hair}`}>
              <div className="text-[13px] font-medium">{element!.descrizioneElemento}</div>
              {existingCode ? (
                <p className={`mt-1 text-[12px] ${muted}`}>
                  Codice <span className="font-mono">{existingCode}</span> · {members.length === 1 ? 'compare in 1 elemento del computo' : `compare in ${members.length} elementi del computo con la stessa descrizione: le modifiche si applicano a tutti`}.
                </p>
              ) : (
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-1">
                  <label htmlFor="el-code" className={label}>Codice del gruppo (facoltativo)</label>
                  <input id="el-code" value={code} onChange={e => setCode(e.target.value)} placeholder="Senza codice la modifica vale solo per questo elemento" className={field} />
                </div>
              )}
            </section>
          )}

          {/* Elemento */}
          {!edit && (
          <section className="grid grid-cols-[minmax(0,1fr)_96px_72px] gap-3">
            <div>
              <label htmlFor="el-desc" className={label}>Descrizione dell’elemento</label>
              <input id="el-desc" value={descrizione} onChange={e => setDescrizione(e.target.value)} placeholder={defaultDesc || 'Per esempio: Rack dati 60×60×2000'} className={field} />
            </div>
            <div>
              <label htmlFor="el-qty" className={label}>Quantità</label>
              <input id="el-qty" inputMode="decimal" value={quantita} onChange={e => setQuantita(e.target.value)} className={`${field} text-right font-mono tabular-nums`} />
            </div>
            <div>
              <label htmlFor="el-um" className={label}>UM</label>
              <input id="el-um" value={effUm} onChange={e => setUm(e.target.value)} className={field} />
            </div>
          </section>
          )}
          {!edit && (
            <section>
              <label htmlFor="el-code" className={label}>Codice del gruppo (facoltativo)</label>
              <input id="el-code" value={code} onChange={e => setCode(e.target.value)} placeholder="Gli elementi con lo stesso codice condividono le voci" className={field} />
            </section>
          )}

          {/* Voci dell'elemento */}
          <section>
            <div className="mb-2 flex items-baseline justify-between">
              <div className="text-[12px] font-medium">Voci dell’elemento</div>
              <div className={`text-[11px] ${muted}`}>quantità per ogni unità dell’elemento</div>
            </div>
            {lines.length === 0 ? (
              <div className={`rounded-lg border border-dashed px-4 py-5 text-center text-[12px] ${hair} ${muted}`}>
                Nessuna voce. Aggiungine una dal prezzario o crea una NVP qui sotto: puoi agganciarne quante vuoi.
              </div>
            ) : (
              <div className={`rounded-lg border ${hair}`}>
                {lines.map((l, i) => (
                  <div key={l.key} className={`grid grid-cols-[84px_minmax(0,1fr)_64px_34px_72px_72px_52px] items-center gap-2 px-3 py-2 text-[12px] ${i > 0 ? `border-t ${hair}` : ''}`}>
                    <span className="truncate font-mono text-[11px]" title={l.sub.codicePrezzarioTarget}>{l.sub.codicePrezzarioTarget || 'NVP'}</span>
                    <span className="truncate" title={l.sub.nvpDetails ? nvpText(l.sub.nvpDetails, l.sub.descrizionePrezzarioTarget) : l.sub.descrizionePrezzarioTarget}>
                      {l.sub.nvpDetails ? nvpText(l.sub.nvpDetails, l.sub.descrizionePrezzarioTarget) : l.sub.descrizionePrezzarioTarget}
                    </span>
                    <input
                      aria-label={`Quantità di ${l.sub.codicePrezzarioTarget || 'NVP'}`} inputMode="decimal" value={l.q}
                      onChange={e => setLine(l.key, { q: e.target.value })}
                      className={`h-7 w-full rounded border bg-white px-1.5 text-right font-mono tabular-nums outline-none focus:border-[#0F3460] dark:bg-white/5 dark:focus:border-sky-400 ${lineQty(l) > 0 ? hair : 'border-red-400'}`}
                    />
                    <span className={muted}>{l.sub.unidade}</span>
                    <span className={`text-right font-mono tabular-nums ${muted}`}>{fmt(l.sub.valoreUnitario)}</span>
                    <span className="text-right font-mono tabular-nums">{fmt(l.sub.valoreUnitario * (lineQty(l) || 0))}</span>
                    <span className="flex justify-end gap-0.5">
                      {l.sub.nvpDetails && (
                        <button onClick={() => setNvpEdit({ key: l.key })} aria-label="Modifica NVP" title="Modifica l’analisi della NVP" className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"><Pencil size={13} /></button>
                      )}
                      <button onClick={() => setLines(ls => ls.filter(x => x.key !== l.key))} aria-label={`Rimuovi ${l.sub.codicePrezzarioTarget || 'NVP'}`} title="Togli questa voce dall’elemento" className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><X size={14} /></button>
                    </span>
                  </div>
                ))}
                <div className={`flex items-baseline justify-between border-t px-3 py-2 text-[12px] ${hair}`}>
                  <span className={muted}>{edit ? 'Prezzo del gruppo per unità' : `Prezzo dell’elemento${qty > 0 ? ` · totale per ${quantita} ${effUm}` : ''}`}</span>
                  <span className="font-mono tabular-nums">
                    {eur(unit)}{!edit && qty > 0 && <span className="ml-3 font-medium" style={{ color: moduleTheme.accent }}>{eur(unit * qty)}</span>}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Aggiungi una voce */}
          <section>
            <div className="mb-2 flex items-center gap-3">
              <div className="text-[12px] font-medium">Aggiungi una voce</div>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-white/10" role="tablist" aria-label="Tipo di voce">
                {([['prezzario', 'Voce di prezzario'], ['nvp', 'Nuova voce prezzo (NVP)']] as const).map(([id, text]) => (
                  <button
                    key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${tab === id ? 'bg-slate-200 text-slate-900 dark:bg-white/15 dark:text-white' : `${muted} hover:text-slate-900 dark:hover:text-white`}`}
                  >{text}</button>
                ))}
              </div>
            </div>
            {tab === 'prezzario' ? (
              <VocePicker selected={null} onSelect={v => setLines(ls => [...ls, mk(subFromChoice(v))])} />
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-dashed border-slate-300 px-4 py-3 dark:border-white/10">
                <p className={`flex-1 text-[12px] ${muted}`}>Configura l’analisi del nuovo prezzo: materiali, manodopera, noleggi, spese generali e utili.</p>
                <button onClick={() => setNvpEdit({ key: null })} className={ghostBtn}>Configura NVP</button>
              </div>
            )}
          </section>

          {/* Posizione nel computo (solo per un elemento nuovo: per uno esistente c'è "Cambia posizione") */}
          {!edit && (
            <section>
              <div className={`mb-1.5 text-[11px] ${muted}`}>Dove inserirla</div>
              <LevelFields levels={levels} pos={pos} onChange={(id, v) => setPos(p => ({ ...p, [id]: v }))} results={results} alternative={state.settings?.alternative} idPrefix="ins" />
              <p className={`mt-1.5 text-[11px] ${muted}`}>Scegli un valore esistente o scrivine uno nuovo per creare il livello.</p>
            </section>
          )}
        </div>

        {edit && saveAs ? (
          <div className={`shrink-0 space-y-3 border-t px-5 py-3 ${hair}`}>
            <p className={`text-[12px] ${muted}`}>Solo questo elemento passa a un gruppo diverso, con le voci che hai scelto. Gli altri non cambiano. Cambia la descrizione o il codice per distinguerlo.</p>
            <div className="grid grid-cols-[160px_minmax(0,1fr)] gap-3">
              <div>
                <label htmlFor="sa-code" className={label}>Codice</label>
                <input id="sa-code" value={saveAs.code} onChange={e => setSaveAs({ ...saveAs, code: e.target.value })} className={`${field} font-mono ${saveAsCodeTaken ? 'border-red-400' : ''}`} />
              </div>
              <div>
                <label htmlFor="sa-name" className={label}>Descrizione</label>
                <input id="sa-name" value={saveAs.name} onChange={e => setSaveAs({ ...saveAs, name: e.target.value })} className={field} />
              </div>
            </div>
            {saveAsCodeTaken && <p className="text-[11px] text-red-600 dark:text-red-400">Esiste già un gruppo con questo codice e questa descrizione: cambiane uno.</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setSaveAs(null)} className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10">Indietro</button>
              <button
                onClick={handleSaveAs} disabled={!linesOk || !saveAs.name.trim() || saveAsCodeTaken}
                className="h-9 rounded-lg border border-transparent px-5 text-[12px] font-medium text-white transition-colors enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20"
                style={{ backgroundColor: moduleTheme.primary }}
              >Salva come nuovo gruppo</button>
            </div>
          </div>
        ) : (
        <div className={`flex shrink-0 items-center justify-end gap-2 border-t px-5 py-3 ${hair}`}>
          <button onClick={onClose} className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10">
            Annulla
          </button>
          {edit && (
            <button onClick={startSaveAs} disabled={!linesOk} title="Mantieni gli altri gruppi come sono e salva questo elemento come gruppo diverso" className={`${ghostBtn} h-9 px-4 disabled:opacity-40`}>
              Salva come…
            </button>
          )}
          <button
            onClick={handleOk} disabled={!ready}
            title={ready ? undefined : edit ? 'Serve almeno una voce, con quantità maggiori di zero' : 'Servono almeno una voce, una descrizione e quantità maggiori di zero'}
            className="h-9 rounded-lg border border-transparent px-6 text-[12px] font-medium text-white transition-colors enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20"
            style={{ backgroundColor: moduleTheme.primary }}
          >{edit ? (members.length > 1 ? `Aggiorna ${members.length} elementi` : 'Aggiorna') : 'OK'}</button>
        </div>
        )}
      </motion.div>
    </div>
  );
}
