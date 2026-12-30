import { getCollection, type CollectionEntry } from 'astro:content';

type Pagina = CollectionEntry<'pagine'>;

const perPosizione = (a: Pagina, b: Pagina) =>
  (a.data.posizione ?? 999) - (b.data.posizione ?? 999) || a.data.titolo.localeCompare(b.data.titolo, 'it');

/** Pagine contenute nella cartella di una pagina: temi.md → temi/*.md */
export async function figlie(id: string) {
  const tutte = await getCollection('pagine');
  return tutte.filter((p) => p.id.startsWith(`${id}/`) && !p.id.slice(id.length + 1).includes('/')).sort(perPosizione);
}

/** La pagina che contiene questa (temi/il-tempo → temi), se esiste. */
export async function genitore(id: string) {
  if (!id.includes('/')) return null;
  const idGenitore = id.slice(0, id.lastIndexOf('/'));
  return (await getCollection('pagine')).find((p) => p.id === idGenitore) ?? null;
}

/** Il riassunto di una pagina: la sua descrizione o, se manca, la prima frase del testo. */
export function riassunto(p: Pagina) {
  if (p.data.descrizione) return p.data.descrizione;
  const primo = (p.body ?? '').split(/\n\s*\n/).map((x) => x.trim()).find((x) => x && !/^(#|!\[|[-*>] )/.test(x)) ?? '';
  const frase = primo.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? primo;
  return frase.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*+/g, '');
}

/** La voce di menu che viene dopo questa pagina, tra quelle fuori dai sottomenu. */
export async function prossimaNelMenu(p: Pagina) {
  if (p.data.ordine === undefined || p.data.sezione) return null;
  const voci = (await getCollection('pagine')).filter((x) => x.data.ordine !== undefined && !x.data.sezione && x.data.ordine > p.data.ordine!);
  return voci.sort((a, b) => a.data.ordine! - b.data.ordine!)[0] ?? null;
}
