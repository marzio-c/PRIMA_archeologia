// Divide il testo di una pagina in blocchi «testo + foto».
//
// Regole, uguali per tutte le pagine:
//  - una foto su una riga propria va accanto al testo che la precede;
//  - ogni sottotitolo (## …) comincia un blocco nuovo, e così il testo che segue una foto;
//  - due o più foto su righe attaccate, senza riga vuota in mezzo, formano una fascia larga.
import { marked, type Token, type Tokens } from 'marked';
import { foto, creditoHtml, esc } from './foto';

export interface Blocco { tipo: 'testo' | 'riga' | 'fascia'; html: string; foto: string[] }

function figura(img: Tokens.Image) {
  const f = foto(img.href)!;
  const didascalia = img.title || f.didascalia;
  const testo = [didascalia ? esc(didascalia) : '', creditoHtml(f)].filter(Boolean).join(' ');
  return `<figure><img src="${esc(f.src)}" alt="${esc(img.text || f.alt)}" loading="lazy" decoding="async" style="object-position:${esc(f.posizione)}">${testo ? `<figcaption>${testo}</figcaption>` : ''}</figure>`;
}

/** Le foto di un paragrafo che contiene solo foto; null se c'è anche del testo. */
function soloFoto(t: Token): Tokens.Image[] | null {
  if (t.type !== 'paragraph') return null;
  const parti = ((t as Tokens.Paragraph).tokens ?? []).filter((x) => x.type !== 'br' && x.raw.trim() !== '');
  return parti.length > 0 && parti.every((x) => x.type === 'image') ? (parti as Tokens.Image[]) : null;
}

export function blocchi(markdown: string): Blocco[] {
  const tokens = marked.lexer(markdown);
  const uscita: Blocco[] = [];
  let testo: Token[] = [];
  let immagini: string[] = [];

  const chiudi = () => {
    const html = testo.length ? marked.parser(Object.assign(testo, { links: tokens.links }) as typeof tokens) : '';
    if (html.trim() || immagini.length) {
      uscita.push({ tipo: immagini.length ? 'riga' : 'testo', html, foto: immagini });
    }
    testo = [];
    immagini = [];
  };

  for (const t of tokens) {
    const f = soloFoto(t);
    if (f && f.length > 1) {
      chiudi();
      uscita.push({ tipo: 'fascia', html: '', foto: f.map(figura) });
    } else if (f) {
      immagini.push(figura(f[0]));
    } else {
      if (t.type === 'space') continue;
      if (immagini.length || (t.type === 'heading' && (t as Tokens.Heading).depth <= 2)) chiudi();
      testo.push(t);
    }
  }
  chiudi();
  return uscita;
}
