# PRIMA

*Palaeo-mesolithic Reoccupation of the Italian Mid and high Altitudes*

Il sito è fatto di semplici file di testo. Si aggiorna da solo:

- **Pagine di testo** (home, la fine del Paleolitico, il Mesolitico, temi…): file Markdown in `src/content/pagine/`.
- **Siti e musei sulla mappa**: un foglio Google, riletto ogni notte.
- **Testo lungo della scheda di ogni luogo**: file Markdown in `src/content/luoghi/`, uno per luogo, chiamato come l'`id` del foglio.

👉 **Chi aggiorna i contenuti legga [GUIDA_ARCHEOLOGA.md](GUIDA_ARCHEOLOGA.md)**: spiega passo per passo come modificare le pagine dal browser e come aggiungere luoghi. Non serve installare niente.

---

## Mettere online il sito (una volta sola)

### 1. Caricare i file su GitHub

1. Sul repository appena creato (vuoto) clicca **uploading an existing file** (oppure **Add file → Upload files**).
2. Trascina **tutto il contenuto** di questa cartella, comprese le cartelle nascoste `.github` e il file `.gitignore`.
   Su Mac il Finder nasconde i file che iniziano con il punto: premi **⌘ + Maiusc + .** per vederli.
3. Clicca **Commit changes**.

In alternativa, da Terminale dentro questa cartella:

```sh
git init -b main
git add .
git commit -m "Primo caricamento del sito"
git remote add origin https://github.com/NOME-UTENTE/NOME-REPO.git
git push -u origin main
```

### 2. Accendere GitHub Pages

1. Nel repository: **Settings → Pages**.
2. In **Build and deployment → Source** scegli **GitHub Actions**.
3. Vai su **Actions → Pubblica il sito → Run workflow**. Dopo 2–3 minuti il sito è online all'indirizzo `https://NOME-UTENTE.github.io/NOME-REPO/` (lo trovi anche in Settings → Pages).
   → https://marzio-c.github.io/PRIMA_archeologia/

Con un repository **privato** GitHub Pages richiede un piano a pagamento: conviene un repository pubblico.

### 3. Collegare il foglio Google

1. Crea un foglio Google nuovo, poi **File → Importa → Carica** e scegli `dati/modello-foglio.csv`. Nella finestra scegli **Sostituisci foglio di lavoro** e **togli la spunta** da «Converti testo in numeri, date e formule».
2. Seleziona le colonne `lat` e `lng` → **Formato → Numero → Testo normale**.
3. Sostituisci le righe d'esempio con i luoghi veri.
4. **File → Condividi → Pubblica sul web**: scegli il foglio (non «Intero documento») e il formato **Valori separati da virgola (.csv)**, poi **Pubblica**.
5. Copia l'indirizzo che finisce con `output=csv` e mettilo in **uno** di questi due posti:
   - su GitHub, nel file `src/config.json`, alla voce `"urlFoglioCsv": ""` (tra le virgolette);
   - oppure in **Settings → Secrets and variables → Actions → Variables → New repository variable**, con nome `SHEET_CSV_URL`.

Finché il foglio non è collegato, il sito mostra dei luoghi d'esempio (`dati/luoghi.esempio.csv`).

### Le colonne del foglio

`id`, `nome`, `tipo`, `sottotipo`, `lat`, `lng`, `comune`, `regione`, `periodo`, `descrizione_breve`, `immagine`, `musei_reperti`, `link_esterno`, `pubblicato`.
La spiegazione di ogni colonna è nella [guida](GUIDA_ARCHEOLOGA.md#le-colonne).

### Aggiornamento automatico

Il sito si ricostruisce:
- a ogni modifica dei file su GitHub (2–3 minuti);
- ogni notte alle 02:00 UTC, per rileggere il foglio;
- a mano: **Actions → Pubblica il sito → Run workflow**.

GitHub sospende le azioni programmate dopo 60 giorni senza modifiche al repository: il workflow si riattiva da solo a ogni giro notturno, senza creare commit.

Un errore nel foglio non blocca mai il sito: la riga viene saltata e segnalata nel riepilogo dell'Action (riquadro «Foglio dei luoghi»). Se invece il foglio non si riesce a scaricare, la pubblicazione si ferma e online resta l'ultima versione buona.

---

## Per chi sviluppa

Astro + Leaflet/OpenStreetMap, Node 22 o più recente.

```sh
npm install
npm run dev      # scarica i luoghi e avvia http://localhost:4321/
npm run build    # sito statico in dist/
npm run luoghi   # solo scarica e controlla il foglio
```

| Cosa | Dove |
|---|---|
| Download e controllo del foglio → `src/data/luoghi.json` | `scripts/scarica-luoghi.mjs` |
| Titolo, sottotitolo, URL del foglio, centro della mappa | `src/config.json` |
| Pagine di testo (frontmatter: `titolo`, `ordine`, `sezione`, `immagine`) | `src/content/pagine/*.md` |
| Testo delle schede dei luoghi (`<id>.md`; i file che iniziano con `_` sono ignorati) | `src/content/luoghi/` |
| Pagina di ogni luogo | `src/pages/luoghi/[id].astro` |
| Mappa: segni, anteprime, collegamenti, filtro | `src/components/Mappa.astro`, `src/scripts/mappa.ts` |
| Forme dei segni | `src/lib/pin.ts` |
| Colori e tipografia | `src/styles/globale.css` |
| Build e pubblicazione | `.github/workflows/deploy.yml` |

Lo script accetta ancora i nomi di colonna della prima versione (`titolo`, `musei_collegati`, `testo_pagina`): il testo in `testo_pagina` si usa solo se manca il file Markdown della scheda.
