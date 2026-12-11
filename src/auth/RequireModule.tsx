import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { isModuleOpen } from './modules';

// Un modulo si apre solo se l'utente ha accesso (l'amministratore li ha tutti)
export function RequireModule({ id, children }: { id: string; children: ReactNode }) {
  const { user } = useAuth();
  if (!user?.modules.includes(id) || !isModuleOpen(id, user.level === 'master')) return <Navigate to="/" replace />;
  return <>{children}</>;
}
