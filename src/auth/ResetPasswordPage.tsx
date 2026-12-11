import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authClient } from './supabase';
import { useAuth } from './AuthContext';
import { AuthLayout, fieldCls, labelCls, primaryBtn } from './AuthLayout';

// Letto subito, prima che il client Supabase ripulisca l'indirizzo: distingue il primo accesso (invito) dal recupero
const IS_INVITE = /[#&]type=invite/.test(window.location.hash);

// Destinazione del link ricevuto per email: l'utente arriva con una sessione di recupero e sceglie la nuova password
export function ResetPasswordPage() {
  const { updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    const { data: sub } = authClient.auth.onAuthStateChange(event => { if (event === 'PASSWORD_RECOVERY' && alive) setReady(true); });
    // il link crea la sessione al caricamento: se dopo un attimo non c'è, il link non è valido o è scaduto
    const t = setTimeout(async () => {
      const { data } = await authClient.auth.getSession();
      if (alive) setReady(r => r ?? !!data.session);
    }, 800);
    return () => { alive = false; clearTimeout(t); sub.subscription.unsubscribe(); };
  }, []);

  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = password.length >= 8 && password === confirm;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setError(''); setBusy(true);
    const err = await updatePassword(password);
    if (err) { setBusy(false); setError(err); return; }
    await signOut();
    navigate('/login', { replace: true, state: { notice: IS_INVITE ? 'Password creata. Accedi con le tue credenziali.' : 'Password aggiornata. Accedi con la nuova password.' } });
  };

  if (ready === null) {
    return (
      <AuthLayout title="Nuova password">
        <div className="flex justify-center py-4" role="status" aria-label="Verifica del link"><Loader2 size={20} className="animate-spin text-black/40 dark:text-white/40" /></div>
      </AuthLayout>
    );
  }
  if (!ready) {
    return (
      <AuthLayout title="Link non valido" subtitle="Il link è scaduto o è già stato usato.">
        <button onClick={() => navigate('/login', { replace: true })} className={primaryBtn}>Richiedi un nuovo link</button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={IS_INVITE ? 'Crea la tua password' : 'Scegli una nuova password'} subtitle={IS_INVITE ? 'Benvenuto. Scegli la password con cui accederai alla piattaforma (almeno 8 caratteri).' : 'Usa almeno 8 caratteri.'}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="np" className={labelCls}>{IS_INVITE ? 'Password' : 'Nuova password'}</label>
          <input id="np" type="password" autoComplete="new-password" autoFocus value={password} onChange={e => setPassword(e.target.value)} className={fieldCls} />
          {tooShort && <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">Servono almeno 8 caratteri.</p>}
        </div>
        <div>
          <label htmlFor="np2" className={labelCls}>Conferma la password</label>
          <input id="np2" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className={fieldCls} />
          {mismatch && <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">Le due password non coincidono.</p>}
        </div>
        {error && <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={busy || !valid} className={primaryBtn}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : IS_INVITE ? 'Crea la password' : 'Salva la password'}
        </button>
      </form>
    </AuthLayout>
  );
}
