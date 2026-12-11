import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

// Protegge tutte le rotte della piattaforma: senza sessione si va al login e, dopo l'accesso, si torna dov'era
export function RequireAuth() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f0f0f0] dark:bg-[#0a0a0a]" role="status" aria-label="Verifica dell’accesso">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#81292C] border-t-transparent" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return <Outlet />;
}
