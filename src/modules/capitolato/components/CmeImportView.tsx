import { useEffect, useState } from 'react';
import { ArrowLeft, Calculator, Loader2 } from 'lucide-react';
import { listProjects, type CmeProject } from '../../cme-generator/services/projectService';
import { useCapitolato } from '../context/CapitolatoContext';

const dateFmt = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Elenco dei progetti salvati nel CME Generator: l'utente sceglie quale caricare nel nuovo capitolato
export function CmeImportView({ onPick, onBack }: { onPick: (p: Pick<CmeProject, 'id' | 'name'>) => Promise<void>; onBack: () => void }) {
  const { moduleTheme } = useCapitolato();
  const [projects, setProjects] = useState<CmeProject[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    listProjects().then(setProjects).catch(e => { setError(e?.message || String(e)); setProjects([]); });
  }, []);

  const pick = async (p: CmeProject) => {
    setBusyId(p.id);
    try { await onPick({ id: p.id, name: p.name }); } finally { setBusyId(null); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="flex items-center gap-2 text-sm opacity-60 hover:opacity-100 dark:text-white">
          <ArrowLeft size={16} /> Indietro
        </button>
      </div>
      <div>
        <h3 className="text-2xl font-medium dark:text-white">Importa dal CME Generator</h3>
        <p className="text-sm opacity-60 dark:text-white mt-1">
          Scegli il computo: gli elementi della libreria collegati ai codici di prezzario del computo verranno selezionati nel nuovo capitolato.
        </p>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {projects === null && <div className="flex justify-center py-12 opacity-40"><Loader2 className="animate-spin" /></div>}
      {projects && projects.length === 0 && !error && (
        <p className="py-12 text-center text-sm opacity-50 dark:text-white">Nessun progetto salvato nel CME Generator.</p>
      )}

      <div className="space-y-3">
        {projects?.map(p => (
          <button
            key={p.id}
            onClick={() => pick(p)}
            disabled={busyId !== null}
            className="w-full flex items-center justify-between gap-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-5 text-left transition-colors hover:border-black/20 dark:hover:border-white/25 disabled:opacity-50"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${moduleTheme.accent}15`, color: moduleTheme.accent }}>
                <Calculator size={20} />
              </div>
              <div className="min-w-0">
                <div className="font-medium truncate dark:text-white">{p.name}</div>
                <div className="text-xs opacity-50 dark:text-white">Aggiornato il {dateFmt.format(new Date(p.updated_at))}</div>
              </div>
            </div>
            {busyId === p.id ? <Loader2 size={18} className="animate-spin shrink-0" /> : <span className="text-sm font-medium shrink-0" style={{ color: moduleTheme.accent }}>Carica</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
