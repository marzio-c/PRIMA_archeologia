// Segni della mappa. Usati sia dalla mappa (Leaflet) sia dalla legenda/filtro,
// così icona sulla mappa e icona nel filtro sono sempre identiche.
//
// Sito  = amigdala (bifacciale in selce), in ocra. Il segno interno dice il sottotipo:
//         grotta → imboccatura ad arco, riparo → profilo della roccia sporgente,
//         all'aperto → focolare (anello).
// Museo = vetrina: riquadro in selce con cornice interna.

export type TipoPin = 'sito' | 'museo';
export type SottotipoPin = 'grotta' | 'riparo' | 'all_aperto' | null;

const AMIGDALA = 'M14 1.5C20.5 8.5 25.2 17.5 24.3 25C23.5 31.2 19.3 34.5 14 34.5S4.5 31.2 3.7 25C2.8 17.5 7.5 8.5 14 1.5Z';

const SEGNI: Record<Exclude<SottotipoPin, null>, string> = {
  grotta: '<path d="M8.6 29V23.6a5.4 5.4 0 0 1 10.8 0V29Z" class="pin-segno-pieno"/>',
  riparo: '<path d="M20.5 19.5H11.2Q8.6 19.5 8.6 22.1V29.5" class="pin-segno-linea"/>',
  all_aperto: '<circle cx="14" cy="24.5" r="3.6" class="pin-segno-linea"/>',
};

export const DIMENSIONI = {
  sito: { w: 28, h: 36, ancora: [14, 22] as [number, number] },
  museo: { w: 26, h: 26, ancora: [13, 13] as [number, number] },
};

export function svgPin(tipo: TipoPin, sottotipo: SottotipoPin = null) {
  if (tipo === 'museo') {
    return `<svg class="pin pin--museo" viewBox="0 0 26 26" width="26" height="26" aria-hidden="true">
<rect x="1.5" y="1.5" width="23" height="23" rx="2.5" class="pin-forma"/>
<rect x="7" y="7" width="12" height="12" rx="1" class="pin-cornice"/>
</svg>`;
  }
  const segno = sottotipo ? SEGNI[sottotipo] : '';
  return `<svg class="pin pin--sito" viewBox="0 0 28 36" width="28" height="36" aria-hidden="true">
<path d="${AMIGDALA}" class="pin-forma"/>${segno}
</svg>`;
}
