import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Trash2, Plus, X, Library } from 'lucide-react';
import { computeNvp, noleggiRows, type NvpDetails, type NvpRow, type VoceChoice } from '../services/pricing';
import { useApp } from '../context/AppContext';
import { useCme } from '../context/CmeContext';
import { fmt } from '../lib/format';
import { VocePickerDialog } from './VocePickerDialog';

interface Material {
  id: string;
  descrizione: string;
  um: string;
  quantita: number;
  prezzoUnitario: number;
}

/** Dati minimi dell'elemento (o gruppo di elementi) mostrati nell'intestazione del modale */
export interface NvpElementoInfo {
  descricao?: string;
  descrizioneElemento?: string;
  edificio: string;
  livello: string;
}

interface NvpBuilderProps {
  elemento: NvpElementoInfo;
  initialNvpDetails?: Partial<NvpDetails> | null;
  onConfirm: (valoreUnitario: number, originePrezzo: string, nvpDetails: NvpDetails | null) => void;
  onSkip: () => void;
  /** Se presente, mostra "Salta tutto": salta anche tutte le NVP rimanenti */
  onSkipAll?: () => void;
}

// Analisi di una nuova voce prezzo ("scheda di analisi"): editor a sinistra, composizione del costo a destra.
// Stile Ledger del modulo: neutri, filetti sottili, numeri in mono; l'accento solo sul totale finale.
const hair = 'border-slate-200 dark:border-white/10';
const muted = 'text-slate-500 dark:text-slate-400';
const cell = 'h-8 w-full min-w-0 rounded px-1.5 bg-transparent text-[12px] text-slate-900 dark:text-white outline-none transition-colors hover:bg-slate-100 dark:hover:bg-white/5 focus:bg-slate-100 dark:focus:bg-white/10 focus-visible:ring-1 focus-visible:ring-[#0F3460] dark:focus-visible:ring-sky-400';
const num = `${cell} text-right font-mono tabular-nums`;
const iconBtn = 'inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F3460] dark:focus-visible:ring-sky-400';
const linkBtn = `inline-flex items-center gap-1.5 rounded text-[12px] ${muted} transition-colors hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F3460] dark:focus-visible:ring-sky-400`;
const hairStrong = 'border-slate-300 dark:border-white/10';
const COLS = 'grid-cols-[minmax(0,1fr)_52px_72px_92px_92px_64px]';

export function NvpBuilderModal({ elemento, initialNvpDetails, onConfirm, onSkip, onSkipAll }: NvpBuilderProps) {
  const { moduleTheme } = useApp();
  // percentuali predefinite del computo (Impostazioni computo)
  const defaults = useCme().state.settings?.spese;
  const [materiali, setMateriali] = useState<Material[]>(initialNvpDetails?.materiali || [
    { id: '1', descrizione: elemento.descricao || elemento.descrizioneElemento || '', um: 'cad', quantita: 1, prezzoUnitario: 0 }
  ]);
  const [scontoPercentuale, setScontoPercentuale] = useState(initialNvpDetails?.scontoPercentuale ?? 0);
  const [manoDOpera, setManoDOpera] = useState<NvpRow[]>(initialNvpDetails?.manoDOpera || []);
  const [noleggi, setNoleggi] = useState<NvpRow[]>(() => noleggiRows(initialNvpDetails));
  const [picker, setPicker] = useState<{ section: 'mo' | 'nol'; rowId: string | null } | null>(null);
  const [trasportiPercentuale, setTrasportiPercentuale] = useState(initialNvpDetails?.trasportiPercentuale ?? defaults?.trasporti ?? 3);
  const [speseGeneraliPercentuale, setSpeseGeneraliPercentuale] = useState(initialNvpDetails?.speseGeneraliPercentuale ?? defaults?.speseGenerali ?? 15);
  const [utiliPercentuale, setUtiliPercentuale] = useState(initialNvpDetails?.utiliPercentuale ?? defaults?.utili ?? 10);
  const [fonte, setFonte] = useState(initialNvpDetails?.fonte || '');
  const [descrizione, setDescrizione] = useState(initialNvpDetails?.descrizione || '');

  // Calcoli: stessa formula condivisa con Analisi Prezzi (services/pricing.ts)
  const { totaleA, totaleScontato, totaleB, totaleC, totaleD, totaleE, totaleF, totaleG, totaleFinale } = useMemo(
    () => computeNvp({ materiali, scontoPercentuale, manoDOpera, noleggi, trasportiPercentuale, speseGeneraliPercentuale, utiliPercentuale }),
    [materiali, scontoPercentuale, manoDOpera, noleggi, trasportiPercentuale, speseGeneraliPercentuale, utiliPercentuale],
  );

  const nome = elemento.descricao || elemento.descrizioneElemento || '';
  const updMat = (id: string, patch: Partial<Material>) => setMateriali(m => m.map(x => x.id === id ? { ...x, ...patch } : x));
  const pct = (v: number) => (totaleFinale > 0 ? Math.min(100, Math.max(0, (v / totaleFinale) * 100)) : 0);

  const rail: { l: string; label: string; v: number; bar: boolean }[] = [
    { l: 'A', label: 'Materiali', v: totaleScontato, bar: true },
    { l: 'B', label: "Mano d'opera", v: totaleB, bar: true },
    { l: 'C', label: 'Noleggi', v: totaleC, bar: true },
    { l: 'D', label: 'Trasporti', v: totaleD, bar: true },
  ];
  const rail2: { l: string; label: string; v: number }[] = [
    { l: 'F', label: 'Spese generali', v: totaleF },
    { l: 'G', label: 'Utili', v: totaleG },
  ];

  const confirm = () => onConfirm(
    totaleFinale, fonte || 'Analisi Prezzo NVP',
    { materiali, scontoPercentuale, manoDOpera, noleggi, trasportiPercentuale, speseGeneraliPercentuale, utiliPercentuale, fonte, descrizione: descrizione.trim() || undefined },
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: 'easeOut' }}
        role="dialog" aria-modal="true" aria-label="Analisi nuovo prezzo"
        className={`my-auto flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-xl border bg-white text-slate-900 shadow-xl dark:bg-[#0E1522] dark:text-white dark:shadow-none ${hair}`}
      >
        {/* Intestazione */}
        <div className={`flex shrink-0 items-start gap-3 border-b px-6 py-4 ${hair}`}>
          <div className="min-w-0 flex-1">
            <div className={`text-[11px] ${muted}`}>Nuova voce prezzo</div>
            <h3 className="truncate text-[16px] font-medium text-slate-900 dark:text-white">{nome}</h3>
            <p className={`mt-0.5 font-mono text-[11px] ${muted}`}>NVP · {elemento.edificio} / {elemento.livello}</p>
          </div>
          <button onClick={onSkip} aria-label="Chiudi" className={iconBtn}><X size={18} strokeWidth={1.5} /></button>
        </div>

        {/* Corpo: editor + composizione del costo */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_300px] lg:overflow-hidden">
          <div className="custom-scrollbar space-y-6 px-6 py-5 lg:overflow-y-auto">
            {/* Descrizione della voce: testo della voce nel computo, nell'elenco prezzi e negli export */}
            <section>
              <label htmlFor="nvp-descrizione" className={`mb-1.5 block text-[11px] ${muted}`}>Descrizione della voce</label>
              <textarea
                id="nvp-descrizione" value={descrizione} onChange={e => setDescrizione(e.target.value)} rows={3}
                placeholder="Descrivi la voce come in un prezzario, per esempio: Fornitura e posa in opera di … comprensiva di …"
                className={`w-full resize-y rounded-lg border bg-white px-3 py-2 text-[13px] leading-relaxed outline-none transition-colors placeholder:text-slate-400 focus:border-[#0F3460] dark:bg-white/5 dark:placeholder:text-slate-500 dark:focus:border-sky-400 ${hairStrong}`}
              />
              <p className={`mt-1 text-[11px] ${muted}`}>Compare come testo della voce nel computo e negli export. Se la lasci vuota si usa il nome dell'elemento.</p>
            </section>

            {/* A. Materiali */}
            <section>
              <SectionHead l="A" title="Materiali" value={totaleA} />
              <div className={`grid ${COLS} items-center gap-2 py-1.5 text-[11px] ${muted}`}>
                <span>Descrizione</span><span>UM</span><span className="text-right">Quantità</span><span className="text-right">Prezzo</span><span className="text-right">Importo</span><span />
              </div>
              {materiali.map(mat => (
                <div key={mat.id} className={`grid ${COLS} items-center gap-2 border-b ${hair}`}>
                  <input type="text" value={mat.descrizione} onChange={e => updMat(mat.id, { descrizione: e.target.value })} aria-label="Descrizione materiale" className={cell} />
                  <input type="text" value={mat.um} onChange={e => updMat(mat.id, { um: e.target.value })} aria-label="Unità di misura" className={cell} />
                  <input type="number" step="0.01" value={mat.quantita || ''} onChange={e => updMat(mat.id, { quantita: parseFloat(e.target.value) || 0 })} aria-label="Quantità" className={num} />
                  <input type="number" step="0.01" value={mat.prezzoUnitario || ''} onChange={e => updMat(mat.id, { prezzoUnitario: parseFloat(e.target.value) || 0 })} aria-label="Prezzo unitario" className={num} />
                  <span className="px-1.5 text-right font-mono text-[12px] tabular-nums">{fmt(mat.quantita * mat.prezzoUnitario)}</span>
                  <span className="flex justify-end">
                    <button onClick={() => setMateriali(m => m.filter(x => x.id !== mat.id))} aria-label="Rimuovi materiale" className={`${iconBtn} hover:!text-red-500`}><Trash2 size={14} strokeWidth={1.5} /></button>
                  </span>
                </div>
              ))}
              <div className="mt-2 flex items-center justify-between gap-3">
                <button onClick={() => setMateriali(m => [...m, { id: Date.now().toString(), descrizione: '', um: 'cad', quantita: 1, prezzoUnitario: 0 }])} className={linkBtn}>
                  <Plus size={14} strokeWidth={1.5} /> Aggiungi materiale
                </button>
                <div className={`flex items-center gap-2 text-[12px] ${muted}`}>
                  <label htmlFor="nvp-sconto">Sconto</label>
                  <input id="nvp-sconto" type="number" step="0.01" value={scontoPercentuale || ''} onChange={e => setScontoPercentuale(parseFloat(e.target.value) || 0)} className={`${num} !w-16`} />
                  <span>%</span>
                  <span className="pl-2">Scontato</span>
                  <span className="w-[92px] text-right font-mono tabular-nums text-slate-900 dark:text-white">{fmt(totaleScontato)}</span>
                </div>
              </div>
            </section>

            {/* B. Mano d'opera */}
            <section>
              <SectionHead l="B" title="Mano d'opera" value={totaleB} />
              <PriceRows rows={manoDOpera} setRows={setManoDOpera} defaultUm="ora" onPick={rowId => setPicker({ section: 'mo', rowId })} />
            </section>

            {/* C. Noleggi */}
            <section>
              <SectionHead l="C" title="Noleggi" value={totaleC} />
              <PriceRows rows={noleggi} setRows={setNoleggi} defaultUm="ora" onPick={rowId => setPicker({ section: 'nol', rowId })} />
            </section>

            {/* D, F, G. Maggiorazioni */}
            <section>
              <div className={`flex items-baseline gap-2 border-b pb-1.5 ${hairStrong}`}>
                <span className="w-3" />
                <h4 className="flex-1 text-[13px] font-medium text-slate-900 dark:text-white">Maggiorazioni</h4>
              </div>
              <PctRow l="D" label="Trasporti, % di A" value={trasportiPercentuale} set={setTrasportiPercentuale} amount={totaleD} />
              <PctRow l="F" label="Spese generali, % di E" value={speseGeneraliPercentuale} set={setSpeseGeneraliPercentuale} amount={totaleF} />
              <PctRow l="G" label="Utili d'impresa, % di E + F" value={utiliPercentuale} set={setUtiliPercentuale} amount={totaleG} />
            </section>

            <section>
              <label htmlFor="nvp-fonte" className={`mb-1.5 block text-[11px] ${muted}`}>Fonte / riferimento</label>
              <input
                id="nvp-fonte" type="text" value={fonte} onChange={e => setFonte(e.target.value)} placeholder="Preventivo fornitore, listino, analisi precedente"
                className={`h-9 w-full rounded-lg border bg-white px-3 text-[13px] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0F3460] dark:bg-white/5 dark:placeholder:text-slate-500 dark:focus:border-sky-400 ${hairStrong}`}
              />
            </section>
          </div>

          {/* Composizione del costo (sempre visibile su schermi larghi) */}
          <aside className={`custom-scrollbar border-t bg-slate-50 px-5 py-5 dark:bg-[#0B1018] lg:overflow-y-auto lg:border-l lg:border-t-0 ${hair}`}>
            <div className={`mb-2 text-[11px] ${muted}`}>Composizione del costo</div>
            {rail.map(r => (
              <div key={r.l} className="py-1">
                <div className="grid grid-cols-[14px_1fr_auto] items-center gap-1.5 text-[12px]">
                  <span className={`font-mono text-[11px] ${muted}`}>{r.l}</span>
                  <span>{r.label}</span>
                  <span className={`font-mono tabular-nums ${r.v === 0 ? 'text-slate-400 dark:text-slate-500' : ''}`}>{fmt(r.v)}</span>
                </div>
                <div className="ml-5 mt-1 h-[3px] rounded-full bg-slate-200 dark:bg-white/10"><div className="h-[3px] rounded-full bg-slate-500 dark:bg-slate-400 transition-[width] duration-200" style={{ width: `${pct(r.v)}%` }} /></div>
              </div>
            ))}
            <div className="mt-2 border-t border-slate-300 pt-0.5 dark:border-white/20"><div className="grid grid-cols-[14px_1fr_auto] items-center gap-1.5 border-t border-slate-300 pt-1.5 text-[12px] dark:border-white/20">
              <span className={`font-mono text-[11px] ${muted}`}>E</span><span className={muted}>Totale del costo</span><span className="font-mono tabular-nums">{fmt(totaleE)}</span>
            </div></div>
            {rail2.map(r => (
              <div key={r.l} className="py-1">
                <div className="grid grid-cols-[14px_1fr_auto] items-center gap-1.5 text-[12px]">
                  <span className={`font-mono text-[11px] ${muted}`}>{r.l}</span><span>{r.label}</span><span className="font-mono tabular-nums">{fmt(r.v)}</span>
                </div>
                <div className="ml-5 mt-1 h-[3px] rounded-full bg-slate-200 dark:bg-white/10"><div className="h-[3px] rounded-full bg-slate-500 dark:bg-slate-400 transition-[width] duration-200" style={{ width: `${pct(r.v)}%` }} /></div>
              </div>
            ))}
            <div className="mt-3 border-t border-slate-300 pt-0.5 dark:border-white/20"><div className="border-t border-slate-300 pt-2 dark:border-white/20">
              <div className={`text-[11px] ${muted}`}>Totale finale</div>
              <div className="font-mono text-[24px] font-medium leading-tight tabular-nums" style={{ color: moduleTheme.accent }}>€ {fmt(totaleFinale)}</div>
            </div></div>

            <div className={`mt-5 border-t pt-3 ${hair}`}>
              <div className={`mb-1.5 text-[11px] ${muted}`}>Nel computo</div>
              <p className="line-clamp-4 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">↳ {descrizione.trim() || nome || '—'}</p>
            </div>
          </aside>
        </div>

        {/* Azioni */}
        <div className={`flex shrink-0 items-center gap-2 border-t px-6 py-3 ${hair}`}>
          {onSkipAll && (
            <button onClick={onSkipAll} title="Salta questa e tutte le NVP successive" className={`${linkBtn} px-1 py-1`}>Salta tutto</button>
          )}
          <span className="flex-1" />
          <button
            onClick={onSkip}
            className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3460] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:focus-visible:ring-sky-400"
          >Salta</button>
          <button
            onClick={confirm}
            className="h-9 rounded-lg border border-transparent px-5 text-[12px] font-medium text-white transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F3460] dark:border-white/20 dark:focus-visible:ring-sky-400 dark:focus-visible:ring-offset-[#0E1522]"
            style={{ backgroundColor: moduleTheme.primary }}
          >Conferma NVP</button>
        </div>
      </motion.div>

      {picker && (
        <VocePickerDialog
          title={picker.section === 'mo' ? "Seleziona mano d'opera dal prezzario" : 'Seleziona noleggio dal prezzario'}
          onClose={() => setPicker(null)}
          onPick={(v: VoceChoice) => {
            const patch = { descrizione: v.descrizione, um: v.um, prezzoUnitario: v.valore, codice: v.codice, prezzario: v.prezzarioNome };
            const setter = picker.section === 'mo' ? setManoDOpera : setNoleggi;
            setter(rows => picker.rowId
              ? rows.map(r => r.id === picker.rowId ? { ...r, ...patch } : r)
              : [...rows, { id: Date.now().toString(), quantita: 1, ...patch }]);
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}

function SectionHead({ l, title, value }: { l: string; title: string; value: number }) {
  return (
  <div className={`flex items-baseline gap-2 border-b pb-1.5 ${hairStrong}`}>
    <span className={`w-3 font-mono text-[11px] ${muted}`}>{l}</span>
    <h4 className="flex-1 text-[13px] font-medium text-slate-900 dark:text-white">{title}</h4>
    <span className={`font-mono text-[12px] tabular-nums ${value === 0 ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>{fmt(value)}</span>
  </div>
  );
}

function PctRow({ l, label, value, set, amount }: { l: string; label: string; value: number; set: (n: number) => void; amount: number }) {
  return (
  <div className={`flex h-9 items-center gap-2 border-b ${hair}`}>
    <span className={`w-3 font-mono text-[11px] ${muted}`}>{l}</span>
    <span className={`flex-1 text-[12px] ${muted}`}>{label}</span>
    <input type="number" step="0.01" value={value || ''} onChange={e => set(parseFloat(e.target.value) || 0)} aria-label={`${label} in percentuale`} className={`${num} !w-16`} />
    <span className={`w-6 text-[12px] ${muted}`}>%</span>
    <span className="w-[92px] text-right font-mono text-[12px] tabular-nums text-slate-900 dark:text-white">{fmt(amount)}</span>
  </div>
  );
}

// Righe di costo (manodopera / noleggi): selezione dal prezzario oppure inserimento manuale.
function PriceRows({ rows, setRows, defaultUm, onPick }: {
  rows: NvpRow[];
  setRows: React.Dispatch<React.SetStateAction<NvpRow[]>>;
  defaultUm: string;
  onPick: (rowId: string | null) => void;
}) {
  const upd = (id: string, patch: Partial<NvpRow>) => setRows(rs => rs.map(r => r.id === id ? { ...r, ...patch } : r));
  // Modificando a mano descrizione/UM/prezzo la riga non è più "dal prezzario"
  const manual = { codice: undefined, prezzario: undefined };
  return (
    <div>
      {rows.length > 0 && (
        <div className={`grid ${COLS} items-center gap-2 py-1.5 text-[11px] ${muted}`}>
          <span>Descrizione</span><span>UM</span><span className="text-right">Quantità</span><span className="text-right">Prezzo</span><span className="text-right">Importo</span><span />
        </div>
      )}
      {rows.map(row => (
        <div key={row.id} className={`border-b ${hair}`}>
          <div className={`grid ${COLS} items-center gap-2`}>
            <input type="text" value={row.descrizione} onChange={e => upd(row.id, { descrizione: e.target.value, ...manual })} aria-label="Descrizione" className={cell} />
            <input type="text" value={row.um} onChange={e => upd(row.id, { um: e.target.value, ...manual })} aria-label="Unità di misura" className={cell} />
            <input type="number" step="0.01" value={row.quantita || ''} onChange={e => upd(row.id, { quantita: parseFloat(e.target.value) || 0 })} aria-label="Quantità" className={num} />
            <input type="number" step="0.01" value={row.prezzoUnitario || ''} onChange={e => upd(row.id, { prezzoUnitario: parseFloat(e.target.value) || 0, ...manual })} aria-label="Prezzo unitario" className={num} />
            <span className="px-1.5 text-right font-mono text-[12px] tabular-nums">{fmt(row.quantita * row.prezzoUnitario)}</span>
            <span className="flex justify-end">
              <button onClick={() => onPick(row.id)} aria-label="Scegli dal prezzario" title="Scegli dal prezzario" className={iconBtn}><Library size={14} strokeWidth={1.5} /></button>
              <button onClick={() => setRows(rs => rs.filter(x => x.id !== row.id))} aria-label="Rimuovi riga" title="Rimuovi" className={`${iconBtn} hover:!text-red-500`}><Trash2 size={14} strokeWidth={1.5} /></button>
            </span>
          </div>
          {row.codice && (
            <p className={`px-1.5 pb-1.5 text-[11px] ${muted}`}>
              Da prezzario: <span className="font-mono">{row.codice}</span> · {row.prezzario}
            </p>
          )}
        </div>
      ))}
      <div className="mt-2 flex gap-5">
        <button onClick={() => onPick(null)} className={linkBtn}><Library size={14} strokeWidth={1.5} /> Aggiungi dal prezzario</button>
        <button onClick={() => setRows(rs => [...rs, { id: Date.now().toString(), descrizione: '', um: defaultUm, quantita: 1, prezzoUnitario: 0 }])} className={linkBtn}>
          <Plus size={14} strokeWidth={1.5} /> Aggiungi manuale
        </button>
      </div>
    </div>
  );
}
