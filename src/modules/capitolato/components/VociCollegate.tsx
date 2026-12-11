import React, { useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useCapitolato } from '../context/CapitolatoContext';
import { ElementVoce, impostaStato, vociDellElemento } from '../services/prezzariLink';

interface Props {
  elementId?: string;
  termini: string[];
  onTerminiChange: (t: string[]) => void;
}

const INPUT =
  'w-full bg-transparent border border-black/15 dark:border-white/15 rounded-lg px-3 py-2 text-[13px] outline-none placeholder:text-black/30 dark:placeholder:text-white/30 focus:border-black/50 dark:focus:border-white/50 transition-colors';

export function VociCollegate({ elementId, termini, onTerminiChange }: Props) {
  const { supabase, showToast } = useCapitolato();
  const [voci, setVoci] = useState<ElementVoce[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRejected, setShowRejected] = useState(false);

  useEffect(() => {
    if (!elementId) return;
    setLoading(true);
    vociDellElemento(supabase, elementId)
      .then(setVoci)
      .catch(() => setVoci([]))
      .finally(() => setLoading(false));
  }, [elementId, supabase]);

  const set = async (v: ElementVoce, stato: ElementVoce['stato']) => {
    try {
      await impostaStato(supabase, [v.id], stato);
      setVoci((prev) => prev.map((x) => (x.id === v.id ? { ...x, stato } : x)));
    } catch (e) {
      showToast('Operazione non riuscita: ' + (e as Error).message, 'error');
    }
  };

  const visible = voci.filter((v) => showRejected || v.stato !== 'rifiutata');
  const byPrezzario = useMemo(() => {
    const m = new Map<string, ElementVoce[]>();
    for (const v of visible) m.set(v.prezzario_nome, [...(m.get(v.prezzario_nome) ?? []), v]);
    return [...m.entries()];
  }, [visible]);
  const rejected = voci.filter((v) => v.stato === 'rifiutata').length;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="block text-[12px] text-black/55 dark:text-white/55">
          Termini di ricerca (uno per riga)
        </label>
        <textarea
          rows={Math.max(3, termini.length + 1)}
          value={termini.join('\n')}
          onChange={(e) => onTerminiChange(e.target.value.split('\n'))}
          placeholder={'passerell\ncanale portacavi'}
          className={`${INPUT} resize-none font-mono text-[12px]`}
        />
        <p className="text-[12px] text-black/50 dark:text-white/50">
          Ogni riga è un termine: le parole (o radici) devono comparire tutte nella descrizione della voce; le righe sono
          alternative. Una parola preceduta da «-» viene esclusa. La verifica dei prezzari usa questi termini.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[12px] text-black/55 dark:text-white/55 tabular-nums">
            {loading ? 'Caricamento…' : `${visible.length} voci collegate${rejected ? ` · ${rejected} rifiutate` : ''}`}
          </p>
          {rejected > 0 && (
            <button onClick={() => setShowRejected((s) => !s)} className="text-[12px] underline text-black/55 dark:text-white/55">
              {showRejected ? 'Nascondi rifiutate' : 'Mostra rifiutate'}
            </button>
          )}
        </div>
        {!elementId && <p className="text-[13px] text-black/45 dark:text-white/45">Salva l'elemento per vedere le voci collegate.</p>}
        {elementId && !loading && voci.length === 0 && (
          <p className="text-[13px] text-black/45 dark:text-white/45">Nessuna voce ancora. Avvia «Verifica prezzari» dalla libreria.</p>
        )}
        <div className="space-y-4 max-h-[420px] overflow-y-auto">
          {byPrezzario.map(([nome, items]) => (
            <div key={nome}>
              <p className="text-[12px] font-medium mb-1">
                {nome} <span className="text-black/40 dark:text-white/40 tabular-nums">{items.length}</span>
              </p>
              <div className="rounded-lg border border-black/10 dark:border-white/10 divide-y divide-black/10 dark:divide-white/10">
                {items.map((v) => (
                  <div key={v.id} className={`px-3 py-2 flex items-start gap-3 ${v.stato === 'rifiutata' ? 'opacity-45' : ''}`}>
                    <span className="w-36 shrink-0 font-mono text-[12px] tabular-nums">{v.codice}</span>
                    <span className="flex-1 min-w-0 text-[12px] text-black/70 dark:text-white/70 line-clamp-2" title={v.descrizione}>{v.descrizione}</span>
                    {v.ia_esito && (
                      <span
                        title={v.ia_nota ?? ''}
                        className={`shrink-0 h-5 px-1.5 rounded text-[11px] leading-5 ${
                          v.ia_esito === 'si' ? 'bg-green-600/15 text-green-700 dark:text-green-400' : v.ia_esito === 'forse' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400' : 'bg-red-600/15 text-red-700 dark:text-red-400'
                        }`}
                      >
                        IA: {v.ia_esito === 'si' ? 'sì' : v.ia_esito === 'forse' ? 'forse' : 'no'}
                      </span>
                    )}
                    <span className="w-8 shrink-0 text-[12px] text-black/45 dark:text-white/45">{v.um}</span>
                    <button
                      onClick={() => set(v, v.stato === 'confermata' ? 'proposta' : 'confermata')}
                      aria-label="Conferma voce"
                      title="Conferma"
                      className={`p-1 rounded ${v.stato === 'confermata' ? 'text-green-600' : 'text-black/30 dark:text-white/30 hover:text-green-600'}`}
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => set(v, v.stato === 'rifiutata' ? 'proposta' : 'rifiutata')}
                      aria-label="Rifiuta voce"
                      title={v.stato === 'rifiutata' ? 'Ripristina' : 'Rifiuta'}
                      className="p-1 rounded text-black/30 dark:text-white/30 hover:text-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
