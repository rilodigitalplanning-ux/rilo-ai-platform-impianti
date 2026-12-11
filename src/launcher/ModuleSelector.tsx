import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Layers, BarChart3, Table2, ArrowRight, Zap, Moon, Sun, LogOut, Users, Wrench, FileCode2, SunMedium, Calculator, FileText } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../auth/AuthContext';
import { isModuleOpen } from '../auth/modules';
import { getInitialDark, rememberDark } from '../utils/systemTheme';

const MODULES = [
  {
    id: 'cablefill',
    route: '/cablefill',
    name: 'CableFill Pro',
    tagline: 'Calcolo riempimento passerelle e cavidotti',
    description:
      "Progetta circuiti elettrici, verifica il fill factor di elettrocalhe e cavidotti, genera schemi topologici assistiti dall'IA.",
    icon: Layers,
    accent: '#81292C',
    primary: '#401318',
    tags: ['Passerelle', 'Cavidotti', 'Topologia IA', 'Unifilar'],
  },
  {
    id: 'load-analysis',
    route: '/load-analysis',
    name: 'Load Analysis',
    tagline: 'Analisi predittiva dei carichi elettrici',
    description:
      "Stima il fabbisogno elettrico di edifici e impianti tramite parametri per zona e modelli predittivi assistiti dall'IA.",
    icon: BarChart3,
    accent: '#2d6a4f',
    primary: '#1a3a2a',
    tags: ['Carichi per zona', 'Residenziale', 'Commerciale', 'Previsione IA'],
  },
  {
    id: 'panel-schedule',
    route: '/panel-schedule',
    name: 'Relazione di Calcolo Elettrico',
    tagline: 'Schema unifilare → tabella di calcolo Excel',
    description:
      "Carica uno o più schemi unifilari e ottieni automaticamente la tabella di calcolo del quadro elettrico, pronta per l'esportazione in Excel.",
    icon: Table2,
    accent: '#1f7a8c',
    primary: '#0d2b3a',
    tags: ['Schema Unifilare', 'Export Excel', 'Lettura IA', 'Quadri'],
  },
  {
    id: 'cme-editor',
    route: '/cme-editor',
    name: 'CME Editor',
    tagline: 'Strumenti rapidi per computi ed elenchi prezzi',
    description:
      "Carica un elenco prezzi esportato da Primus e ottieni una versione pulita: voci a quantità zero rimosse, prezzi in lettere eliminati, colonne Prezzo/Importo pronte da compilare.",
    icon: Wrench,
    accent: '#6c63ff',
    primary: '#2b2d42',
    tags: ['Elenco Prezzi', 'Pulizia Excel', 'Primus', 'Export'],
  },
  {
    id: 'pdf-dxf',
    route: '/pdf-dxf',
    name: 'PDF → DXF',
    tagline: 'Conversione di disegni vettoriali in DXF',
    description:
      'Carica un PDF con tracciati vettoriali (es. esportato da un CAD) e ottieni un file DXF pronto per AutoCAD, con layer e colori preservati.',
    icon: FileCode2,
    accent: '#d97e1c',
    primary: '#4a3416',
    tags: ['Import PDF', 'Export DXF', 'CAD', 'Vettoriale'],
  },
  {
    id: 'impianto-fv',
    route: '/impianto-fv',
    name: 'Impianto FV',
    tagline: 'Verifiche di progetto per impianti fotovoltaici',
    description:
      'Dimensiona il cavo lato DC di stringa in base alla caduta di tensione ammessa, con arrotondamento alla sezione commerciale.',
    icon: SunMedium,
    accent: '#f2b705',
    primary: '#4a3b0f',
    tags: ['Fotovoltaico', 'Cavo DC', 'Caduta di Tensione', 'Dimensionamento'],
  },
  {
    id: 'cme-generator',
    route: '/cme-generator',
    name: 'CME Generator',
    tagline: 'Computo metrico estimativo da Revit con abbinamento IA',
    description:
      "Importa le quantità esportate da Revit, abbina automaticamente le voci ai prezzari (DEI e regionali) con l'IA, rivedi i risultati e genera il computo metrico in Excel nel template Rilo.",
    icon: Calculator,
    accent: '#E94560',
    primary: '#0F3460',
    tags: ['Revit', 'Prezzario', 'Abbinamento IA', 'Export Excel'],
  },
  {
    id: 'capitolato',
    route: '/capitolato',
    name: 'Capitolato Tecnico',
    tagline: 'Descrittivo tecnico dei materiali in Word',
    description:
      "Componi il capitolato tecnico dalla libreria di elementi (descrizione, normative, caratteristiche, marche di riferimento) e genera il documento Word nel template aziendale.",
    icon: FileText,
    accent: '#2B4A81',
    primary: '#1A2B4A',
    tags: ['Libreria elementi', 'Template Word', 'Normative', 'Export DOCX'],
  },
] as const;

// Modulo di piattaforma, esterno ai moduli di lavoro: lo vede solo chi può gestire gli utenti (l'utente master)
const USERS_MODULE = {
  id: 'utenti',
  route: '/utenti',
  name: 'Gestione utenti',
  tagline: 'Accessi e permessi della piattaforma',
  description: 'Invita le persone via email, assegna il ruolo e scegli a quali moduli possono accedere. Puoi disattivare o rimuovere un accesso in qualsiasi momento.',
  icon: Users,
  accent: '#5b6770',
  primary: '#262b2f',
  tags: ['Inviti via email', 'Ruoli', 'Accesso ai moduli'],
} as const;

export function ModuleSelector() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const visibleModules = [
    ...MODULES.filter(m => user?.modules.includes(m.id) && isModuleOpen(m.id, user.level === 'master')),
    ...(user?.canManageUsers ? [USERS_MODULE] : []),
  ];
  const [dark, setDark] = useState(getInitialDark);
  const toggleDark = () => setDark(d => { rememberDark(!d); return !d; });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${dark ? 'bg-[#0a0a0a]' : 'bg-[#f0f0f0]'}`}>
      {/* Top bar */}
      <header className={`h-14 flex items-center justify-between px-8 border-b ${dark ? 'border-white/5 bg-[#141414]' : 'border-black/5 bg-white'}`}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#81292C] flex items-center justify-center">
            <Zap size={14} className="text-white" />
          </div>
          <div>
            <span className={`text-[11px] font-black uppercase tracking-widest ${dark ? 'text-white' : 'text-black'}`}>
              Rilo Platform
            </span>
            <span className={`ml-2 text-[9px] font-bold uppercase tracking-widest opacity-40 ${dark ? 'text-white' : 'text-black'}`}>
              Impianti
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {user && <span className={`mr-2 hidden text-[12px] sm:block ${dark ? 'text-white/50' : 'text-black/50'}`}>{user.name || user.email}</span>}
          <button
            onClick={toggleDark}
            className={`p-2 rounded-full transition-colors ${dark ? 'hover:bg-white/10 text-white/40 hover:text-white' : 'hover:bg-black/5 text-black/40 hover:text-black'}`}
            aria-label={dark ? 'Modalità chiara' : 'Modalità scura'}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => { void signOut(); navigate('/login', { replace: true }); }}
            className={`p-2 rounded-full transition-colors ${dark ? 'hover:bg-white/10 text-white/40 hover:text-white' : 'hover:bg-black/5 text-black/40 hover:text-black'}`}
            title="Esci" aria-label="Esci"
          ><LogOut size={16} /></button>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-col items-center px-6 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-16 space-y-4"
        >
          <p className={`text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 ${dark ? 'text-white' : 'text-black'}`}>
            Seleziona modulo
          </p>
          <h1 className={`flex items-center justify-center gap-3 text-4xl font-black italic tracking-tighter uppercase ${dark ? 'text-white' : 'text-black'}`}>
            <Logo className="h-9 w-auto" riColor={dark ? '#ffffff' : '#000000'} />
            AI Platform
          </h1>
          <p className={`text-sm font-medium opacity-40 max-w-md mx-auto ${dark ? 'text-white' : 'text-black'}`}>
            Strumenti di ingegneria elettrica potenziati dall'intelligenza artificiale
          </p>
        </motion.div>

        {/* Module cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full max-w-5xl">
          {visibleModules.map((mod, i) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.id}
                onClick={() => navigate(mod.route)}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.1 }}
                className={`module-card group relative flex flex-col rounded-3xl overflow-hidden border cursor-pointer
                  ${dark
                    ? 'bg-[#141414] border-white/10 hover:border-white/20'
                    : 'bg-white border-black/10 hover:border-black/20'
                  }`}
                style={{ boxShadow: dark ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(0,0,0,0.08)' }}
              >
                {/* Accent strip */}
                <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${mod.primary}, ${mod.accent})` }} />

                <div className="p-8 flex flex-col flex-1 gap-6">
                  {/* Icon + name */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${mod.accent}20` }}>
                      <Icon size={22} style={{ color: mod.accent }} />
                    </div>
                    <div>
                      <h2 className={`text-lg font-black uppercase tracking-tight ${dark ? 'text-white' : 'text-black'}`}>
                        {mod.name}
                      </h2>
                      <p className={`text-[10px] font-bold uppercase tracking-widest opacity-40 mt-0.5 ${dark ? 'text-white' : 'text-black'}`}>
                        {mod.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className={`text-[11px] leading-relaxed opacity-60 flex-1 ${dark ? 'text-white' : 'text-black'}`}>
                    {mod.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {mod.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest"
                        style={{ backgroundColor: `${mod.accent}18`, color: mod.accent }}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* CTA */}
                  <div className="flex items-center justify-end mt-2 pt-4 border-t"
                    style={{ borderColor: dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)' }}>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold text-white transition-all group-hover:gap-3"
                      style={{ background: `linear-gradient(135deg, ${mod.primary}, ${mod.accent})` }}>
                      Accedi
                      <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className={`mt-12 text-[9px] font-bold uppercase tracking-widest opacity-20 ${dark ? 'text-white' : 'text-black'}`}>
          Rilo Digital Planning · Platform v1.0
        </motion.p>
      </main>
    </div>
  );
}
