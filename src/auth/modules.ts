// Moduli della piattaforma e accesso per utente (colonna accessible_modules di public."User")
export const PLATFORM_MODULES = [
  { id: 'cablefill', label: 'CableFill Pro' },
  { id: 'load-analysis', label: 'Load Analysis' },
  { id: 'panel-schedule', label: 'Relazione di Calcolo Elettrico' },
  { id: 'cme-editor', label: 'CME Editor' },
  { id: 'pdf-dxf', label: 'PDF → DXF' },
  { id: 'impianto-fv', label: 'Impianto FV' },
  { id: 'cme-generator', label: 'CME Generator' },
  { id: 'capitolato', label: 'Capitolato Tecnico' },
] as const;

export const ALL_MODULE_IDS: string[] = PLATFORM_MODULES.map(m => m.id);

/** Tiene solo gli id di moduli esistenti (nel database possono restare nomi vecchi, es. "capitolato") */
export const knownModules = (ids: unknown): string[] => (Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string' && ALL_MODULE_IDS.includes(x)) : []);

// Moduli congelati: in revisione, visibili e apribili solo dall'utente master.
// Per riattivarne uno per tutti, basta toglierlo da questo elenco.
export const FROZEN_MODULES: string[] = ['load-analysis', 'panel-schedule', 'pdf-dxf', 'impianto-fv', 'cme-editor', 'capitolato'];

export const isModuleOpen = (id: string, isMaster: boolean) => isMaster || !FROZEN_MODULES.includes(id);
