// Dati delle foto (didascalia, autore, licenza), scritti in src/foto.json e cercati per nome di file.
import dati from '../foto.json';
import { urlImmagine } from './url';

export interface DatiFoto { didascalia?: string; alt?: string; autore?: string; licenza?: string; link?: string; posizione?: string }

const nomeFile = (v: string) => v.split('/').pop() ?? v;

/** Tutto quello che serve per mostrare una foto; null se non c'è. */
export function foto(v: string | null | undefined) {
  const src = urlImmagine(v);
  if (!v || !src) return null;
  const d: DatiFoto = (dati as Record<string, DatiFoto>)[nomeFile(v)] ?? {};
  return { src, alt: d.alt ?? '', posizione: d.posizione ?? '50% 50%', ...d };
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** «Foto: Autore, licenza» in HTML. Stringa vuota se l'autore non è indicato. */
export function creditoHtml(d: DatiFoto) {
  if (!d.autore) return '';
  const nome = d.link ? `<a href="${esc(d.link)}">${esc(d.autore)}</a>` : esc(d.autore);
  return `<small>Foto: ${nome}${d.licenza ? `, ${esc(d.licenza)}` : ''}</small>`;
}
