import React, { createContext, useContext } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  CapitolatoTranslation,
  CapitolatoUser,
  Language,
  ModuleTheme,
  MaterialCategory,
  Disciplina,
} from '../types';
import { CAPITOLATO_TRANSLATIONS } from '../constants';
import { DEFAULT_CAPITOLATO_THEME } from '../theme';

export interface CapitolatoContextValue {
  supabase: SupabaseClient;
  user: CapitolatoUser;
  lang: Language;
  setLang: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  moduleTheme: ModuleTheme;
  t: CapitolatoTranslation;
  apiUrl: string;
  showToast: (msg: string, type?: 'success' | 'error') => void;
  /** Categorie della libreria (da database, con ripiego sui valori di base) */
  /** Disciplina attiva (Elettrico / Meccanico): filtra libreria, categorie e verifica prezzari */
  disciplina: Disciplina;
  setDisciplina: (d: Disciplina) => void;
  categories: MaterialCategory[];
  reloadCategories: () => Promise<void>;
  catColor: (id?: string) => string;
  onBack?: () => void;
  onLogout: () => Promise<void>;
}

const CapitolatoContext = createContext<CapitolatoContextValue | undefined>(undefined);

export const CapitolatoProvider: React.FC<{
  value: Omit<CapitolatoContextValue, 't' | 'moduleTheme' | 'catColor'> & {
    theme?: Partial<ModuleTheme>;
  };
  children: React.ReactNode;
}> = ({ value, children }) => {
  const moduleTheme: ModuleTheme = {
    ...DEFAULT_CAPITOLATO_THEME,
    ...(value.theme || {}),
  };
  const t = CAPITOLATO_TRANSLATIONS[value.lang];

  return (
    <CapitolatoContext.Provider
      value={{
        ...value,
        moduleTheme,
        t,
        catColor: (id?: string) => value.categories.find((c) => c.id === id)?.color ?? '#888888',
      }}
    >
      {children}
    </CapitolatoContext.Provider>
  );
};

export function useCapitolato(): CapitolatoContextValue {
  const ctx = useContext(CapitolatoContext);
  if (!ctx) {
    throw new Error('useCapitolato must be used inside CapitolatoProvider');
  }
  return ctx;
}
