import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from './AuthContext';
import { AuthLayout, fieldCls, labelCls, primaryBtn } from './AuthLayout';

export function LoginPage() {
  const { user, loading, signIn, requestPasswordReset } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const state = loc.state as { from?: string; notice?: string } | null;
  const from = state?.from && state.from !== '/login' ? state.from : '/';

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(state?.notice ?? '');

  if (!loading && user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    if (mode === 'login') {
      const err = await signIn(email, password);
      setBusy(false);
      if (err) setError(err); else navigate(from, { replace: true });
    } else {
      const err = await requestPasswordReset(email);
      setBusy(false);
      if (err) setError(err);
      else setInfo('Se l’indirizzo è registrato, riceverai un’email con il link per scegliere una nuova password.');
    }
  };

  const switchMode = (m: 'login' | 'forgot') => { setMode(m); setError(''); setInfo(''); };

  return (
    <AuthLayout
      title={mode === 'login' ? 'Accedi' : 'Recupera la password'}
      subtitle={mode === 'login' ? 'Inserisci le tue credenziali per entrare.' : 'Ti inviamo un link per scegliere una nuova password.'}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="auth-email" className={labelCls}>Login (email)</label>
          <input
            id="auth-email" type="email" autoComplete="username" autoFocus required value={email}
            onChange={e => setEmail(e.target.value)} placeholder="nome@azienda.it" className={fieldCls}
          />
        </div>

        {mode === 'login' && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="auth-password" className="text-[12px] text-black/60 dark:text-white/60">Password</label>
              <button type="button" onClick={() => switchMode('forgot')} className="text-[12px] text-[#81292C] underline-offset-2 hover:underline dark:text-[#e07a7e]">
                Ho dimenticato la password
              </button>
            </div>
            <div className="relative">
              <input
                id="auth-password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password}
                onChange={e => setPassword(e.target.value)} className={`${fieldCls} pr-11`}
              />
              <button
                type="button" onClick={() => setShow(s => !s)} aria-label={show ? 'Nascondi la password' : 'Mostra la password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-black/40 transition-colors hover:text-black dark:text-white/40 dark:hover:text-white"
              >{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </div>
        )}

        {error && <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">{error}</p>}
        {info && <p role="status" className="text-[13px] text-emerald-700 dark:text-emerald-400">{info}</p>}

        <button type="submit" disabled={busy || !email.trim() || (mode === 'login' && !password)} className={primaryBtn}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : mode === 'login' ? 'Accedi' : 'Invia il link'}
        </button>

        {mode === 'forgot' && (
          <button type="button" onClick={() => switchMode('login')} className="w-full text-center text-[13px] text-black/50 transition-colors hover:text-black dark:text-white/50 dark:hover:text-white">
            Torna all’accesso
          </button>
        )}
      </form>
    </AuthLayout>
  );
}
