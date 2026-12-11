import { useEffect, useState, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Logo } from '../components/Logo';
import { getInitialDark, rememberDark } from '../utils/systemTheme';

// Cornice comune delle schermate di accesso: logo RILO AI PLATFORM, scheda centrata e cambio tema
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const [dark, setDark] = useState(getInitialDark);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f0f0f0] px-4 py-10 transition-colors dark:bg-[#0a0a0a]">
      <button
        onClick={() => setDark(d => { rememberDark(!d); return !d; })}
        className="absolute right-4 top-4 rounded-full p-2 text-black/40 transition-colors hover:bg-black/5 hover:text-black dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"
        aria-label={dark ? 'Modalità chiara' : 'Modalità scura'}
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex items-center justify-center gap-3 text-black dark:text-white">
          <Logo className="h-9 w-auto" riColor={dark ? '#ffffff' : '#000000'} />
          <span className="text-[28px] font-black italic leading-none tracking-tighter">AI PLATFORM</span>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-8 dark:border-white/10 dark:bg-[#141414]">
          <h1 className="text-[20px] font-medium text-black dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-[13px] text-black/50 dark:text-white/50">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export const fieldCls = 'h-11 w-full rounded-lg border border-black/15 bg-transparent px-3 text-[14px] text-black outline-none transition-colors placeholder:text-black/30 focus:border-[#81292C] dark:border-white/15 dark:text-white dark:placeholder:text-white/30';
export const labelCls = 'mb-1.5 block text-[12px] text-black/60 dark:text-white/60';
export const primaryBtn = 'flex h-11 w-full items-center justify-center rounded-lg bg-[#81292C] text-[14px] font-medium text-white transition-colors hover:bg-[#6a2124] disabled:cursor-not-allowed disabled:opacity-50';
