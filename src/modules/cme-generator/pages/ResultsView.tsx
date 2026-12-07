// src/modules/cmeGenerator/pages/ResultsView.tsx
import { activeItems, dimensionValue, labelOf } from '../lib/hierarchy';
import { allGroupKeys, buildLedgerRows } from '../lib/ledger';
import { eur } from '../lib/format';
import { useState, useMemo, useRef, useEffect } from 'react';
import { Download, Search, FilePlus2, ChevronDown, FileSpreadsheet, FileCode2, Layers, Pencil, Trash2, Repeat, Hash, ChevronsUpDown, FolderInput, MessageSquare, SquarePen } from 'lucide-react';
import { useCme } from '../context/CmeContext';
import { useApp } from '../context/AppContext';
import { exportExcel } from '../services/excelExporter';
import { buildXpwe } from '../services/xpweExport';
import { describeNvpIssues, nvpIssues } from '../services/nvpGroups';
import { AddModelDialog } from '../components/AddModelDialog';
import { fillTemplateAndExport } from '../services/excelFiller';
import { hasTemplate } from '../services/templateService';
import { LedgerTable } from '../components/results/LedgerTable';
import { TotalsByTab, LivelloTab } from '../components/results/AggregateTabs';
import { DashboardTab } from '../components/results/DashboardTab';
import { NvpBuilderModal } from '../components/NvpBuilderModal';
import { buildNvpResult } from '../services/claudeService';
import { ContextMenu, type MenuItem } from '../components/ContextMenu';
import { ReplaceVoceDialog } from '../components/ReplaceVoceDialog';
import { ElementDialog } from '../components/ElementDialog';
import { MoveVoceDialog } from '../components/MoveVoceDialog';
import { elementKey, groupVoci, recomputeResult, subKey, type Changes, type VoceRow } from '../services/pricing';
import { toNumber } from '../services/cmeSheet';
import type { ResultadoItem, StatusItem } from '../types';

interface ResultsViewProps { onSelectElement: (id: string) => void }

export function ResultsView({ onSelectElement }: ResultsViewProps) {
  const { state, dispatch, getAllEffectiveResults, hierarchy } = useCme();
  const results = getAllEffectiveResults();

  const [tab, setTab] = useState<'computo' | 'categoria' | 'livello' | 'edificio' | 'dashboard'>('computo');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<StatusItem | 'ALL'>('ALL');
  const [filterBim, setFilterBim] = useState<'ALL' | 'BIM ON' | 'BIM OFF'>('ALL');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMenu, setExportMenu] = useState(false);
  const [addModelOpen, setAddModelOpen] = useState(false);
  const { setHierarchyOpen, showToast } = useApp();
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<{ row: VoceRow; scopeId: string } | null>(null);
  const [editingQty, setEditingQty] = useState<{ id: string; draft: string } | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  // elementi con le voci di prezzario nascoste (di default sono tutte visibili sotto l'elemento)
  const [hiddenVoci, setHiddenVoci] = useState<Set<string>>(new Set());
  const toggleVoci = (id: string) => setHiddenVoci(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const [editingNvpId, setEditingNvpId] = useState<string | null>(null);
  // selezione degli elementi (clic; Ctrl/Cmd + clic aggiunge o toglie; Maiusc + clic seleziona un intervallo)
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const anchor = useRef<string | null>(null);
  const [moving, setMoving] = useState<string[] | null>(null);
  // elemento aperto in modifica (nome, quantità e voci agganciate)
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === 'Escape' && !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'))) setSelected(new Set());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // inserimento di una nuova voce: livelli precompilati dalla riga su cui si è cliccato
  const [inserting, setInserting] = useState<{ defaults?: Record<string, string> } | null>(null);
  const defaultsOf = (r: ResultadoItem, upTo = Infinity) =>
    Object.fromEntries(activeItems(hierarchy).slice(0, upTo).map(l => [l.id, dimensionValue(r, l.id)]).filter(([, v]) => v));

  // Modifiche dirette al computo: ognuna è annullabile con Ctrl+Z
  const applyChanges = (changes: Changes, label: string) => {
    dispatch({ type: 'APPLY_CHANGES', payload: { ...changes, label } });
    showToast(`${label} · Ctrl+Z per annullare`, 'success');
  };
  const commitQty = (r: ResultadoItem) => {
    const q = toNumber(editingQty?.draft, NaN);
    setEditingQty(null);
    if (!(q >= 0) || q === r.quantitaElemento) return;
    applyChanges({ upsert: [recomputeResult({ ...r, quantitaElemento: q })], remove: [] }, `Quantità modificata: ${r.descrizioneElemento}`);
  };
  const askDelete = (ids: string[], what: string) => {
    if (ids.length > 1 && !window.confirm(`Eliminare ${what} e i suoi ${ids.length} elementi dal computo?

Puoi annullare con Ctrl+Z.`)) return;
    applyChanges({ upsert: [], remove: ids }, ids.length === 1 ? `Elemento eliminato: ${what}` : `${ids.length} elementi eliminati (${what})`);
  };
  const onRowClick = (e: React.MouseEvent, id: string) => {
    if (e.shiftKey && anchor.current) {
      const a = orderedIds.indexOf(anchor.current), b = orderedIds.indexOf(id);
      if (a >= 0 && b >= 0) {
        const range = orderedIds.slice(Math.min(a, b), Math.max(a, b) + 1);
        setSelected(prev => new Set(e.ctrlKey || e.metaKey ? [...prev, ...range] : range));
        return;
      }
    }
    anchor.current = id;
    if (e.ctrlKey || e.metaKey) setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    else setSelected(new Set([id]));
  };
  const openItemMenu = (e: React.MouseEvent, r: ResultadoItem) => {
    e.preventDefault();
    // clic destro su una riga non selezionata: diventa la selezione; su una selezionata: il menu vale per tutte
    const live = new Set(results.map(x => x.idElemento));
    const group = [...selected].filter(id => live.has(id));
    if (!selected.has(r.idElemento)) { setSelected(new Set([r.idElemento])); anchor.current = r.idElemento; }
    else if (group.length > 1) {
      setMenu({ x: e.clientX, y: e.clientY, items: [
        { header: true, label: `${group.length} elementi selezionati` },
        { label: 'Cambia posizione…', icon: <FolderInput size={13} />, onClick: () => setMoving(group) },
        { label: `Elimina ${group.length} elementi`, icon: <Trash2 size={13} />, danger: true, onClick: () => {
          if (window.confirm(`Eliminare ${group.length} elementi selezionati dal computo?\n\nPuoi annullare con Ctrl+Z.`)) {
            applyChanges({ upsert: [], remove: group }, `${group.length} elementi eliminati`);
            setSelected(new Set());
          }
        } },
      ] });
      return;
    }
    const keys = (r.subItems.length === 0 ? [elementKey(r)] : r.subItems.map(sub => subKey(r, sub)));
    const all = groupVoci(results);
    const items: MenuItem[] = [
      { header: true, label: r.descrizioneElemento },
      { label: 'Modifica quantità', icon: <Hash size={13} />, onClick: () => setEditingQty({ id: r.idElemento, draft: String(r.quantitaElemento).replace('.', ',') }) },
      { label: 'Modifica gruppo…', icon: <SquarePen size={13} />, onClick: () => setEditingElementId(r.idElemento) },
    ];
    // più voci: si gestiscono tutte da "Modifica gruppo"; con una sola voce resta la sostituzione rapida
    const uniqueKeys = [...new Set(keys)];
    if (uniqueKeys.length === 1) {
      const row = all.find(v => v.key === uniqueKeys[0]);
      if (row) items.push({ label: 'Sostituisci voce…', icon: <Repeat size={13} />, onClick: () => setReplaceTarget({ row, scopeId: r.idElemento }) });
    }
    items.push({ label: 'Cambia posizione…', icon: <FolderInput size={13} />, onClick: () => setMoving([r.idElemento]) });
    items.push({ label: 'Inserisci voce qui…', icon: <FilePlus2 size={13} />, onClick: () => setInserting({ defaults: defaultsOf(r) }) });
    if (r.status === 'NVP') items.push({ label: 'Modifica NVP…', icon: <Pencil size={13} />, onClick: () => setEditingNvpId(r.idElemento) });
    items.push({ label: "Parla con l'IA", icon: <MessageSquare size={13} />, onClick: () => onSelectElement(r.idElemento) });
    items.push({ label: 'Elimina elemento', icon: <Trash2 size={13} />, danger: true, onClick: () => askDelete([r.idElemento], r.descrizioneElemento) });
    setMenu({ x: e.clientX, y: e.clientY, items });
  };
  const openGroupMenu = (e: React.MouseEvent, g: { key: string; label: string; level: string; depth: number; count: number; open: boolean; ids: string[] }) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, items: [
      { header: true, label: `${g.level}: ${g.label} · ${g.count} elementi` },
      { label: g.open ? 'Comprimi' : 'Espandi', icon: <ChevronsUpDown size={13} />, onClick: () => toggleGroup(g.key) },
      { label: `Inserisci voce in "${g.label}"…`, icon: <FilePlus2 size={13} />, onClick: () => { const first = results.find(x => x.idElemento === g.ids[0]); setInserting({ defaults: first ? defaultsOf(first, g.depth + 1) : undefined }); } },
      { label: `Cambia posizione dei suoi ${g.count} elementi…`, icon: <FolderInput size={13} />, onClick: () => setMoving(g.ids) },
      { label: `Elimina "${g.label}" e i suoi ${g.count} elementi`, icon: <Trash2 size={13} />, danger: true, onClick: () => askDelete(g.ids, `${g.level} "${g.label}"`) },
    ] });
  };

  const editingNvpItem = editingNvpId ? state.resultados.get(editingNvpId) || (results.find(x => x.idElemento === editingNvpId)) : null;

  // Una tariffa NVP deve essere univoca (un solo codice e una sola descrizione): prima dell'esportazione si
  // segnalano i conflitti e si chiede se continuare comunque
  const confirmNvpOk = (): boolean => {
    const issues = nvpIssues(results);
    if (issues.totale === 0) return true;
    return window.confirm(
      `Ci sono ${issues.totale} conflitt${issues.totale === 1 ? 'o' : 'i'} nelle NVP:\n\n- ${describeNvpIssues(issues).join('\n- ')}\n\n` +
      'Due NVP non possono avere lo stesso codice o la stessa descrizione. Risolvili da Analisi Prezzi.\n\nEsportare comunque?',
    );
  };

  const handleExportXpwe = () => {
    setExportMenu(false);
    if (!confirmNvpOk()) return;
    try {
      const name = state.projectName || 'Computo Metrico';
      const out = buildXpwe(results, { projectName: name, fileName: `${name}.xpwe`, hierarchy, settings: state.settings });
      const url = URL.createObjectURL(new Blob([out.xml], { type: 'application/xml;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.replace(/[\\/:*?"<>|]+/g, '_')}.xpwe`;
      a.click();
      URL.revokeObjectURL(url);
      const w = out.warnings.length ? '\n\nAvvisi:\n- ' + out.warnings.join('\n- ') : '';
      alert(`XPWE esportato: ${out.stats.prezzi} voci di elenco prezzi (${out.stats.np} NP), ${out.stats.voci} voci di computo, ${out.stats.righe} righe di misura.${w}`);
    } catch (err: any) {
      alert(err.message || "Errore durante l'esportazione XPWE.");
    }
  };

  const handleExport = async () => {
    setExportMenu(false);
    if (!confirmNvpOk()) return;
    setIsExporting(true);
    try {
      const useTemplate = await hasTemplate();
      if (useTemplate) {
        await fillTemplateAndExport(results, 'Computo_Metrico_Generato.xlsx', state.rawBimOffData, hierarchy);
      } else {
        await exportExcel(results, 'Computo_Metrico.xlsx', hierarchy);
      }
    } catch (err: any) {
      alert(err.message || "Errore durante l'esportazione.");
    } finally {
      setIsExporting(false);
    }
  };

  const filtered = useMemo(() => {
    return results.filter(r => {
      const matchSearch = !search || [r.descrizioneElemento, r.edificio, r.livello, r.zona, r.categoria]
        .some(f => f.toLowerCase().includes(search.toLowerCase()));
      const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
      const matchBim = filterBim === 'ALL' || (r.bimStatus ?? 'BIM ON') === filterBim;
      return matchSearch && matchStatus && matchBim;
    });
  }, [results, search, filterStatus, filterBim]);
  const nBimOff = results.filter(r => r.bimStatus === 'BIM OFF').length;

  const cols = useMemo(() => activeItems(hierarchy), [hierarchy]);
  const grandTotal = filtered.reduce((s, r) => s + r.total, 0);

  const kpi = useMemo(() => ({ total: results.reduce((s, r) => s + r.total, 0) }), [results]);

  const TABS = [
    { id: 'computo', label: 'Computo' },
    { id: 'categoria', label: labelOf(hierarchy, 'cat') },
    { id: 'livello', label: labelOf(hierarchy, 'wbs2') },
    { id: 'edificio', label: labelOf(hierarchy, 'wbs1') },
    { id: 'dashboard', label: 'Dashboard' },
  ] as const;

  const maxTotal = useMemo(() => Math.max(1, ...filtered.map(r => r.total)), [filtered]);
  const rows = useMemo(() => buildLedgerRows(filtered, cols, collapsed), [filtered, cols, collapsed]);
  const orderedIds = useMemo(() => rows.flatMap(r => (r.kind === 'item' ? [r.result.idElemento] : [])), [rows]);
  const toggleGroup = (key: string) => setCollapsed(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const nStatus = (s: StatusItem) => results.filter(r => r.status === s).length;

  const FILTERS: { id: StatusItem | 'ALL'; label: string; n?: number }[] = [
    { id: 'ALL', label: 'Tutte', n: results.length },
    { id: 'OK', label: 'OK', n: nStatus('OK') },
    { id: 'NVP', label: 'NVP', n: nStatus('NVP') },
    { id: 'ALERT', label: 'Alert', n: nStatus('ALERT') },
    { id: 'NAO_ENCONTRADO', label: 'Non trovate', n: nStatus('NAO_ENCONTRADO') },
  ];

  const toolBtn = 'flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-semibold transition-colors border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10';

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#0B1018] text-slate-900 dark:text-slate-100">
      {/* Sezioni del riepilogo e azioni */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 border-b border-slate-200 dark:border-white/10">
        <div className="flex gap-0.5">
          {TABS.map(t => (
            <button
              key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-1 rounded text-[12px] font-semibold transition-colors ${tab === t.id ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'}`}
            >{t.label}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setInserting({})} className={toolBtn} title="Inserisci una nuova voce di prezzario o una NVP nel computo">
            <FilePlus2 size={13} /> Inserisci voce
          </button>
          <button onClick={() => setAddModelOpen(true)} className={toolBtn} title="Unisci un altro modello Revit (es. FM, LUCE) a questo computo">
            <Layers size={13} /> Aggiungi modello
          </button>
          <div className="relative">
            <button
              onClick={() => setExportMenu(o => !o)}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: '#0F3460' }}
            >
              <Download size={13} />
              {isExporting ? 'Esportazione…' : 'Esporta'}
              <ChevronDown size={13} />
            </button>
            {exportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setExportMenu(false)} />
                <div className="absolute right-0 mt-1 w-56 z-50 rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2B] shadow-xl overflow-hidden text-slate-900 dark:text-white">
                  <button onClick={handleExport} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-white/10">
                    <FileSpreadsheet size={16} className="text-emerald-600" />
                    <span><span className="block text-xs font-semibold">Excel</span><span className="block text-[11px] text-slate-500 dark:text-slate-400">Modello Rilo (.xlsx)</span></span>
                  </button>
                  <button onClick={handleExportXpwe} className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-white/10 border-t border-slate-200 dark:border-white/10">
                    <FileCode2 size={16} className="text-orange-500" />
                    <span><span className="block text-xs font-semibold">XPWE</span><span className="block text-[11px] text-slate-500 dark:text-slate-400">Interscambio PriMus (.xpwe)</span></span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Computo tab */}
      {tab === 'computo' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 border-b border-slate-200 dark:border-white/10 text-[12px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span>Livelli:</span>
              {cols.map((c, i) => (
                <span key={c.id} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden="true">›</span>}
                  <span className="px-2 py-0.5 rounded border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100">{i + 1} {c.label}</span>
                </span>
              ))}
              <button onClick={() => setHierarchyOpen(true)} className="ml-1 underline underline-offset-2 hover:text-slate-800 dark:hover:text-white">modifica</button>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setCollapsed(new Set(allGroupKeys(filtered, cols)))} className="px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-white/10">Comprimi</button>
              <button onClick={() => setCollapsed(new Set())} className="px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-white/10">Espandi</button>
              <span className="mx-1 text-slate-300 dark:text-white/20">|</span>
              <button onClick={() => setHiddenVoci(new Set(filtered.map(r => r.idElemento)))} className="px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-white/10" title="Nascondi le voci di prezzario sotto ogni elemento">Nascondi voci</button>
              <button onClick={() => setHiddenVoci(new Set())} className="px-2 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-white/10" title="Mostra le voci di prezzario sotto ogni elemento">Mostra voci</button>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-0.5">
                {FILTERS.map(f => (
                  <button
                    key={f.id} onClick={() => setFilterStatus(f.id)}
                    className={`px-2 py-0.5 rounded text-[12px] ${filterStatus === f.id ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/10'} ${f.id === 'NAO_ENCONTRADO' && (f.n ?? 0) > 0 ? 'text-red-700 dark:text-red-400' : ''}`}
                  >{f.label}{f.id !== 'ALL' ? ` ${f.n}` : ''}</button>
                ))}
              </div>
              {nBimOff > 0 && (
                <div className="flex items-center gap-0.5 pl-2 border-l border-slate-200 dark:border-white/10">
                  {([['ALL', 'Tutti'], ['BIM ON', `BIM ON ${results.length - nBimOff}`], ['BIM OFF', `BIM OFF ${nBimOff}`]] as const).map(([id, label]) => (
                    <button
                      key={id} onClick={() => setFilterBim(id)}
                      className={`px-2 py-0.5 rounded text-[12px] ${filterBim === id ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/10'}`}
                    >{label}</button>
                  ))}
                </div>
              )}
              <div className="relative">
                <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search} onChange={e => setSearch(e.target.value)} placeholder="Cerca…"
                  className="w-48 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/15 rounded pl-7 pr-2 py-1 text-[12px] text-slate-900 dark:text-white outline-none focus:border-[#0F3460]"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <LedgerTable
              rows={rows} maxTotal={maxTotal} hiddenVoci={hiddenVoci} editingQty={editingQty}
              selected={selected} onRowClick={onRowClick} onToggleGroup={toggleGroup} onToggleVoci={toggleVoci}
              onGroupMenu={openGroupMenu} onItemMenu={openItemMenu} onEditQty={setEditingQty}
              onCommitQty={commitQty} onEditNvp={setEditingNvpId} empty={results.length === 0}
            />
          </div>

          <div className="shrink-0 flex items-center justify-between px-4 py-1.5 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0E1522] text-[12px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-3">
              <span>{filtered.length.toLocaleString('it-IT')} elementi{filtered.length !== results.length ? ` su ${results.length.toLocaleString('it-IT')}` : ''}</span>
              {selected.size > 0 && (
                <span className="flex items-center gap-2 border-l border-slate-300 pl-3 dark:border-white/15">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{selected.size} selezionat{selected.size === 1 ? 'o' : 'i'}</span>
                  <button onClick={() => setMoving([...selected])} className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white">Cambia posizione</button>
                  <button onClick={() => setSelected(new Set())} className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white">Deseleziona</button>
                </span>
              )}
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">Totale {eur(grandTotal)}</span>
          </div>
        </div>
      )}

      {tab === 'categoria' && <TotalsByTab results={results} by="categoria" hierarchy={hierarchy} total={kpi.total} showTotalRow />}

      {tab === 'edificio' && <TotalsByTab results={results} by="edificio" hierarchy={hierarchy} total={kpi.total} />}

      {tab === 'livello' && <LivelloTab results={results} hierarchy={hierarchy} />}

      {tab === 'dashboard' && <DashboardTab results={results} hierarchy={hierarchy} />}

      {menu && <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={() => setMenu(null)} />}
      {replaceTarget && (
        <ReplaceVoceDialog
          row={replaceTarget.row} results={results} scopeId={replaceTarget.scopeId}
          onClose={() => setReplaceTarget(null)}
          onApply={(changes, scope) => {
            applyChanges(changes, `Voce sostituita in ${changes.upsert.length} element${changes.upsert.length === 1 ? 'o' : 'i'}${scope === 'one' ? '' : ' (tutte le voci uguali)'}`);
            setReplaceTarget(null);
          }}
        />
      )}
      {editingElementId && results.find(x => x.idElemento === editingElementId) && (
        <ElementDialog
          mode="edit" element={results.find(x => x.idElemento === editingElementId)!}
          onClose={() => setEditingElementId(null)}
          onApply={(changes, label) => { applyChanges(changes, label ?? 'Gruppo modificato'); setEditingElementId(null); }}
        />
      )}
      {inserting && (
        <ElementDialog
          defaults={inserting.defaults}
          onClose={() => setInserting(null)}
          onApply={changes => { applyChanges(changes, 'Voce inserita nel computo'); setInserting(null); }}
        />
      )}
      {moving && (
        <MoveVoceDialog
          ids={moving} onClose={() => setMoving(null)}
          onApply={changes => { applyChanges(changes, `Posizione modificata: ${changes.upsert.length} element${changes.upsert.length === 1 ? 'o' : 'i'}`); setMoving(null); }}
        />
      )}
      {addModelOpen && <AddModelDialog onClose={() => setAddModelOpen(false)} />}

      {/* Edit NVP Modal */}
      {editingNvpItem && (
        <NvpBuilderModal
          elemento={{ descricao: editingNvpItem.descrizioneElemento, edificio: editingNvpItem.edificio, livello: editingNvpItem.livello }}
          initialNvpDetails={editingNvpItem.nvpDetails || {
            materiali: [{ 
              id: '1', 
              descrizione: editingNvpItem.descrizioneElemento, 
              um: editingNvpItem.unidade || 'cad', 
              quantita: 1, 
              prezzoUnitario: editingNvpItem.valoreUnitario 
            }],
            scontoPercentuale: 0,
            manoDOpera: [],
            noleggi: [],
            trasportiPercentuale: 0,
            speseGeneraliPercentuale: 0,
            utiliPercentuale: 0,
            fonte: editingNvpItem.originePrezzo
          }}
          onConfirm={(valoreUnitario, originePrezzo, nvpDetails) => {
            const updated = buildNvpResult(
              {
                idUnico: editingNvpItem.idElemento,
                edificio: editingNvpItem.edificio,
                livello: editingNvpItem.livello,
                zona: editingNvpItem.zona,
                descricao: editingNvpItem.descrizioneElemento,
                tariffa: editingNvpItem.tariffaOriginal || '',
                quantita: editingNvpItem.quantitaElemento,
                fatorWBS: 1,
                countRevit: editingNvpItem.quantitaElemento
              }, 
              valoreUnitario, 
              originePrezzo
            );
            updated.nvpDetails = nvpDetails;
            dispatch({ type: 'ADD_RESULTADO', payload: updated });
            setEditingNvpId(null);
          }}
          onSkip={() => setEditingNvpId(null)}
        />
      )}
    </div>
  );
}
