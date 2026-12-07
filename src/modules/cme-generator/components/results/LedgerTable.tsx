import type React from 'react';
import { Pencil } from 'lucide-react';
import { ExpandableText } from '../ExpandableText';
import { eur, fmt } from '../../lib/format';
import type { buildLedgerRows } from '../../lib/ledger';
import { nvpText } from '../../services/pricing';
import type { ResultadoItem, StatusItem } from '../../types';

const STATUS_CHIP: Record<StatusItem, { label: string; className: string }> = {
  OK:             { label: 'OK',          className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  ALERT:          { label: 'Alert',       className: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' },
  NAO_ENCONTRADO: { label: 'Non trovata', className: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300' },
  NVP:            { label: 'NVP',         className: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300' },
};

export type LedgerRow = ReturnType<typeof buildLedgerRows>[number];
export type GroupRow = Extract<LedgerRow, { kind: 'group' }>;

interface LedgerTableProps {
  rows: LedgerRow[];
  maxTotal: number;
  hiddenVoci: Set<string>;
  editingQty: { id: string; draft: string } | null;
  /** Elementi selezionati (Ctrl/Maiusc + clic per selezionarne più di uno) */
  selected: Set<string>;
  onRowClick: (e: React.MouseEvent, id: string) => void;
  onToggleGroup: (key: string) => void;
  onToggleVoci: (id: string) => void;
  onGroupMenu: (e: React.MouseEvent, g: GroupRow) => void;
  onItemMenu: (e: React.MouseEvent, r: ResultadoItem) => void;
  onEditQty: (q: { id: string; draft: string } | null) => void;
  onCommitQty: (r: ResultadoItem) => void;
  onEditNvp: (id: string) => void;
  /** Il computo non ha ancora nessun elemento */
  empty?: boolean;
}

const SEL_TONE = 'bg-sky-50 shadow-[inset_3px_0_0_#0F3460] dark:bg-sky-400/10 dark:shadow-[inset_3px_0_0_#38bdf8]';
// Ctrl/Maiusc + clic selezionano più righe: non devono selezionare anche il testo
const noTextSelect = (e: React.MouseEvent) => { if (e.shiftKey || e.ctrlKey || e.metaKey) e.preventDefault(); };

/** Tabella del computo: gruppi gerarchici, elementi e relative voci di prezzario */
export function LedgerTable({ rows, maxTotal, hiddenVoci, editingQty, selected, onRowClick, onToggleGroup, onToggleVoci, onGroupMenu, onItemMenu, onEditQty, onCommitQty, onEditNvp, empty }: LedgerTableProps) {
  return (
          <div className="flex-1 overflow-auto">
            <table className="w-full text-[12px] border-collapse table-fixed min-w-[900px]">
              <colgroup>
                <col style={{ width: 130 }} /><col /><col style={{ width: 70 }} /><col style={{ width: 54 }} />
                <col style={{ width: 96 }} /><col style={{ width: 190 }} /><col style={{ width: 110 }} />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#0E1522]">
                <tr className="text-left text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-1.5 font-semibold border-b border-slate-200 dark:border-white/10">Tariffa</th>
                  <th className="py-1.5 font-semibold border-b border-slate-200 dark:border-white/10">Descrizione</th>
                  <th className="py-1.5 font-semibold text-right border-b border-slate-200 dark:border-white/10">Q.tà</th>
                  <th className="py-1.5 pl-3 font-semibold border-b border-slate-200 dark:border-white/10">UM</th>
                  <th className="py-1.5 font-semibold text-right border-b border-slate-200 dark:border-white/10">Prezzo</th>
                  <th className="py-1.5 pl-5 font-semibold border-b border-slate-200 dark:border-white/10">Importo</th>
                  <th className="py-1.5 pl-3 font-semibold border-b border-slate-200 dark:border-white/10">Stato</th>
                </tr>
              </thead>
              <tbody>
                {rows.flatMap(row => {
                  if (row.kind === 'group') {
                    const tone = row.depth === 0 ? 'bg-slate-100 dark:bg-[#141D2E]' : row.depth === 1 ? 'bg-slate-50 dark:bg-[#101827]' : 'bg-slate-50/60 dark:bg-[#0E1522]';
                    return [(
                      <tr key={`g-${row.key}`} onClick={() => onToggleGroup(row.key)} onContextMenu={e => onGroupMenu(e, row)} className={`cursor-pointer border-t border-slate-200 dark:border-white/10 ${tone} hover:bg-slate-200/60 dark:hover:bg-white/5`}>
                        <td colSpan={5} className="py-1.5 font-semibold" style={{ paddingLeft: 16 + row.depth * 18 }}>
                          <span className="inline-block w-4 text-slate-400">{row.open ? '▾' : '▸'}</span>
                          {row.label}
                          <span className="ml-2 font-normal text-[11px] text-slate-500 dark:text-slate-400">{row.level} · {row.count}</span>
                        </td>
                        <td className="py-1.5 pl-5 font-mono tabular-nums font-semibold">{eur(row.total)}</td>
                        <td />
                      </tr>
                    )];
                  }
                  const r = row.result;
                  const chip = STATUS_CHIP[r.status];
                  const subs = r.subItems ?? [];
                  const single = subs.length === 1 ? subs[0] : null;
                  const rowTone = r.status === 'NAO_ENCONTRADO' ? 'bg-red-50 dark:bg-red-500/10' : r.status === 'ALERT' ? 'bg-amber-50 dark:bg-amber-500/10' : '';
                  const pad = 16 + row.depth * 18;
                  const isSel = selected.has(r.idElemento);
                  const out = [(
                    <tr key={`i-${r.idElemento}`} onClick={e => onRowClick(e, r.idElemento)} onMouseDown={noTextSelect} onContextMenu={e => onItemMenu(e, r)} aria-selected={isSel} className={`cursor-pointer border-t border-slate-100 dark:border-white/5 ${isSel ? SEL_TONE : `hover:bg-slate-50 dark:hover:bg-white/5 ${rowTone}`}`}>
                      <td className="py-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate" style={{ paddingLeft: pad - 4 }}>
                        {subs.length > 0 ? (
                          <button
                            onClick={e => { e.stopPropagation(); onToggleVoci(r.idElemento); }}
                            className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white" title={hiddenVoci.has(r.idElemento) ? 'Mostra le voci di prezzario' : 'Nascondi le voci di prezzario'}
                          >
                            <span className="inline-block w-3 text-slate-400">{hiddenVoci.has(r.idElemento) ? '▸' : '▾'}</span>
                            {hiddenVoci.has(r.idElemento) && single ? (single.codicePrezzarioTarget || 'NVP') : `${subs.length} voc${subs.length === 1 ? 'e' : 'i'}`}
                          </button>
                        ) : (
                          <span className="pl-4">{r.status === 'NVP' ? (r.tariffaOriginal || 'NVP') : (r.tariffaOriginal || '—')}</span>
                        )}
                      </td>
                      <td className="py-1.5 pr-3">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <span className={`shrink-0 mt-0.5 px-1 rounded text-[9px] font-bold tracking-wide border ${r.bimStatus === 'BIM OFF' ? 'border-violet-400 text-violet-700 bg-violet-50 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/40' : 'border-slate-300 text-slate-500 dark:border-white/15 dark:text-slate-400'}`} title={r.bimStatus === 'BIM OFF' ? 'Inserito a mano, non presente nel modello Revit' : 'Estratto dal modello Revit'}>
                            {r.bimStatus === 'BIM OFF' ? 'BIM OFF' : 'BIM ON'}
                          </span>
                          <ExpandableText text={r.descrizioneElemento} className="flex-1 font-medium" />
                          {subs.length > 1 && r.tariffaOriginal && <span className="shrink-0 mt-0.5 font-mono text-[10px] text-slate-400 dark:text-slate-500" title="Codice del gruppo: gli elementi con lo stesso codice condividono le voci">{r.tariffaOriginal}</span>}
                        </div>
                        {r.status === 'NAO_ENCONTRADO' && r.notes && <ExpandableText text={r.notes} className="text-[11px] text-red-700 dark:text-red-300" />}
                      </td>
                      <td className="py-1.5 text-right font-mono tabular-nums" onClick={e => { if (editingQty?.id === r.idElemento) e.stopPropagation(); }} onDoubleClick={e => { e.stopPropagation(); onEditQty({ id: r.idElemento, draft: String(r.quantitaElemento).replace('.', ',') }); }} title="Doppio clic per modificare la quantità">
                        {editingQty?.id === r.idElemento ? (
                          <input
                            autoFocus onFocus={e => e.target.select()} value={editingQty.draft}
                            onChange={e => onEditQty({ id: r.idElemento, draft: e.target.value })}
                            onBlur={() => onCommitQty(r)}
                            onKeyDown={e => { if (e.key === 'Enter') onCommitQty(r); if (e.key === 'Escape') onEditQty(null); }}
                            className="w-[64px] text-right bg-white dark:bg-white/10 border border-[#0F3460] rounded px-1 py-0 text-[12px] outline-none"
                          />
                        ) : r.quantitaElemento.toLocaleString('it-IT', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-1.5 pl-3 text-slate-500 dark:text-slate-400">{r.unidade}</td>
                      <td className="py-1.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">{r.status === 'NAO_ENCONTRADO' ? '—' : fmt(r.valoreUnitario)}</td>
                      <td className="py-1.5 pl-5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 shrink-0 rounded bg-slate-200 dark:bg-white/10">
                            <div className="h-1.5 rounded bg-[#0F3460] dark:bg-sky-400" style={{ width: `${Math.max(2, (r.total / maxTotal) * 100)}%` }} />
                          </div>
                          <span className="font-mono tabular-nums">{r.status === 'NAO_ENCONTRADO' ? '—' : fmt(r.total)}</span>
                        </div>
                      </td>
                      <td className="py-1.5 pl-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${chip.className}`}>{chip.label}</span>
                          {r.status === 'NVP' && (
                            <button
                              onClick={e => { e.stopPropagation(); onEditNvp(r.idElemento); }}
                              className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10" title="Modifica NVP" aria-label="Modifica NVP"
                            ><Pencil size={12} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )];
                  if (subs.length > 0 && !hiddenVoci.has(r.idElemento)) {
                    subs.forEach((sub, i) => {
                      const q = r.quantitaElemento * (sub.quantitaComposizione || 1);
                      out.push(
                        <tr key={`s-${r.idElemento}-${i}`} onClick={e => onRowClick(e, r.idElemento)} onMouseDown={noTextSelect} onContextMenu={e => onItemMenu(e, r)} className={`cursor-pointer text-slate-500 dark:text-slate-400 ${isSel ? SEL_TONE : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                          <td className="py-1 font-mono text-[11px] truncate" style={{ paddingLeft: pad + 14 }}>{sub.codicePrezzarioTarget || 'NVP'}</td>
                          <td className="py-1 pr-3"><ExpandableText text={`↳ ${nvpText(sub.nvpDetails, sub.descrizionePrezzarioTarget)}`} /></td>
                          <td className="py-1 text-right font-mono tabular-nums">{q.toLocaleString('it-IT', { maximumFractionDigits: 2 })}</td>
                          <td className="py-1 pl-3">{sub.unidade || (sub as { um?: string }).um || ''}</td>
                          <td className="py-1 text-right font-mono tabular-nums">{fmt(sub.valoreUnitario)}</td>
                          <td className="py-1 pl-5 font-mono tabular-nums">{fmt(q * (sub.valoreUnitario || 0))}</td>
                          <td />
                        </tr>,
                      );
                    });
                  } else if (subs.length === 0 && r.status === 'NVP' && r.nvpDetails?.descrizione?.trim()) {
                    // NVP di un intero elemento: il testo della voce si mostra sotto, come per le altre voci
                    out.push(
                      <tr key={`s-${r.idElemento}-nvp`} onClick={e => onRowClick(e, r.idElemento)} onMouseDown={noTextSelect} onContextMenu={e => onItemMenu(e, r)} className={`cursor-pointer text-slate-500 dark:text-slate-400 ${isSel ? SEL_TONE : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                        <td className="py-1 font-mono text-[11px] truncate" style={{ paddingLeft: pad + 14 }}>{r.tariffaOriginal || 'NVP'}</td>
                        <td className="py-1 pr-3" colSpan={6}><ExpandableText text={`↳ ${r.nvpDetails.descrizione.trim()}`} /></td>
                      </tr>,
                    );
                  }
                  return out;
                })}
                {rows.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">{empty ? 'Il computo è vuoto. Usa "Inserisci voce" per aggiungere la prima voce.' : 'Nessun elemento corrisponde ai filtri.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>
  );
}
