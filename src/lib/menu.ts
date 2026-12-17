import { getCollection } from 'astro:content';
import config from '../config.json';
import { url } from './url';

export interface Voce { titolo: string; href: string; ordine: number; figli?: Voce[] }

/** Costruisce il menu dalle pagine Markdown (campi `ordine` e `sezione`). */
export async function costruisciMenu(): Promise<Voce[]> {
  const pagine = (await getCollection('pagine')).filter((p) => p.id !== 'home' && p.data.ordine !== undefined);
  const voci: Voce[] = [{ titolo: config.voceLuoghi.titolo, href: url('luoghi/'), ordine: config.voceLuoghi.ordine }];
  const sezioni = new Map<string, Voce>();

  for (const p of pagine) {
    const voce = { titolo: p.data.titolo, href: url(`${p.id}/`), ordine: p.data.ordine! };
    if (!p.data.sezione) { voci.push(voce); continue; }
    let sez = sezioni.get(p.data.sezione);
    if (!sez) {
      sez = { titolo: p.data.sezione, href: '', ordine: voce.ordine, figli: [] };
      sezioni.set(p.data.sezione, sez);
      voci.push(sez);
    }
    sez.figli!.push(voce);
    sez.ordine = Math.min(sez.ordine, voce.ordine);
  }
  for (const s of sezioni.values()) s.figli!.sort((a, b) => a.ordine - b.ordine);
  return voci.sort((a, b) => a.ordine - b.ordine);
}
