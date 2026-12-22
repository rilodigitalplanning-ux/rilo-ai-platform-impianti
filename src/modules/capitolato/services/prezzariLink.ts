import type { SupabaseClient } from '@supabase/supabase-js';
import { getAnthropicClient, CLAUDE_MODEL } from '../../cme-generator/services/claudeService';
import type { Disciplina, TechnicalElement } from '../types';

/**
 * Collegamento elementi del capitolato ↔ voci di prezzario.
 * Ogni collegamento conserva il prezzario di provenienza (nome + codice): lo stesso
 * codice può indicare voci diverse in prezzari o edizioni diverse.
 */

export interface PrezzarioInfo {
  id: number;
  nome: string;
  dataImport: string;
  totalVoci: number;
}

export interface ElementVoce {
  id: number;
  element_id: string;
  prezzario_id: number | null;
  prezzario_nome: string;
  codice: string;
  descrizione: string;
  um: string;
  stato: 'proposta' | 'confermata' | 'rifiutata';
  ia_esito?: 'si' | 'forse' | 'no' | null;
  ia_nota?: string | null;
}

export interface VerificaProgress {
  done: number;
  total: number;
  label: string;
}

export interface VerificaRisultato {
  coppie: number;
  nuoveVoci: number;
  compatibili: number;
  dubbie: number;
  escluse: number;
  conIA: boolean;
  perElemento: { titolo: string; nuove: number; troncato: boolean }[];
}

const MAX_PER_QUERY = 500;

/** Un termine = parole (o radici) che devono comparire tutte; "-parola" la esclude. */
export function parseTermine(t: string): { include: string[]; exclude: string[] } {
  const words = t.toLowerCase().split(/\s+/).filter(Boolean);
  return {
    include: words.filter((w) => !w.startsWith('-')),
    exclude: words.filter((w) => w.startsWith('-')).map((w) => w.slice(1)).filter(Boolean),
  };
}

function hashTermini(termini: string[]): string {
  return [...termini].map((t) => t.trim().toLowerCase()).sort().join('|');
}

const cme = (c: SupabaseClient) => c.schema('cme_generator');
const cap = (c: SupabaseClient) => c.schema('capitolato');

export async function listPrezzari(client: SupabaseClient): Promise<PrezzarioInfo[]> {
  const { data, error } = await cme(client)
    .from('cme_prezzarios')
    .select('id, nome, data_import, total_voci')
    .order('data_import', { ascending: true });
  if (error) throw new Error(`Elenco prezzari non leggibile: ${error.message}`);
  return (data ?? []).map((r) => ({ id: r.id, nome: r.nome, dataImport: r.data_import, totalVoci: r.total_voci }));
}

type ElementRow = Pick<TechnicalElement, 'id' | 'titolo' | 'termini_ricerca' | 'descrizione' | 'caratteristiche_dimensionali' | 'tipo_impiego' | 'disciplina'>;

/**
 * Un prezzario serve una disciplina in base al nome: "...ELETTRICI" solo Elettrico, "...MEC" solo
 * Meccanico; gli altri (regionali, ecc.) contengono voci di entrambe.
 */
export function prezzarioServe(nome: string, disciplina: Disciplina = 'ELE'): boolean {
  const n = ` ${nome.toUpperCase()} `;
  if (/\bELETTRIC/.test(n)) return disciplina === 'ELE';
  if (/\bMEC\b|MECCANIC/.test(n)) return disciplina === 'MEC';
  return true;
}

/** Coppie elemento/prezzario da verificare: nuove, con prezzario ricaricato o con termini modificati. */
export async function trovaDaVerificare(client: SupabaseClient) {
  const [prezzari, els, log] = await Promise.all([
    listPrezzari(client),
    cap(client).from('technical_elements').select('id, titolo, termini_ricerca, descrizione, caratteristiche_dimensionali, tipo_impiego, disciplina'),
    cap(client).from('verifica_log').select('element_id, prezzario_id, prezzario_data_import, termini_hash'),
  ]);
  if (els.error) throw new Error(els.error.message);
  if (log.error) throw new Error(`Tabelle di collegamento mancanti: ${log.error.message}`);
  const done = new Map<string, { d: string | null; h: string }>();
  for (const l of log.data ?? []) done.set(`${l.element_id}|${l.prezzario_id}`, { d: l.prezzario_data_import, h: l.termini_hash });

  const elements = (els.data ?? []) as ElementRow[];
  const coppie: { el: ElementRow; pz: PrezzarioInfo }[] = [];
  for (const el of elements) {
    const termini = (el.termini_ricerca ?? []).filter((t) => t.trim());
    if (termini.length === 0) continue;
    const h = hashTermini(termini);
    for (const pz of prezzari) {
      if (!prezzarioServe(pz.nome, el.disciplina ?? 'ELE')) continue;
      const prev = done.get(`${el.id}|${pz.id}`);
      const same = prev && prev.h === h && prev.d && new Date(prev.d).getTime() === new Date(pz.dataImport).getTime();
      if (!same) coppie.push({ el, pz });
    }
  }
  return { prezzari, elements, coppie, senzaTermini: elements.filter((e) => !(e.termini_ricerca ?? []).some((t) => t.trim())).length };
}

async function cercaVoci(client: SupabaseClient, prezzarioId: number, termine: string) {
  const { include, exclude } = parseTermine(termine);
  if (include.length === 0) return { voci: [] as { id: number; codice: string; descrizione: string; um: string }[], troncato: false };
  let q = cme(client).from('cme_prezzario_voci').select('id, codice, descrizione, um').eq('prezzario_id', prezzarioId);
  for (const w of include) q = q.ilike('descrizione', `%${w}%`);
  for (const w of exclude) q = q.not('descrizione', 'ilike', `%${w}%`);
  const { data, error } = await q.limit(MAX_PER_QUERY);
  if (error) throw new Error(error.message);
  return { voci: data ?? [], troncato: (data?.length ?? 0) >= MAX_PER_QUERY };
}

export function iaDisponibile(): boolean {
  return Boolean(import.meta.env.VITE_ANTHROPIC_API_KEY);
}

type Esito = 'si' | 'forse' | 'no';
interface VoceCand { id: number; codice: string; descrizione: string; um: string }

/** Le voci che differiscono solo per numeri (sezioni, diametri, misure) si giudicano una volta sola. */
function raggruppa(voci: VoceCand[]) {
  const gr = new Map<string, VoceCand[]>();
  for (const v of voci) {
    const k = v.descrizione.toLowerCase().replace(/[0-9.,x×/]+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 220);
    gr.set(k, [...(gr.get(k) ?? []), v]);
  }
  return [...gr.values()];
}

async function giudicaConIA(el: ElementRow, gruppi: VoceCand[][]): Promise<Map<number, { esito: Esito; nota: string }>> {
  const out = new Map<number, { esito: Esito; nota: string }>();
  const client = getAnthropicClient();
  const system =
    (el.disciplina === 'MEC' ? "Sei un ingegnere impiantista meccanico italiano (HVAC, idrico sanitario, antincendio idrico) che compila capitolati tecnici. " : "Sei un ingegnere elettrico italiano che compila capitolati tecnici. ") + "Devi decidere se le voci di un prezzario (computo metrico) " +
    "descrivono lo STESSO tipo di fornitura/opera dell'elemento di capitolato indicato. Un elemento di capitolato è generico: copre tutte le " +
    "misure, sezioni e varianti dello stesso prodotto. Rispondi 'si' solo se la voce è chiaramente quel prodotto o una sua variante; " +
    "'forse' se è correlata o ambigua (es. solo posa, accessorio, prodotto simile); 'no' se è un'altra cosa. In caso di dubbio scegli 'forse', mai 'si'. " +
    "Rispondi SOLO con un array JSON: [{\"g\":numero,\"esito\":\"si|forse|no\",\"nota\":\"max 12 parole\"}].";
  const head =
    `ELEMENTO: ${el.titolo}\nDESCRIZIONE: ${(el.descrizione ?? '').slice(0, 500)}\n` +
    `IMPIEGO: ${(el.tipo_impiego ?? '').slice(0, 250)}\n`;
  const BATCH = 25;
  for (let i = 0; i < gruppi.length; i += BATCH) {
    const slice = gruppi.slice(i, i + BATCH);
    const list = slice
      .map((g, j) => `${j + 1}. [${g[0].um}] ${g[0].descrizione.replace(/\s+/g, ' ').slice(0, 400)}${g.length > 1 ? ` (+${g.length - 1} varianti simili)` : ''}`)
      .join('\n');
    const resp = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 4000,
      system,
      messages: [{ role: 'user', content: `${head}\nVOCI DEL PREZZARIO:\n${list}` }],
    });
    const text = resp.content.find((b) => b.type === 'text');
    const raw = text && text.type === 'text' ? text.text : '';
    const m = raw.match(/\[[\s\S]*\]/);
    if (!m) throw new Error("Risposta dell'IA non valida.");
    const arr = JSON.parse(m[0]) as { g: number; esito: Esito; nota?: string }[];
    for (const r of arr) {
      const g = slice[r.g - 1];
      if (!g || !['si', 'forse', 'no'].includes(r.esito)) continue;
      for (const v of g) out.set(v.id, { esito: r.esito, nota: (r.nota ?? '').slice(0, 160) });
    }
  }
  return out;
}

export async function eseguiVerifica(
  client: SupabaseClient,
  onProgress: (p: VerificaProgress) => void,
  conIA = true,
): Promise<VerificaRisultato> {
  if (conIA && !iaDisponibile()) throw new Error('Chiave API Anthropic non configurata (VITE_ANTHROPIC_API_KEY nel file .env).');
  const { coppie } = await trovaDaVerificare(client);
  const perEl = new Map<string, { titolo: string; nuove: number; troncato: boolean }>();
  let nuoveVoci = 0;
  let compatibili = 0;
  let dubbie = 0;
  let escluse = 0;
  let done = 0;
  onProgress({ done, total: coppie.length, label: '' });

  const work = async ({ el, pz }: (typeof coppie)[number]) => {
    const termini = (el.termini_ricerca ?? []).filter((t) => t.trim());
    const found = new Map<string, { id: number; codice: string; descrizione: string; um: string }>();
    let troncato = false;
    for (const t of termini) {
      const r = await cercaVoci(client, pz.id, t);
      troncato = troncato || r.troncato;
      for (const v of r.voci) found.set(v.codice, v);
    }
    const cand = [...found.values()];
    const giudizi = conIA && cand.length > 0 ? await giudicaConIA(el, raggruppa(cand)) : new Map<number, { esito: Esito; nota: string }>();
    const rows = cand.map((v) => {
      const g = giudizi.get(v.id);
      // 'no' dell'IA: la voce resta registrata come rifiutata (visibile, non ripropone)
      const stato = g?.esito === 'no' ? 'rifiutata' : 'proposta';
      if (g?.esito === 'no') escluse++;
      else if (g?.esito === 'forse') dubbie++;
      else compatibili++;
      return {
        element_id: el.id,
        prezzario_id: pz.id,
        prezzario_nome: pz.nome,
        codice: v.codice,
        descrizione: v.descrizione,
        um: v.um,
        stato,
        ia_esito: g?.esito ?? null,
        ia_nota: g?.nota ?? null,
      };
    });
    let nuove = 0;
    for (let i = 0; i < rows.length; i += 200) {
      // ignoreDuplicates: le voci già presenti (anche rifiutate dall'utente) non vengono toccate
      const { data, error } = await cap(client)
        .from('element_voci')
        .upsert(rows.slice(i, i + 200), { onConflict: 'element_id,prezzario_nome,codice', ignoreDuplicates: true })
        .select('id');
      if (error) throw new Error(error.message);
      nuove += data?.length ?? 0;
    }
    const { error: le } = await cap(client).from('verifica_log').upsert({
      element_id: el.id,
      prezzario_id: pz.id,
      prezzario_data_import: pz.dataImport,
      termini_hash: hashTermini(termini),
      checked_at: new Date().toISOString(),
    });
    if (le) throw new Error(le.message);
    nuoveVoci += nuove;
    const cur = perEl.get(el.id) ?? { titolo: el.titolo, nuove: 0, troncato: false };
    cur.nuove += nuove;
    cur.troncato = cur.troncato || troncato;
    perEl.set(el.id, cur);
    done++;
    onProgress({ done, total: coppie.length, label: `${el.titolo} · ${pz.nome}` });
  };

  const queue = [...coppie];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) await work(c);
    }),
  );
  return { coppie: coppie.length, nuoveVoci, compatibili, dubbie, escluse, conIA, perElemento: [...perEl.values()].sort((a, b) => b.nuove - a.nuove) };
}

export async function vociDellElemento(client: SupabaseClient, elementId: string): Promise<ElementVoce[]> {
  const { data, error } = await cap(client)
    .from('element_voci')
    .select('*')
    .eq('element_id', elementId)
    .order('prezzario_nome')
    .order('codice')
    .limit(5000);
  if (error) throw new Error(error.message);
  return (data ?? []) as ElementVoce[];
}

export async function impostaStato(client: SupabaseClient, ids: number[], stato: ElementVoce['stato']) {
  const { error } = await cap(client).from('element_voci').update({ stato }).in('id', ids);
  if (error) throw new Error(error.message);
}
