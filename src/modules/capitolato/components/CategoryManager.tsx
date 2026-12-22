import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Undo2, X } from 'lucide-react';
import { useCapitolato } from '../context/CapitolatoContext';
import { CATEGORY_PALETTE } from '../constants';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  /** Quanti elementi usano ogni categoria (per avvisare prima di eliminare) */
  counts: Record<string, number>;
  onChanged: () => void;
}

interface Draft {
  id: string;
  name: string;
  color: string;
  isNew?: boolean;
  removed?: boolean;
}

export function CategoryManager({ isOpen, onClose, counts, onChanged }: CategoryManagerProps) {
  const { supabase, categories, reloadCategories, showToast, disciplina } = useCapitolato();
  const [rows, setRows] = useState<Draft[]>([]);
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);

  // ogni apertura riparte dallo stato salvato
  useEffect(() => {
    if (isOpen) {
      setRows(categories.map((c) => ({ id: c.id, name: c.name, color: c.color ?? CATEGORY_PALETTE[6] })));
      setNewName('');
    }
  }, [isOpen, categories]);

  if (!isOpen) return null;

  const original = (id: string) => categories.find((c) => c.id === id);
  const patch = (id: string, p: Partial<Draft>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const addRow = () => {
    const name = newName.trim();
    if (!name) return;
    setRows((r) => [
      ...r,
      { id: `cat-${crypto.randomUUID().slice(0, 8)}`, name, color: CATEGORY_PALETTE[r.length % CATEGORY_PALETTE.length], isNew: true },
    ]);
    setNewName('');
  };

  const changed = (x: Draft) => {
    const o = original(x.id);
    return !x.isNew && !x.removed && o && (o.name !== x.name.trim() || (o.color ?? '') !== x.color);
  };
  const toAdd = rows.filter((x) => x.isNew && !x.removed && x.name.trim());
  const toUpdate = rows.filter(changed);
  const toRemove = rows.filter((x) => x.removed && !x.isNew);
  const pending = toAdd.length + toUpdate.length + toRemove.length;

  const apply = async () => {
    setBusy(true);
    const table = () => supabase.schema('capitolato').from('categories');
    try {
      for (const x of toUpdate) {
        const { error } = await table().update({ name: x.name.trim(), color: x.color }).eq('id', x.id);
        if (error) throw error;
      }
      let order = Math.max(-1, ...categories.map((c) => c.sort_order ?? 0)) + 1;
      for (const x of toAdd) {
        const { error } = await table().insert({ id: x.id, name: x.name.trim(), icon: 'Layers', color: x.color, sort_order: order++, disciplina });
        if (error) throw error;
      }
      for (const x of toRemove) {
        // gli elementi restano in libreria, senza categoria
        const u = await supabase.schema('capitolato').from('technical_elements').update({ category_id: null }).eq('category_id', x.id);
        if (u.error) throw u.error;
        const { error } = await table().delete().eq('id', x.id);
        if (error) throw error;
      }
      await reloadCategories();
      onChanged();
      showToast('Categorie aggiornate', 'success');
      onClose();
    } catch (e) {
      showToast(`Operazione non riuscita: ${(e as { message?: string }).message ?? e}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const orphaned = toRemove.reduce((n, x) => n + (counts[x.id] ?? 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Gestisci categorie"
        className="w-full max-w-lg rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] text-[#141414] dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-12 px-5 flex items-center justify-between border-b border-black/10 dark:border-white/10">
          <h3 className="text-[15px] font-medium">Gestisci categorie</h3>
          <button onClick={onClose} aria-label="Chiudi" className="p-1.5 rounded-md text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto divide-y divide-black/10 dark:divide-white/10">
          {rows.map((x) => (
            <div key={x.id} className={`px-5 py-3 flex items-center gap-3 ${x.removed ? 'opacity-50' : ''}`}>
              <div className="flex gap-1">
                {CATEGORY_PALETTE.map((c) => (
                  <button
                    key={c}
                    disabled={x.removed}
                    onClick={() => patch(x.id, { color: c })}
                    aria-label={`Colore ${c}`}
                    className={`w-4 h-4 rounded-full border ${x.color === c ? 'border-black dark:border-white' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <input
                value={x.name}
                disabled={x.removed}
                onChange={(e) => patch(x.id, { name: e.target.value })}
                aria-label="Nome categoria"
                className={`flex-1 min-w-0 h-8 px-2 rounded-md border border-black/10 dark:border-white/10 focus:border-black/40 dark:focus:border-white/40 bg-transparent text-[13px] outline-none ${x.removed ? 'line-through' : ''}`}
              />
              <span className="text-[12px] tabular-nums text-black/45 dark:text-white/45 w-6 text-right">{x.isNew ? 0 : counts[x.id] ?? 0}</span>
              {x.removed ? (
                <button onClick={() => patch(x.id, { removed: false })} aria-label="Ripristina categoria" title="Ripristina" className="p-1.5 rounded-md text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white">
                  <Undo2 size={15} />
                </button>
              ) : (
                <button
                  onClick={() => (x.isNew ? setRows((r) => r.filter((y) => y.id !== x.id)) : patch(x.id, { removed: true }))}
                  aria-label="Elimina categoria"
                  title="Elimina"
                  className="p-1.5 rounded-md text-black/35 dark:text-white/35 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-black/10 dark:border-white/10 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addRow()}
            placeholder="Nuova categoria"
            className="flex-1 h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-[13px] outline-none focus:border-black/50 dark:focus:border-white/50"
          />
          <button onClick={addRow} disabled={!newName.trim()} className="h-9 px-3 inline-flex items-center gap-2 rounded-lg border border-black/15 dark:border-white/15 text-[13px] disabled:opacity-40">
            <Plus size={16} /> Aggiungi
          </button>
        </div>

        <div className="px-5 py-4 border-t border-black/10 dark:border-white/10 flex items-center gap-3">
          <p className="flex-1 text-[12px] text-black/55 dark:text-white/55">
            {pending === 0
              ? 'Nessuna modifica in sospeso.'
              : `${pending} ${pending === 1 ? 'modifica' : 'modifiche'} da applicare.${orphaned > 0 ? ` ${orphaned} elementi resteranno senza categoria.` : ''}`}
          </p>
          <button onClick={onClose} className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 text-[13px]">
            Annulla
          </button>
          <button onClick={apply} disabled={busy || pending === 0} className="h-9 px-4 rounded-lg bg-[#2B4A81] text-white text-[13px] disabled:opacity-40">
            {busy ? 'Applico…' : 'Applica'}
          </button>
        </div>
      </div>
    </div>
  );
}
