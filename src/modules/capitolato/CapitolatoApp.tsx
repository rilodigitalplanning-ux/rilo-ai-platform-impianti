import { useNavigate } from 'react-router-dom';
import { CapitolatoModule } from './components/CapitolatoModule';
import { useAuth } from '../../auth/AuthContext';
import { authClient } from '../../auth/supabase';
import { getInitialDark, rememberDark } from '../../utils/systemTheme';

// Modulo Capitolato Tecnico: usa la sessione della piattaforma e lo schema "capitolato" del database comune.
export function CapitolatoApp() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  if (!user) return null;

  return (
    <CapitolatoModule
      user={{ id: user.id, email: user.email, role: user.level === 'user' ? 'user' : 'admin', isMaster: user.level === 'master' }}
      supabase={authClient}
      initialLang="it"
      initialDarkMode={getInitialDark()}
      onDarkModeChange={rememberDark}
      onBack={() => navigate('/')}
      onLogout={signOut}
    />
  );
}
