const DARK_QUERY = '(prefers-color-scheme: dark)';
// La scelta manuale chiaro/scuro vale finché il browser resta aperto (sessionStorage); alla riapertura torna "come da sistema".
const KEY = 'rilo-theme';

const stored = (): 'dark' | 'light' | null => {
  try { const v = sessionStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; }
};

export const getSystemPrefersDark = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(DARK_QUERY).matches;
};

/** Tema iniziale: la scelta manuale della sessione se esiste, altrimenti quello del sistema */
export const getInitialDark = (): boolean => {
  const s = stored();
  return s ? s === 'dark' : getSystemPrefersDark();
};

let fromSystem = false;

/** Da chiamare quando l'utente cambia il tema a mano (non per gli aggiornamenti automatici del sistema) */
export const rememberDark = (dark: boolean): void => {
  if (fromSystem) return;
  try { sessionStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch { /* storage non disponibile */ }
};

export const subscribeToSystemTheme = (onChange: (isDark: boolean) => void): (() => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(DARK_QUERY);
  const listener = (e: MediaQueryListEvent) => {
    if (stored()) return; // con una scelta manuale attiva il sistema non cambia più il tema
    fromSystem = true;
    try { onChange(e.matches); } finally { fromSystem = false; }
  };
  mql.addEventListener('change', listener);
  return () => mql.removeEventListener('change', listener);
};
