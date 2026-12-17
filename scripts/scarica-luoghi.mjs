// Scarica i luoghi dal Google Sheet pubblicato come CSV, li valida
// e scrive src/data/luoghi.json, che il sito usa per mappa e pagine.
// Il testo lungo di ogni scheda sta in src/content/luoghi/<id>.md.
//
// Regola d'oro: un errore nei DATI non blocca mai il build. Viene segnalato
// nel log (e, su GitHub, come avviso giallo nella pagina dell'Action).
// Se invece il foglio non si riesce a SCARICARE durante il build su GitHub,
// lo script si ferma: così online resta l'ultima versione buona del sito,
// invece di una pubblicata con i dati d'esempio.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Papa from 'papaparse';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const radice = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(fs.readFileSync(path.join(radice, 'src/config.json'), 'utf8'));
const fileUscita = path.join(radice, 'src/data/luoghi.json');
const fileAvvisi = path.join(radice, 'src/data/avvisi.json');
const fileEsempio = path.join(radice, 'dati/luoghi.esempio.csv');
const cartellaSchede = path.join(radice, 'src/content/luoghi');

const suGitHub = process.env.GITHUB_ACTIONS === 'true';
const urlFoglio = (process.env.SHEET_CSV_URL || config.urlFoglioCsv || '').trim();

const TIPI = ['sito', 'museo'];
const SOTTOTIPI = ['grotta', 'riparo', 'all_aperto'];
const COLONNE = ['id', 'nome', 'tipo', 'lat', 'lng'];
// Nomi di colonna della prima versione del foglio, ancora accettati.
const SINONIMI = { titolo: 'nome', musei_collegati: 'musei_reperti' };
const NO = ['no', 'n', 'false', 'falso', '0', 'nascosto'];

const avvisi = [];
function avvisa(riga, id, messaggio) {
  avvisi.push({ riga, id, messaggio });
  const dove = riga ? `riga ${riga}${id ? ` (${id})` : ''}: ` : '';
  if (suGitHub) console.log(`::warning title=Foglio dei luoghi::${dove}${messaggio}`);
  else console.warn(`⚠️  ${dove}${messaggio}`);
}

async function leggiCsv() {
  if (!urlFoglio) {
    if (suGitHub) avvisa(null, null, 'Nessun foglio collegato: il sito pubblica i dati d\'esempio. Inserisci l\'URL del foglio in src/config.json (urlFoglioCsv).');
    else console.log('Nessun URL del foglio configurato: uso dati/luoghi.esempio.csv');
    return { testo: fs.readFileSync(fileEsempio, 'utf8'), fonte: 'esempio' };
  }
  try {
    const risposta = await fetch(urlFoglio, { redirect: 'follow', signal: AbortSignal.timeout(30_000) });
    if (!risposta.ok) throw new Error(`il server ha risposto ${risposta.status}`);
    const testo = await risposta.text();
    if (/^\s*<(!doctype|html)/i.test(testo)) {
      throw new Error('è arrivata una pagina web invece del CSV: il foglio è pubblicato come CSV?');
    }
    console.log(`Foglio scaricato (${testo.length} caratteri).`);
    return { testo, fonte: 'foglio' };
  } catch (errore) {
    const msg = `Non riesco a scaricare il foglio: ${errore.message}`;
    if (suGitHub) {
      console.log(`::error title=Foglio dei luoghi::${msg}. Il sito online non è stato modificato.`);
      process.exit(1);
    }
    avvisa(null, null, `${msg}. Uso i dati d'esempio.`);
    return { testo: fs.readFileSync(fileEsempio, 'utf8'), fonte: 'esempio' };
  }
}

/** Link di condivisione di Google Drive → link diretto all'immagine. */
function normalizzaImmagine(valore) {
  const v = (valore || '').trim();
  if (!v) return null;
  const drive = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1600`;
  if (/^https?:\/\//.test(v)) return v;
  // Nome di un file caricato in public/immagini/
  return `immagini/${v.replace(/^\/?(public\/)?(immagini\/)?/, '')}`;
}

function numero(v) {
  const n = Number(String(v ?? '').trim().replace(',', '.'));
  return String(v ?? '').trim() === '' || Number.isNaN(n) ? null : n;
}

/** Testo della scheda dal file src/content/luoghi/<id>.md (senza l'eventuale intestazione ---). */
function leggiScheda(id) {
  const file = path.join(cartellaSchede, `${id}.md`);
  if (!fs.existsSync(file)) return null;
  const testo = fs.readFileSync(file, 'utf8').replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  return marked.parse(testo);
}

function linkValido(v) {
  const t = (v || '').trim();
  if (!t) return null;
  const conProtocollo = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try { return new URL(conProtocollo).href; } catch { return undefined; }
}

function markdownSicuro(testo) {
  const html = marked.parse(testo || '', { breaks: true });
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'h2', 'h3', 'blockquote'],
    allowedAttributes: { a: ['href', 'title'] },
  });
}

const { testo, fonte } = await leggiCsv();
const { data: righe, meta } = Papa.parse(testo, {
  header: true,
  skipEmptyLines: 'greedy',
  transformHeader: (h) => {
    const nome = h.trim().toLowerCase().replace(/\s+/g, '_');
    return SINONIMI[nome] || nome;
  },
});

const mancanti = COLONNE.filter((c) => !meta.fields?.includes(c));
if (mancanti.length) avvisa(null, null, `Mancano le colonne: ${mancanti.join(', ')}. Controlla la prima riga del foglio.`);

const luoghi = [];
const visti = new Map();
const nascosti = new Set();

righe.forEach((r, i) => {
  const riga = i + 2; // la riga 1 del foglio è l'intestazione
  const id = (r.id || '').trim().toLowerCase();
  const tipo = (r.tipo || '').trim().toLowerCase();

  if (!id) return avvisa(riga, null, 'id vuoto: riga ignorata.');
  if (NO.includes((r.pubblicato || '').trim().toLowerCase())) { nascosti.add(id); return; }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    return avvisa(riga, id, 'l\'id può contenere solo lettere minuscole, numeri e trattini (es. riparo-tagliente): riga ignorata.');
  }
  if (visti.has(id)) return avvisa(riga, id, `id già usato alla riga ${visti.get(id)}: questa riga è ignorata.`);
  if (!TIPI.includes(tipo)) return avvisa(riga, id, `tipo «${r.tipo || ''}» non valido (usa sito o museo): riga ignorata.`);
  visti.set(id, riga);

  let sottotipo = (r.sottotipo || '').trim().toLowerCase().replace(/[\s']+/g, '_') || null;
  if (sottotipo === 'allaperto') sottotipo = 'all_aperto';
  if (tipo === 'museo') sottotipo = null;
  else if (sottotipo && !SOTTOTIPI.includes(sottotipo)) {
    avvisa(riga, id, `sottotipo «${r.sottotipo}» non valido (usa grotta, riparo o all_aperto): lo ignoro.`);
    sottotipo = null;
  }

  const link = linkValido(r.link_esterno);
  if (link === undefined) avvisa(riga, id, `link_esterno «${r.link_esterno}» non è un indirizzo web valido: lo ignoro.`);

  const lat = numero(r.lat);
  const lng = numero(r.lng);
  const coordinateValide = lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  if (!coordinateValide) {
    avvisa(riga, id, lat === null || lng === null
      ? 'coordinate mancanti: la pagina viene creata, ma il luogo non compare sulla mappa.'
      : `coordinate fuori scala (${r.lat}, ${r.lng}): la pagina viene creata, ma il luogo non compare sulla mappa.`);
  }

  luoghi.push({
    id,
    riga,
    tipo,
    sottotipo,
    titolo: (r.nome || '').trim() || id,
    descrizione: (r.descrizione_breve || '').trim(),
    comune: (r.comune || '').trim(),
    regione: (r.regione || '').trim(),
    periodo: (r.periodo || '').trim(),
    link: link || null,
    lat: coordinateValide ? lat : null,
    lng: coordinateValide ? lng : null,
    immagine: normalizzaImmagine(r.immagine),
    musei: (r.musei_reperti || '').split(/[,;]/).map((s) => s.trim().toLowerCase()).filter(Boolean),
    siti: [],
    // Prima il file Markdown della scheda; se manca, l'eventuale colonna testo_pagina del foglio.
    testoHtml: leggiScheda(id) ?? markdownSicuro(r.testo_pagina),
  });
  if (!(r.nome || '').trim()) avvisa(riga, id, 'nome vuoto: uso l\'id come nome.');
});

// Collegamenti sito → musei, e il collegamento inverso museo → siti.
const perId = new Map(luoghi.map((l) => [l.id, l]));
for (const luogo of luoghi) {
  if (luogo.tipo === 'museo') {
    if (luogo.musei.length) avvisa(luogo.riga, luogo.id, 'musei_reperti si usa solo per i siti: valore ignorato.');
    luogo.musei = [];
    continue;
  }
  luogo.musei = [...new Set(luogo.musei)].filter((idMuseo) => {
    const museo = perId.get(idMuseo);
    if (!museo) return avvisa(luogo.riga, luogo.id, `il museo collegato «${idMuseo}» non esiste nel foglio (o ha pubblicato = no): collegamento tolto.`), false;
    if (museo.tipo !== 'museo') return avvisa(luogo.riga, luogo.id, `«${idMuseo}» è un sito, non un museo: collegamento tolto.`), false;
    museo.siti.push(luogo.id);
    return true;
  });
}

for (const l of luoghi) delete l.riga;

// Schede Markdown senza una riga corrispondente nel foglio (es. id scritto diversamente).
if (fs.existsSync(cartellaSchede)) {
  for (const f of fs.readdirSync(cartellaSchede)) {
    if (!f.endsWith('.md') || f.startsWith('_')) continue;
    const idFile = f.slice(0, -3);
    if (!perId.has(idFile) && !visti.has(idFile) && !nascosti.has(idFile)) {
      avvisa(null, idFile, `il file src/content/luoghi/${f} non corrisponde a nessun id del foglio: la scheda non viene usata.`);
    }
  }
}
avvisi.sort((a, b) => (a.riga ?? 0) - (b.riga ?? 0));

fs.mkdirSync(path.dirname(fileUscita), { recursive: true });
fs.writeFileSync(fileUscita, JSON.stringify(luoghi, null, 2));
fs.writeFileSync(fileAvvisi, JSON.stringify({ fonte, data: new Date().toISOString(), avvisi }, null, 2));

const siti = luoghi.filter((l) => l.tipo === 'sito').length;
const riepilogo = `${luoghi.length} luoghi pronti (${siti} siti, ${luoghi.length - siti} musei)${nascosti.size ? `, ${nascosti.size} non pubblicati` : ''}, ${avvisi.length} avvisi. Fonte: ${fonte === 'foglio' ? 'Google Sheet' : 'dati d\'esempio'}.`;
console.log(`✓ ${riepilogo}`);

// Riepilogo leggibile nella pagina dell'Action su GitHub.
if (process.env.GITHUB_STEP_SUMMARY) {
  const tabella = avvisi.length
    ? ['| Riga | id | Cosa controllare |', '|---|---|---|',
        ...avvisi.map((a) => `| ${a.riga ?? '–'} | ${a.id ?? '–'} | ${a.messaggio.replace(/\|/g, '\\|')} |`)].join('\n')
    : 'Nessun problema nel foglio. 🎉';
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Foglio dei luoghi\n\n${riepilogo}\n\n${tabella}\n`);
}
