import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useCapitolato } from '../context/CapitolatoContext';
import { eseguiVerifica, iaDisponibile, trovaDaVerificare, VerificaProgress, VerificaRisultato } from '../services/prezzariLink';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function PrezzariVerifica({ isOpen, onClose, onDone }: Props) {
  const { supabase, moduleTheme } = useCapitolato();
  const [stato, setStato] = useState<{ prezzari: number; elementi: number; coppie: number; senzaTermini: number } | null>(null);
  const [errore, setErrore] = useState('');
  const [running, setRunning] = useState(false);
  const [conIA, setConIA] = useState(true);
  const [progress, setProgress] = useState<VerificaProgress | null>(null);
  const [risultato, setRisultato] = useState<VerificaRisultato | null>(null);

  const carica = async () => {
    setErrore('');
    try {
      const r = await trovaDaVerificare(supabase);
      setStato({ prezzari: r.prezzari.length, elementi: r.elements.length, coppie: r.coppie.length, senzaTermini: r.senzaTermini });
    } catch (e) {
      setErrore((e as Error).message);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setRisultato(null);
      setProgress(null);
      carica();
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  const avvia = async () => {
    setRunning(true);
    setErrore('');
    try {
      const r = await eseguiVerifica(supabase, setProgress, conIA);
      setRisultato(r);
      onDone();
      await carica();
    } catch (e) {
      setErrore((e as Error).message);
    } finally {
      setRunning(false);
    }
  };

  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => !running && onClose()}>
      <div
        role="dialog"
        aria-label="Verifica prezzari"
        className="w-full max-w-xl rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] text-[#141414] dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-12 px-5 flex items-center justify-between border-b border-black/10 dark:border-white/10">
          <h3 className="text-[15px] font-medium">Verifica prezzari</h3>
          <button onClick={onClose} disabled={running} aria-label="Chiudi" className="p-1.5 rounded-md text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white disabled:opacity-40">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-[13px]">
          <p className="text-black/60 dark:text-white/60">
            Cerca nei prezzari caricati le voci compatibili con ogni elemento della libreria. Ogni voce viene salvata
            con il prezzario di provenienza e il suo codice. Ripete solo ciò che è nuovo: prezzari aggiunti o ricaricati,
            elementi nuovi o con termini di ricerca modificati.
          </p>

          {stato && (
            <dl className="grid grid-cols-3 gap-3">
              {[
                ['Prezzari', stato.prezzari],
                ['Elementi', stato.elementi],
                ['Da verificare', stato.coppie],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-lg border border-black/10 dark:border-white/10 px-3 py-2">
                  <dt className="text-[12px] text-black/50 dark:text-white/50">{k}</dt>
                  <dd className="text-[18px] tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {stato && stato.senzaTermini > 0 && (
            <p className="text-[12px] text-black/50 dark:text-white/50">
              {stato.senzaTermini} elementi senza termini di ricerca vengono saltati: aggiungili nella scheda dell'elemento.
            </p>
          )}
          {stato && stato.prezzari === 0 && <p className="text-amber-600">Nessun prezzario caricato nel CME Generator.</p>}
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={conIA} disabled={running} onChange={(e) => setConIA(e.target.checked)} className="mt-0.5" />
            <span>
              Valuta con l'intelligenza artificiale
              <span className="block text-[12px] text-black/50 dark:text-white/50">
                {iaDisponibile()
                  ? "Claude giudica se ogni voce trovata è davvero compatibile (sì / forse / no) e scrive una nota. Le voci «no» vengono tenute come rifiutate. Usa la chiave API dell'app: ha un costo per ogni verifica."
                  : 'Chiave API non configurata (VITE_ANTHROPIC_API_KEY): disattiva per usare solo la ricerca per termini.'}
              </span>
            </span>
          </label>
          {errore && <p className="text-red-600">{errore}</p>}

          {running && progress && (
            <div>
              <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div className="h-full" style={{ width: `${pct}%`, backgroundColor: moduleTheme.accent }} />
              </div>
              <p className="mt-2 text-[12px] text-black/55 dark:text-white/55 tabular-nums truncate">
                {progress.done}/{progress.total} · {progress.label}
              </p>
            </div>
          )}

          {risultato && (
            <div>
              <p className="mb-2">
                Verifica completata: <span className="tabular-nums font-medium">{risultato.nuoveVoci}</span> nuove voci registrate
                {risultato.conIA
                  ? ` (${risultato.compatibili} compatibili, ${risultato.dubbie} dubbie, ${risultato.escluse} escluse dall'IA).`
                  : ' (senza valutazione IA).'}
              </p>
              <div className="max-h-52 overflow-y-auto rounded-lg border border-black/10 dark:border-white/10 divide-y divide-black/10 dark:divide-white/10">
                {risultato.perElemento.map((r) => (
                  <div key={r.titolo} className="px-3 py-1.5 flex justify-between gap-3">
                    <span className="truncate">{r.titolo}</span>
                    <span className="tabular-nums text-black/55 dark:text-white/55 shrink-0">
                      {r.nuove}
                      {r.troncato ? ' (limite 500 raggiunto)' : ''}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[12px] text-black/50 dark:text-white/50">
                Le voci sono proposte: aprendo un elemento puoi confermarle o rifiutarle.
              </p>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-black/10 dark:border-white/10 flex justify-end gap-2">
          <button onClick={onClose} disabled={running} className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 text-[13px] disabled:opacity-40">
            Chiudi
          </button>
          <button
            onClick={avvia}
            disabled={running || !stato || stato.coppie === 0}
            className="h-9 px-4 rounded-lg text-white text-[13px] disabled:opacity-40"
            style={{ backgroundColor: moduleTheme.accent }}
          >
            {running ? 'Verifica in corso…' : stato && stato.coppie === 0 ? 'Tutto aggiornato' : 'Avvia verifica'}
          </button>
        </div>
      </div>
    </div>
  );
}
