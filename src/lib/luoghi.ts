import dati from '../data/luoghi.json';

export type Sottotipo = 'grotta' | 'riparo' | 'all_aperto';
export interface Luogo {
  id: string;
  tipo: 'sito' | 'museo';
  sottotipo: Sottotipo | null;
  titolo: string;
  descrizione: string;
  comune: string;
  regione: string;
  periodo: string;
  link: string | null;
  lat: number | null;
  lng: number | null;
  immagine: string | null;
  musei: string[];
  siti: string[];
  testoHtml: string;
}

export const luoghi = dati as Luogo[];
export const perId = new Map(luoghi.map((l) => [l.id, l]));

export const NOMI_SOTTOTIPO: Record<Sottotipo, string> = {
  grotta: 'Grotta',
  riparo: 'Riparo sotto roccia',
  all_aperto: 'Sito all\'aperto',
};

/** «Comune (Regione)», o quello che c'è. */
export function localita(l: Luogo) {
  if (l.comune && l.regione) return `${l.comune} (${l.regione})`;
  return l.comune || l.regione || '';
}

export function etichettaTipo(l: Luogo) {
  if (l.tipo === 'museo') return 'Museo';
  return l.sottotipo ? NOMI_SOTTOTIPO[l.sottotipo] : 'Sito archeologico';
}
