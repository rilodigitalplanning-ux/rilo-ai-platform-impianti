import { useLayoutEffect, useRef, useState } from 'react';

// Testo lungo su 1-3 righe: se viene tagliato ("…") compare "vedi altro" per leggerlo per intero,
// poi "mostra meno" per richiuderlo. Il comando è uno <span role="button"> per poterlo usare anche
// dentro righe cliccabili o pulsanti senza annidare <button>.
const CLAMP: Record<number, string> = { 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4' };

export function ExpandableText({ text, lines = 1, className = '' }: { text: string; lines?: 1 | 2 | 3 | 4; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [overflow, setOverflow] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const check = () => setOverflow(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, open, lines]);

  const toggle = (e: React.SyntheticEvent) => { e.stopPropagation(); e.preventDefault(); setOpen(o => !o); };
  const link = (
    <span
      role="button" tabIndex={0} onClick={toggle} onDoubleClick={e => e.stopPropagation()}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') toggle(e); }}
      className="shrink-0 cursor-pointer select-none text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
    >{open ? 'mostra meno' : 'vedi altro'}</span>
  );

  if (open) {
    return (
      <span className={`block min-w-0 whitespace-normal break-words ${className}`}>
        {text} {link}
      </span>
    );
  }
  if (lines === 1) {
    return (
      <span className={`flex items-baseline gap-1.5 min-w-0 ${className}`}>
        <span ref={ref} className="truncate min-w-0" title={overflow ? text : undefined}>{text}</span>
        {overflow && link}
      </span>
    );
  }
  return (
    <span className={`block min-w-0 ${className}`}>
      <span ref={ref} className={`${CLAMP[lines]} break-words`}>{text}</span>
      {overflow && link}
    </span>
  );
}
