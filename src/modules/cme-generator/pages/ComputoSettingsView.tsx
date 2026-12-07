// Impostazioni del computo metrico: dati di testata (nome, committente, descrizione),
// percentuali predefinite delle NVP e alternative ammesse per ogni livello della gerarchia.
// I dati di testata finiscono nell'XPWE letto da PriMus (Oggetto e Committente).
import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCme } from '../context/CmeContext';
import { MODELLO_ID } from '../lib/hierarchy';
import type { ComputoSettings } from '../types';

const hair = 'border-slate-200 dark:border-white/10';
const muted = 'text-slate-500 dark:text-slate-400';
const field = 'h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#0F3460] dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky-400';
const lab = `mb-1.5 block text-[11px] ${muted}`;

export const DEFAULT_SPESE = { trasporti: 3, speseGenerali: 15, utili: 10 };

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className={`border-t pt-6 ${hair}`}>
      <h2 className="text-[14px] font-medium">{title}</h2>
      {hint && <p className={`mt-1 mb-4 max-w-xl text-[12px] leading-relaxed ${muted}`}>{hint}</p>}
      {!hint && <div className="mb-4" />}
      {children}
    </section>
  );
}

// Elenco di valori ammessi per un livello: si aggiungono con Invio o virgola
function Alternatives({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const add = (raw: string) => {
    const items = raw.split(',').map(s => s.trim()).filter(Boolean);
    if (items.length === 0) return;
    onChange([...values, ...items.filter(i => !values.includes(i))]);
    setDraft('');
  };
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] items-start gap-3 py-2">
      <div className="pt-2 text-[12px] font-medium">{label}</div>
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          {values.map(v => (
            <span key={v} className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 py-0.5 pl-2 pr-1 text-[12px] dark:border-white/15 dark:bg-white/5">
              {v}
              <button onClick={() => onChange(values.filter(x => x !== v))} aria-label={`Rimuovi ${v}`} className="rounded p-0.5 text-slate-400 hover:text-slate-800 dark:hover:text-white">
                <X size={12} strokeWidth={1.75} />
              </button>
            </span>
          ))}
          <input
            value={draft} onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(draft); } }}
            onBlur={() => add(draft)}
            aria-label={`Aggiungi alternativa per ${label}`}
            placeholder={values.length ? 'Aggiungi…' : 'Per esempio: Edificio A, Edificio B'}
            className="h-8 min-w-[160px] flex-1 bg-transparent px-1 text-[13px] outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>
    </div>
  );
}

export function ComputoSettingsView({ onDone }: { onDone: () => void }) {
  const { moduleTheme } = useApp();
  const { state, dispatch, hierarchy } = useCme();
  const s: ComputoSettings = state.settings ?? {};
  const spese = { ...DEFAULT_SPESE, ...(s.spese ?? {}) };
  const update = (patch: Partial<ComputoSettings>) => dispatch({ type: 'SET_SETTINGS', payload: { ...s, ...patch } });
  const levels = hierarchy.filter(h => h.id !== MODELLO_ID);
  const nWbs = hierarchy.filter(h => h.id.startsWith('wbs')).length;

  const setSpesa = (key: keyof typeof DEFAULT_SPESE, raw: string) => {
    const n = Math.min(100, Math.max(0, parseFloat(raw.replace(',', '.')) || 0));
    update({ spese: { ...spese, [key]: n } });
  };

  const pct: [keyof typeof DEFAULT_SPESE, string, string][] = [
    ['trasporti', 'Trasporti', '% di A, materiali'],
    ['speseGenerali', 'Spese generali', '% di E'],
    ['utili', 'Utili d’impresa', '% di E + F'],
  ];

  return (
    <div className="flex-1 overflow-auto bg-white dark:bg-[#0B1018]">
      <div className="mx-auto w-full max-w-2xl space-y-7 px-6 py-8">
        <header>
          <h1 className="text-[20px] font-medium">Impostazioni del computo</h1>
          <p className={`mt-1 text-[13px] ${muted}`}>Si compilano una volta sola e valgono per tutto il computo. Puoi cambiarle quando vuoi.</p>
        </header>

        <Section title="Dati del computo" hint="Nome, committente e descrizione compaiono nel file XPWE e vengono letti da PriMus.">
          <div className="space-y-4">
            <div>
              <label htmlFor="cs-nome" className={lab}>Nome del computo</label>
              <input id="cs-nome" value={state.projectName ?? ''} onChange={e => dispatch({ type: 'RENAME_PROJECT', payload: e.target.value })} placeholder="Nuovo computo" className={field} />
            </div>
            <div>
              <label htmlFor="cs-comm" className={lab}>Committente</label>
              <input id="cs-comm" value={s.committente ?? ''} onChange={e => update({ committente: e.target.value })} placeholder="Per esempio: Comune di Milano" className={field} />
            </div>
            <div>
              <label htmlFor="cs-desc" className={lab}>Descrizione dell’opera</label>
              <textarea id="cs-desc" rows={3} value={s.descrizione ?? ''} onChange={e => update({ descrizione: e.target.value })}
                placeholder="Per esempio: Impianti elettrici e speciali del nuovo edificio per uffici"
                className={`${field} h-auto resize-y py-2 leading-relaxed`} />
            </div>
          </div>
        </Section>

        <Section title="Spese predefinite delle NVP" hint="Ogni nuova voce prezzo parte con queste percentuali. Nella singola NVP si possono comunque modificare.">
          <div className="grid grid-cols-3 gap-3">
            {pct.map(([key, name, note]) => (
              <div key={key}>
                <label htmlFor={`cs-${key}`} className={lab}>{name}</label>
                <div className="relative">
                  <input id={`cs-${key}`} inputMode="decimal" value={spese[key]} onChange={e => setSpesa(key, e.target.value)} className={`${field} pr-8 text-right font-mono tabular-nums`} />
                  <span className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] ${muted}`}>%</span>
                </div>
                <div className={`mt-1 text-[11px] ${muted}`}>{note}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Livelli e alternative" hint="Scegli quanti livelli WBS ha il computo e, se vuoi, elenca i valori ammessi per ciascuno: li ritrovi come suggerimenti quando inserisci una voce.">
          <div className="mb-3 flex items-center gap-3">
            <span className="text-[12px] font-medium">Livelli WBS</span>
            <div className={`inline-flex items-center rounded-lg border ${hair}`}>
              <button aria-label="Meno livelli" disabled={nWbs <= 1} onClick={() => update({ livelliWbs: nWbs - 1 })} className="h-8 w-8 text-[15px] disabled:opacity-30">−</button>
              <span className="w-8 text-center font-mono text-[13px] tabular-nums">{nWbs}</span>
              <button aria-label="Più livelli" disabled={nWbs >= 6} onClick={() => update({ livelliWbs: nWbs + 1 })} className="h-8 w-8 text-[15px] disabled:opacity-30">+</button>
            </div>
          </div>
          <div className={`divide-y ${hair} [&>div]:border-slate-200 dark:[&>div]:border-white/10`}>
            {levels.map(l => (
              <Alternatives
                key={l.id} label={l.label}
                values={s.alternative?.[l.id] ?? []}
                onChange={v => update({ alternative: { ...(s.alternative ?? {}), [l.id]: v } })}
              />
            ))}
          </div>
        </Section>

        <div className={`flex justify-end border-t pt-5 ${hair}`}>
          <button onClick={onDone} className="h-9 rounded-lg px-6 text-[12px] font-medium text-white transition-colors hover:brightness-110" style={{ backgroundColor: moduleTheme.primary }}>
            Continua
          </button>
        </div>
      </div>
    </div>
  );
}
