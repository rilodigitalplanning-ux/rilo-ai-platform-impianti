import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Settings2,
  RefreshCw,
  Search,
  Edit2,
  Copy,
  Trash2,
  Library,
  Zap,
  Sun,
  Flame,
  Network,
  Layers,
  SunMedium,
  Camera,
} from 'lucide-react';
import { TechnicalElement } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { useCapitolato } from '../context/CapitolatoContext';
import { CategoryManager } from './CategoryManager';
import { PrezzariVerifica } from './PrezzariVerifica';

interface ElementLibraryViewProps {
  onNew: () => void;
  onEdit: (element: TechnicalElement) => void;
  onChanged?: () => void;
}

function getCategoryIcon(iconName: string) {
  const props = { size: 14 };
  switch (iconName) {
    case 'Zap':
      return <Zap {...props} />;
    case 'Sun':
      return <Sun {...props} />;
    case 'Flame':
      return <Flame {...props} />;
    case 'Network':
      return <Network {...props} />;
    case 'Layers':
      return <Layers {...props} />;
    case 'SunMedium':
      return <SunMedium {...props} />;
    case 'Camera':
      return <Camera {...props} />;
    default:
      return null;
  }
}

export function ElementLibraryView({ onNew, onEdit, onChanged }: ElementLibraryViewProps) {
  const [elements, setElements] = useState<TechnicalElement[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showCategories, setShowCategories] = useState(false);
  const [showVerifica, setShowVerifica] = useState(false);
  const { supabase, lang, moduleTheme, t, showToast, categories, catColor, disciplina } = useCapitolato();
  const tc = t.capitolato;

  const fetchElements = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .schema('capitolato').from('technical_elements')
      .select('*')
      .eq('disciplina', disciplina)
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setElements(data as TechnicalElement[]);
    } else if (error) {
      console.warn('technical_elements error:', error.message);
    }
    setIsLoading(false);
  }, [supabase, disciplina]);

  useEffect(() => {
    fetchElements();
  }, [fetchElements]);

  const handleDuplicate = async (el: TechnicalElement) => {
    const now = new Date().toISOString();
    const copy: TechnicalElement = {
      ...el,
      id: crypto.randomUUID(),
      titolo: `${el.titolo} (Copia)`,
      created_at: now,
      updated_at: now,
    };
    const { error } = await supabase.schema('capitolato').from('technical_elements').insert(copy);
    if (error) {
      showToast(tc.duplicateError + error.message, 'error');
    } else {
      showToast(tc.elementDuplicated, 'success');
      fetchElements();
      onChanged?.();
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase.schema('capitolato').from('technical_elements').delete().eq('id', deleteTarget);
    if (error) {
      showToast(tc.deleteErrorElement + error.message, 'error');
    } else {
      showToast(tc.elementDeleted, 'success');
      setElements((prev) => prev.filter((e) => e.id !== deleteTarget));
      onChanged?.();
    }
    setDeleteTarget(null);
  };

  const formatDate = (iso?: string) => {
    const locale = lang === 'pt-BR' ? 'pt-BR' : lang === 'it' ? 'it-IT' : 'en-US';
    return iso
      ? new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
      : '—';
  };

  const filtered = [...elements]
    .sort((x, y) => x.titolo.localeCompare(y.titolo, 'it', { sensitivity: 'base', numeric: true }))
    .filter((el) => {
    const matchSearch =
      el.titolo.toLowerCase().includes(search.toLowerCase()) ||
      (el.marca || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || el.category_id === filterCategory;
    return matchSearch && matchCat;
  });

  const countOf = (id: string) => elements.filter((e) => e.category_id === id).length;
  const catName = (id?: string) => categories.find((c) => c.id === id)?.name ?? '—';
  const chip = (on: boolean) =>
    `h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[13px] transition-colors ${on ? 'bg-black/[0.07] dark:bg-white/10 font-medium' : 'text-black/55 dark:text-white/55 hover:bg-black/5 dark:hover:bg-white/5'}`;

  return (
    <motion.div
      key="element-library"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="max-w-6xl mx-auto p-8 space-y-4"
    >
      <div className="flex flex-wrap items-center gap-1">
        <button onClick={() => setFilterCategory('')} className={chip(filterCategory === '')}>
          Tutte <span className="text-black/40 dark:text-white/40 tabular-nums">{elements.length}</span>
        </button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setFilterCategory((prev) => (prev === cat.id ? '' : cat.id))} className={chip(filterCategory === cat.id)}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColor(cat.id) }} />
            {cat.name} <span className="text-black/40 dark:text-white/40 tabular-nums">{countOf(cat.id)}</span>
          </button>
        ))}
        <button
          onClick={() => setShowCategories(true)}
          className="h-7 px-2.5 ml-1 inline-flex items-center gap-1.5 rounded-md border border-black/20 dark:border-white/20 text-[13px] font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <Settings2 size={14} />
          Gestisci categorie
        </button>
        <button
          onClick={() => setShowVerifica(true)}
          className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-black/20 dark:border-white/20 text-[13px] font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <RefreshCw size={14} />
          Verifica prezzari
        </button>
        <div className="relative ml-auto">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-black/35 dark:text-white/35" size={14} />
          <input
            type="text"
            placeholder="Cerca"
            aria-label="Cerca elementi"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 h-8 pl-8 pr-3 rounded-lg border border-black/15 dark:border-white/15 bg-transparent text-[13px] outline-none focus:border-black/40 dark:focus:border-white/40"
          />
        </div>
        <button
          onClick={onNew}
          className="ml-2 h-8 px-3 inline-flex items-center gap-2 rounded-lg text-[13px] text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: moduleTheme.accent }}
        >
          <Plus size={16} />
          Nuovo elemento
        </button>
      </div>

      <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] overflow-hidden">
        <div className="h-9 px-4 flex items-center gap-4 text-[12px] text-black/50 dark:text-white/50 border-b border-black/10 dark:border-white/10">
          <span className="flex-1">Titolo</span>
          <span className="w-40">Categoria</span>
          <span className="w-40 hidden lg:block">Marca</span>
          <span className="w-24">Aggiornato</span>
          <span className="w-24" />
        </div>

        {isLoading && <div className="py-14 text-center text-[13px] text-black/45 dark:text-white/45">Caricamento…</div>}
        {!isLoading &&
          filtered.map((el) => (
            <div key={el.id} className="h-12 px-4 flex items-center gap-4 border-b last:border-b-0 border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/5 transition-colors">
              <button onClick={() => onEdit(el)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                <div className="w-8 h-8 rounded-md shrink-0 overflow-hidden bg-black/5 dark:bg-white/10 flex items-center justify-center text-black/35 dark:text-white/35">
                  {el.image ? <img src={el.image} alt="" className="w-full h-full object-cover" /> : getCategoryIcon(categories.find((c) => c.id === el.category_id)?.icon ?? '')}
                </div>
                <span className="truncate text-[13px]">{el.titolo}</span>
              </button>
              <span className="w-40 inline-flex items-center gap-1.5 text-[12px] text-black/60 dark:text-white/60 truncate">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: catColor(el.category_id) }} />
                {catName(el.category_id)}
              </span>
              <span className="w-40 hidden lg:block truncate text-[12px] text-black/55 dark:text-white/55">{el.marca || '—'}</span>
              <span className="w-24 text-[12px] tabular-nums text-black/55 dark:text-white/55">{formatDate(el.updated_at)}</span>
              <div className="w-24 flex items-center justify-end">
                <button onClick={() => onEdit(el)} aria-label={tc.edit} title={tc.edit} className="p-1.5 rounded-md text-black/35 dark:text-white/35 hover:text-black dark:hover:text-white transition-colors"><Edit2 size={15} /></button>
                <button onClick={() => handleDuplicate(el)} aria-label={tc.duplicate} title={tc.duplicate} className="p-1.5 rounded-md text-black/35 dark:text-white/35 hover:text-black dark:hover:text-white transition-colors"><Copy size={15} /></button>
                <button onClick={() => setDeleteTarget(el.id)} aria-label={tc.delete} title={tc.delete} className="p-1.5 rounded-md text-black/35 dark:text-white/35 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        {!isLoading && filtered.length === 0 && (
          <div className="py-14 text-center text-[13px] text-black/45 dark:text-white/45">
            {elements.length === 0 ? tc.noElementsYet : tc.noElementsMatchFilters}
          </div>
        )}
      </div>

      <PrezzariVerifica isOpen={showVerifica} onClose={() => setShowVerifica(false)} onDone={fetchElements} />

      <CategoryManager
        isOpen={showCategories}
        onClose={() => setShowCategories(false)}
        counts={Object.fromEntries(categories.map((c) => [c.id, countOf(c.id)]))}
        onChanged={fetchElements}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title={tc.deleteElementTitle}
        message={tc.deleteElementMessage}
        confirmText={tc.delete}
        cancelText={t.management.cancel}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
