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
