import PizZip from 'pizzip';
import type { ComposerItem, MaterialCategory, TechnicalElement } from '../types';

/**
 * Esporta il capitolato in un .docx "grezzo" che porta con sé gli stili del template Rilo
 * (Titolo1/2/3 con numerazione, Normale, Paragrafoelenco, elenchi puntati). Copiandolo e incollandolo
 * nel documento finale, Word applica gli stessi stili e il testo prende l'aspetto del template.
 * La base (public/capitolato-base.docx) è il template senza contenuto, copertina, intestazioni e immagini.
 */

const BULLET_NUM_ID = 3; // elenco puntato del template (numbering.xml)
const EMU_PER_CM = 360000;
const MAX_IMG_CM = 8;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const run = (text: string, bold = false) =>
  `<w:r>${bold ? '<w:rPr><w:b/><w:i/></w:rPr>' : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;

const para = (style: string, inner: string, extra = '') =>
  `<w:p><w:pPr><w:pStyle w:val="${style}"/>${extra}</w:pPr>${inner}</w:p>`;

const heading = (level: 1 | 2 | 3, text: string, pageBreak = false) =>
  para(`Titolo${level}`, run(text), pageBreak ? '<w:pageBreakBefore/>' : '');
const label = (text: string) => para('Normale', run(text, true), '<w:keepNext/>');
const body = (text: string) => para('Normale', run(text), '<w:jc w:val="both"/>');
const bullet = (text: string) =>
  para('Paragrafoelenco', run(text), `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${BULLET_NUM_ID}"/></w:numPr><w:jc w:val="both"/>`);

const BULLET_RE = /^\s*(?:[-–—•*▪●]|\d+[.)]|[a-z][.)])\s+/;
// sottotitolo = riga tutta maiuscola senza cifre (es. "MATERIALI") o breve e terminata da ":"; le sigle di norma (EN 50173-1) non lo sono
const isSubheading = (l: string) =>
  (l === l.toUpperCase() && /[A-ZÀ-Ý]{4}/.test(l) && !/\d/.test(l) && l.length < 90) || (/:$/.test(l) && l.length < 70);

/** Testo libero → paragrafi: elenco per le righe con trattino/numero, grassetto per i sottotitoli. */
function textBlocks(text?: string): string {
  if (!text) return '';
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      if (BULLET_RE.test(l)) return bullet(l.replace(BULLET_RE, ''));
      if (isSubheading(l)) return label(l);
      return body(l);
    })
    .join('');
}

/** Ogni riga è una voce di elenco puntato (le norme): niente grassetto, nessun riconoscimento di sottotitoli. */
function allBullets(text?: string): string {
  if (!text) return '';
  return text
    .split(/\r?\n/)
    .map((l) => l.trim().replace(BULLET_RE, ''))
    .filter(Boolean)
    .map(bullet)
    .join('');
}

function caratteristiche(text?: string): string {
  if (!text) return '';
  const t = text.trim();
  if (t.startsWith('[')) {
    try {
      const arr = JSON.parse(t) as { nome?: string; valore?: string }[];
      return arr.map((r) => bullet(r.nome ? `${r.nome}: ${r.valore ?? ''}` : String(r.valore ?? ''))).join('');
    } catch {
      /* testo semplice */
    }
  }
  return textBlocks(text);
}

const SECTIONS: { key: keyof TechnicalElement; title: string; fn?: (t?: string) => string }[] = [
  { key: 'caratteristiche_dimensionali', title: 'Caratteristiche dimensionali specifiche o desumibili da progetto' },
  { key: 'riferimenti_normativi', title: 'Riferimenti normativi, marcature e marchi', fn: allBullets },
  { key: 'caratteristiche_tecniche', title: 'Caratteristiche tecniche di qualità generali', fn: caratteristiche },
  { key: 'tipo_impiego', title: 'Tipo di impiego' },
  { key: 'modalita_installazione', title: 'Modalità di installazione' },
  { key: 'controlli_collaudi', title: 'Controlli e collaudi' },
  { key: 'documentazione', title: 'Documentazione allegata al prodotto' },
];

interface Img {
  rId: string;
  file: string;
  cx: number;
  cy: number;
}

async function loadImage(src: string): Promise<{ bytes: Uint8Array; ext: 'png' | 'jpeg'; w: number; h: number } | null> {
  try {
    let bytes: Uint8Array;
    let ext: 'png' | 'jpeg' = 'png';
    if (src.startsWith('data:')) {
      const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.*)$/i.exec(src);
      if (!m) return null;
      ext = /jpe?g/i.test(m[1]) ? 'jpeg' : 'png';
      const bin = atob(m[2]);
      bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    } else {
      const r = await fetch(src);
      if (!r.ok) return null;
      const blob = await r.blob();
      ext = /jpe?g/i.test(blob.type) ? 'jpeg' : 'png';
      bytes = new Uint8Array(await blob.arrayBuffer());
    }
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: `image/${ext}` }));
    const dim = await new Promise<{ w: number; h: number }>((res, rej) => {
      const im = new Image();
      im.onload = () => res({ w: im.naturalWidth || 4, h: im.naturalHeight || 3 });
      im.onerror = rej;
      im.src = url;
    }).finally(() => URL.revokeObjectURL(url));
    return { bytes, ext, ...dim };
  } catch {
    return null;
  }
}

const imageXml = (img: Img, n: number) => {
  const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  return (
    `<w:p><w:pPr><w:pStyle w:val="Normale"/><w:keepNext/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>` +
    `<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${img.cx}" cy="${img.cy}"/>` +
    `<wp:docPr id="${1000 + n}" name="Immagine ${n}"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="${A}" noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
    `<a:graphic xmlns:a="${A}"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:nvPicPr><pic:cNvPr id="${1000 + n}" name="${img.file}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="${img.rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${img.cx}" cy="${img.cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
  );
};

/**
 * Raggruppa gli elementi per categoria (nell'ordine delle categorie della libreria) e, dentro ogni
 * categoria, in ordine alfabetico. Se ci sono capitoli, il riordino avviene dentro ciascun capitolo.
 */
export function ordinaPerCategoria(items: ComposerItem[], materials: TechnicalElement[], categories: Pick<MaterialCategory, 'id'>[]): ComposerItem[] {
  const catIndex = (item: ComposerItem) => {
    const i = categories.findIndex((c) => c.id === materials.find((m) => m.id === item.elementId)?.category_id);
    return i < 0 ? categories.length : i; // senza categoria: in fondo
  };
  const alfa = (a: ComposerItem, b: ComposerItem) => a.title.localeCompare(b.title, 'it', { sensitivity: 'base', numeric: true });
  const out: ComposerItem[] = [];
  let gruppo: ComposerItem[] = [];
  const chiudi = () => {
    out.push(...gruppo.sort((a, b) => catIndex(a) - catIndex(b) || alfa(a, b)));
    gruppo = [];
  };
  for (const it of items) {
    if (it.type === 'chapter') {
      chiudi();
      out.push(it);
    } else {
      gruppo.push({ ...it, title: materials.find((m) => m.id === it.elementId)?.titolo ?? it.title });
    }
  }
  chiudi();
  return out;
}

export async function buildStyledDocx(items: ComposerItem[], materials: TechnicalElement[], categories: Pick<MaterialCategory, 'id'>[] = []): Promise<Blob> {
  items = ordinaPerCategoria(items, materials, categories);
  const baseUrl = `${import.meta.env.BASE_URL || '/'}capitolato-base.docx`;
  const res = await fetch(baseUrl);
  if (!res.ok) throw new Error('Base Word non trovata (capitolato-base.docx)');
  const zip = new PizZip(await res.arrayBuffer());

  const hasChapters = items.some((i) => i.type === 'chapter');
  const elLevel: 2 | 3 = hasChapters ? 3 : 2;
  const images: Img[] = [];
  let rels = zip.file('word/_rels/document.xml.rels')!.asText();
  let ctypes = zip.file('[Content_Types].xml')!.asText();
  let out = '';
  let first = true;

  for (const item of items) {
    if (item.type === 'chapter') {
      out += heading(2, item.title, !first);
      first = false;
      continue;
    }
    const m = materials.find((x) => x.id === item.elementId);
    if (!m) continue;
    // ogni elemento inizia in una pagina nuova (tranne il primo)
    out += heading(elLevel, m.titolo || item.title, !first);
    first = false;

    if (m.image) {
      const li = await loadImage(m.image);
      if (li) {
        const n = images.length + 1;
        const file = `capitolato_img${n}.${li.ext}`;
        const rId = `rIdImg${n}`;
        zip.file(`word/media/${file}`, li.bytes);
        rels = rels.replace('</Relationships>', `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${file}"/></Relationships>`);
        if (!new RegExp(`Extension="${li.ext}"`, 'i').test(ctypes)) {
          ctypes = ctypes.replace('<Override', `<Default Extension="${li.ext}" ContentType="image/${li.ext}"/><Override`);
        }
        const cm = Math.min(MAX_IMG_CM, (li.w / li.h) * 6);
        const img: Img = { rId, file, cx: Math.round(cm * EMU_PER_CM), cy: Math.round((cm * li.h * EMU_PER_CM) / li.w) };
        images.push(img);
        out += imageXml(img, n);
      }
    }

    out += textBlocks(m.descrizione);
    for (const s of SECTIONS) {
      const v = m[s.key] as string | undefined;
      if (!v || !v.trim()) continue;
      out += label(s.title) + (s.fn ? s.fn(v) : textBlocks(v));
    }
    const marca = (m.marca || '').trim();
    if (marca) {
      out += label('Marca/che di riferimento') + body(/simile/i.test(marca) ? marca : `${marca} o SIMILE`);
    }
  }

  const doc = zip.file('word/document.xml')!.asText();
  const start = doc.indexOf('<w:body>') + '<w:body>'.length;
  const sect = doc.indexOf('<w:sectPr');
  zip.file('word/document.xml', doc.slice(0, start) + out + doc.slice(sect));
  zip.file('word/_rels/document.xml.rels', rels);
  zip.file('[Content_Types].xml', ctypes);

  return zip.generate({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
