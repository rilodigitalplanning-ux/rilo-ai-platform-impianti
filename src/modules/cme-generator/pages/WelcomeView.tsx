// Schermata iniziale del CME Generator: l'utente sceglie se creare un computo nuovo
// o aprirne uno già salvato, e viene portato nella sezione giusta.
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { FilePlus2, FileText, FolderOpen, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { listProjects } from '../services/projectService';

interface WelcomeViewProps {
  onNew: () => void;
  onNewEmpty: () => void;
  onOpen: () => void;
}

export function WelcomeView({ onNew, onNewEmpty, onOpen }: WelcomeViewProps) {
  const { moduleTheme } = useApp();
  const [saved, setSaved] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    listProjects().then(p => { if (alive) setSaved(p.length); }).catch(() => { if (alive) setSaved(null); });
    return () => { alive = false; };
  }, []);

  const cards = [
    {
      id: 'new', icon: <FilePlus2 size={26} />, title: 'Nuovo computo metrico',
      text: 'Parti da un file Revit (.csv o .xlsx), scegli il prezzario e lascia che il programma elabori il computo.',
      action: 'Inizia', onClick: onNew, primary: true,
    },
    {
      id: 'empty', icon: <FileText size={26} />, title: 'Computo vuoto',
      text: 'Parti da zero, senza file: aggiungi a mano le voci di prezzario o le nuove voci prezzo.',
      action: 'Crea', onClick: onNewEmpty, primary: false,
    },
    {
      id: 'open', icon: <FolderOpen size={26} />, title: 'Apri un computo esistente',
      text: saved === null ? 'Riprendi un computo salvato e continua a lavorarci.'
        : saved === 0 ? 'Nessun computo salvato per ora.'
        : `Riprendi uno dei ${saved} computi salvati e continua a lavorarci.`,
      action: 'Vai ai progetti', onClick: onOpen, primary: false,
    },
  ];

  return (
    <div className="flex-1 flex items-center justify-center overflow-auto p-6 bg-slate-50 dark:bg-[#060A12]">
      <div className="w-full max-w-3xl">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Cosa vuoi fare?</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">Scegli come iniziare: potrai sempre cambiare sezione dalla barra in alto.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((c, i) => (
            <motion.button
              key={c.id}
              onClick={c.onClick}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="group text-left rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1522] p-5 hover:border-slate-400 dark:hover:border-white/30 hover:shadow-lg transition-all focus:outline-none focus-visible:ring-2"
              style={c.primary ? { borderColor: moduleTheme.accent } : undefined}
            >
              <span
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: c.primary ? moduleTheme.accent : moduleTheme.primary }}
              >{c.icon}</span>
              <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{c.title}</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">{c.text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                {c.action} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
