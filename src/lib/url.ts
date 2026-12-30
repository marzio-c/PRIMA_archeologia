/** Costruisce un indirizzo interno tenendo conto del percorso base di GitHub Pages. */
export function url(percorso = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = percorso.replace(/^\//, '');
  return `${base}/${p}`;
}

/** Immagine: URL esterno così com'è; un nome di file senza cartella sta in public/immagini. */
export function urlImmagine(v: string | null | undefined) {
  if (!v) return null;
  return /^https?:\/\//.test(v) ? v : url(v.includes('/') ? v : `immagini/${v}`);
}
