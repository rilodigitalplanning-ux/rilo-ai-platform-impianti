// Il CableFill non ha più un login proprio: usa l'accesso della piattaforma (src/auth).
// Questo file mantiene l'interfaccia che il modulo già usava (user, isSessionVerified, logout).
import { useMemo, type ReactNode } from 'react';
import { useAuth as usePlatformAuth } from '../../../auth/AuthContext';

export type UserProfile = {
  id: string;
  email: string;
  name?: string;
  role: string;
  accessible_modules?: string[];
};

// I progetti e le bozze del CableFill sono salvati con questo proprietario (colonna "userId").
// Finché non si migra la titolarità dei dati a ogni utente, tutti gli utenti vedono gli stessi dati.
const LEGACY_OWNER_ID = '00000000-0000-0000-0000-000000000001';

// Compatibilità: i provider del modulo non devono più gestire alcuna sessione
export const AuthProvider = ({ children }: { children: ReactNode }) => <>{children}</>;

export const useAuth = () => {
  const { user, loading, signOut } = usePlatformAuth();
  return useMemo(() => ({
    user: user ? ({ ...user, id: LEGACY_OWNER_ID, accessible_modules: ['cablefill'] } as UserProfile) : null,
    isSessionVerified: !loading,
    logout: signOut,
  }), [user, loading, signOut]);
};
