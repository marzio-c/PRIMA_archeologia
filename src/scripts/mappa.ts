import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { svgPin, DIMENSIONI, type SottotipoPin } from '../lib/pin';

interface LuogoMappa {
  id: string;
  tipo: 'sito' | 'museo';
  sottotipo: SottotipoPin;
  titolo: string;
  descrizione: string;
  localita: string;
  periodo: string;
  etichetta: string;
  lat: number;
  lng: number;
  musei: string[];
  siti: string[];
  href: string;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function avviaMappa(radice: HTMLElement) {
  const { luoghi, centro, zoom } = JSON.parse(radice.querySelector('[data-luoghi]')!.textContent!) as {
    luoghi: LuogoMappa[]; centro: [number, number]; zoom: number;
  };
  const tela = radice.querySelector<HTMLElement>('[data-tela]')!;
  const aiuto = radice.querySelector<HTMLElement>('[data-aiuto]');
  const fisso = radice.dataset.evidenzia || null; // mini-mappa della scheda
  const perId = new Map(luoghi.map((l) => [l.id, l]));
  const senzaHover = matchMedia('(hover: none)').matches;

  const mappa = L.map(tela, { scrollWheelZoom: false, zoomControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mappa);

  // La rotella zooma solo dopo un clic sulla mappa: così la pagina scorre normalmente.
  mappa.on('click focus', () => mappa.scrollWheelZoom.enable());
  tela.addEventListener('mouseleave', () => mappa.scrollWheelZoom.disable());

  // Velo color calcare sopra le tessere: toglie i colori di OSM senza filtri CSS
  // (che creano righe sottili tra una tessera e l'altra).
  // Il velo sta dentro il pannello delle tessere, così la fusione «color» agisce su di esse.
  const veli = ['tinta', 'luce'].map((tipo) =>
    L.DomUtil.create('div', `velo velo--${tipo}`, mappa.getPane('tilePane')));
  const allineaVelo = () => {
    const dim = mappa.getSize();
    const origine = mappa.containerPointToLayerPoint([0, 0]);
    for (const v of veli) {
      L.DomUtil.setPosition(v, origine);
      v.style.width = `${dim.x}px`;
      v.style.height = `${dim.y}px`;
    }
  };
  mappa.on('move zoom resize viewreset', allineaVelo);

  mappa.createPane('collegamenti').style.zIndex = '450'; // sotto i segni (600)
  const lineeLayer = L.layerGroup().addTo(mappa);

  // ── Segni ──
  const segni = new Map<string, L.Marker>();
  for (const l of luoghi) {
    const dim = DIMENSIONI[l.tipo];
    const segno = L.marker([l.lat, l.lng], {
      icon: L.divIcon({
        html: svgPin(l.tipo, l.sottotipo),
        className: `segnaposto segnaposto--${l.tipo}`,
        iconSize: [dim.w, dim.h],
        iconAnchor: dim.ancora,
        popupAnchor: [0, -dim.ancora[1] + 2],
      }),
      keyboard: true,
      riseOnHover: true,
    });
    segno.bindPopup(() => anteprima(l), { maxWidth: 280, minWidth: 220, autoPanPadding: [24, 24] });
    segno.on('add', () => {
      const el = segno.getElement()!;
      el.setAttribute('aria-label', `${l.titolo}, ${l.etichetta.toLowerCase()}`);
      el.addEventListener('focus', () => imposta({ sopra: l.id }));
      el.addEventListener('blur', () => imposta({ sopra: null }));
    });
    if (!senzaHover) {
      segno.on('mouseover', () => imposta({ sopra: l.id }));
      segno.on('mouseout', () => imposta({ sopra: null }));
    }
    segno.on('popupopen', () => imposta({ scelto: l.id }));
    segno.on('popupclose', () => imposta({ scelto: null }));
    segni.set(l.id, segno);
  }

  function collegatiDi(l: LuogoMappa) {
    return l.tipo === 'sito' ? l.musei : l.siti;
  }

  function elencoNomi(ids: string[]) {
    return ids.map((id) => perId.get(id)?.titolo).filter(Boolean).map((t) => esc(t!)).join(', ');
  }

  function anteprima(l: LuogoMappa) {
    const collegati = collegatiDi(l);
    const righeCollegati = collegati.length
      ? `<p class="anteprima-collegati">${l.tipo === 'sito' ? 'Reperti conservati in' : 'Conserva reperti da'}: ${elencoNomi(collegati)}</p>`
      : '';
    return `<div class="anteprima">
      <h3>${esc(l.titolo)}</h3>
      <p class="anteprima-tipo">${svgPin(l.tipo, l.sottotipo)}<span>${esc(l.etichetta)}</span></p>
      ${l.localita || l.periodo ? `<p class="anteprima-dove">${esc([l.localita, l.periodo].filter(Boolean).join(' · '))}</p>` : ''}
      ${l.descrizione ? `<p>${esc(l.descrizione)}</p>` : ''}
      ${righeCollegati}
      <a class="anteprima-link" href="${l.href}">Apri la scheda</a>
    </div>`;
  }

  // ── Evidenziazione dei collegamenti ──
  // Vale il luogo sotto il mouse; altrimenti quello con l'anteprima aperta;
  // altrimenti (nella scheda) il luogo della pagina.
  const stato = { sopra: null as string | null, scelto: null as string | null };
  function imposta(cambi: Partial<typeof stato>) {
    Object.assign(stato, cambi);
    evidenzia(stato.sopra ?? stato.scelto ?? fisso);
  }

  function evidenzia(id: string | null) {
    lineeLayer.clearLayers();
    const l = id ? perId.get(id) : null;
    const collegati = new Set(l ? collegatiDi(l) : []);
    for (const [idSegno, segno] of segni) {
      const el = segno.getElement();
      if (!el) continue;
      el.classList.toggle('is-attivo', idSegno === id);
      el.classList.toggle('is-collegato', collegati.has(idSegno));
      el.classList.toggle('is-attenuato', !!l && idSegno !== id && !collegati.has(idSegno));
    }
    if (!l) {
      if (aiuto) aiuto.textContent = 'Passa su un sito per vedere in quali musei sono conservati i reperti.';
      return;
    }
    for (const idC of collegati) {
      const c = perId.get(idC);
      if (!c || !mappa.hasLayer(segni.get(idC)!)) continue;
      L.polyline([[l.lat, l.lng], [c.lat, c.lng]], {
        pane: 'collegamenti', className: 'collegamento', weight: 2.5, interactive: false,
      }).addTo(lineeLayer);
    }
    if (aiuto) {
      aiuto.textContent = collegati.size
        ? `${l.titolo}: ${l.tipo === 'sito' ? 'reperti conservati in' : 'conserva reperti da'} ${elencoNomi([...collegati]).replace(/&#39;/g, "'").replace(/&amp;/g, '&')}.`
        : `${l.titolo}: nessun collegamento indicato.`;
    }
  }

  // ── Filtro ──
  const filtro = radice.querySelector<HTMLFormElement>('[data-filtro]');
  function applicaFiltro() {
    const tipi = new Set<string>();
    const sottotipi = new Set<string>();
    if (filtro) {
      filtro.querySelectorAll<HTMLInputElement>('input[name=tipo]:checked').forEach((i) => tipi.add(i.value));
      filtro.querySelectorAll<HTMLInputElement>('input[name=sottotipo]:checked').forEach((i) => sottotipi.add(i.value));
      const blocco = filtro.querySelector<HTMLElement>('[data-sottotipi]');
      if (blocco) {
        blocco.toggleAttribute('data-spento', !tipi.has('sito'));
        blocco.querySelectorAll('input').forEach((i) => (i.disabled = !tipi.has('sito')));
      }
    }
    for (const l of luoghi) {
      const visibile = !filtro || (tipi.has(l.tipo) && (l.tipo === 'museo' || !l.sottotipo || sottotipi.has(l.sottotipo)));
      const segno = segni.get(l.id)!;
      if (visibile && !mappa.hasLayer(segno)) segno.addTo(mappa);
      if (!visibile && mappa.hasLayer(segno)) segno.remove();
    }
    imposta({});
  }
  filtro?.addEventListener('change', applicaFiltro);
  applicaFiltro();

  // ── Inquadratura iniziale ──
  const daInquadrare = fisso && perId.has(fisso)
    ? [fisso, ...collegatiDi(perId.get(fisso)!)].map((id) => perId.get(id)).filter(Boolean) as LuogoMappa[]
    : luoghi;
  function inquadra() {
    mappa.invalidateSize();
    if (daInquadrare.length > 1) {
      mappa.fitBounds(L.latLngBounds(daInquadrare.map((l) => [l.lat, l.lng])), { padding: [40, 40], maxZoom: 11 });
    } else if (daInquadrare.length === 1) {
      mappa.setView([daInquadrare[0].lat, daInquadrare[0].lng], 11);
    } else {
      mappa.setView(centro, zoom);
    }
  }
  inquadra();
  allineaVelo();
  // Se la pagina finisce di caricare gli stili dopo la mappa, ricalcola l'inquadratura una volta.
  // Smette appena la persona tocca la mappa, o comunque dopo 2 secondi.
  const osservatore = new ResizeObserver(() => inquadra());
  osservatore.observe(tela);
  const smetti = () => osservatore.disconnect();
  tela.addEventListener('pointerdown', smetti, { once: true });
  setTimeout(smetti, 2000);
  imposta({});
}
