# Guida per aggiornare il sito PRIMA

Il sito si aggiorna in due modi:

- **Siti e musei** si gestiscono nel **foglio Google** (qui: https://docs.google.com/spreadsheets/d/1-fuYxLyD7f4X5UtngttomQzHUAHcisdvPvsZ6A8DhHY/edit). Ogni riga del foglio diventa un punto sulla mappa e una pagina dedicata.
- **Le pagine di testo** (la fine del Paleolitico, il Mesolitico, temi, progetto PRIMA…) sono file di testo su **GitHub**, che si modificano dal browser.

Non serve installare niente. Dopo ogni modifica il sito online si aggiorna da solo: le pagine di testo in 2–3 minuti, il foglio entro la notte (o subito, se forzi l'aggiornamento: vedi la sezione 4).

---

## 1. Aggiungere o modificare un luogo nel foglio

### Le colonne

La prima riga del foglio contiene i nomi delle colonne, scritti **esattamente** così (minuscolo, con il trattino basso):

| Colonna | Cosa scrivere | Obbligatoria |
|---|---|---|
| `id` | Il nome breve del luogo nell'indirizzo della pagina: solo lettere minuscole, numeri e trattini, senza spazi né accenti. Esempio: `riparo-tagliente` diventa `…/luoghi/riparo-tagliente/`. Deve essere diverso da tutti gli altri | sì |
| `nome` | Il nome come deve apparire sul sito, es. `Riparo Tagliente` | sì |
| `tipo` | `sito` oppure `museo` | sì |
| `sottotipo` | Solo per i siti: `grotta`, `riparo` oppure `all'aperto`. Per i musei lascia vuoto | no |
| `lat` | Latitudine, es. `45.5856` | sì, per comparire sulla mappa |
| `lng` | Longitudine, es. `11.0050` | sì, per comparire sulla mappa |
| `comune` | Es. `Grezzana` | no |
| `regione` | Es. `Veneto` | no |
| `periodo` | Es. `Paleolitico superiore`, `Mesolitico` | no |
| `descrizione_breve` | Una o due frasi: compaiono nell'anteprima sulla mappa e in cima alla scheda | consigliata |
| `immagine` | Vedi la sezione 3 | no |
| `musei_reperti` | Solo per i siti: gli `id` dei musei che conservano i reperti, separati da punto e virgola. Es. `muse-trento; museo-feltre`. Servono per l'evidenziazione sulla mappa quando si passa con il mouse su un sito | no |
| `link_esterno` | Il sito ufficiale del luogo o del museo, es. `https://www.muse.it` | no |
| `pubblicato` | `sì` oppure `no`. Con `no` il luogo sparisce dal sito senza cancellare la riga (utile per le schede non ancora pronte). Se la cella è vuota il luogo viene pubblicato | no |

Il collegamento inverso è automatico: nella scheda di un museo compaiono da soli i siti che lo citano in `musei_reperti`.

Il **testo lungo** della scheda non va nel foglio ma in un file su GitHub: vedi la sezione 2 bis.

### Passo per passo

1. Apri il foglio e vai alla prima riga vuota.
2. Scrivi l'`id`. Deve essere **diverso da tutti gli altri**: se lo cambi in seguito, cambia anche l'indirizzo della pagina (e devi rinominare il file della scheda).
3. Compila `nome`, `tipo` e le altre colonne.
4. Per le coordinate: in Google Maps fai clic destro sul punto. La prima voce del menu sono le coordinate (es. `45.5856, 11.0050`); cliccala per copiarle. Il primo numero va in `lat`, il secondo in `lng`.
5. Non serve salvare: Google Sheets salva da solo. Il luogo apparirà sul sito dopo l'aggiornamento notturno, oppure subito se forzi l'aggiornamento (sezione 4).

> **Importante sulle coordinate.** Le colonne `lat` e `lng` devono essere in formato **Testo normale**, altrimenti Google Sheets può trasformare un numero come `11.05` in una data. Seleziona le colonne `lat` e `lng` → menu **Formato** → **Numero** → **Testo normale**. Va bene anche la virgola decimale (`45,5856`).

### Se qualcosa nel foglio non va

Il sito **non si rompe** per un errore nel foglio: la riga sbagliata viene saltata o corretta, e l'errore viene segnalato. Per vedere le segnalazioni:

1. Su GitHub apri la scheda **Actions** del progetto.
2. Clicca sull'ultima esecuzione di **Pubblica il sito**.
3. In fondo alla pagina trovi il riquadro **Foglio dei luoghi**, con la tabella *Riga / id / Cosa controllare*. Il numero di riga è quello del foglio.

| Segnalazione | Cosa succede | Come rimediare |
|---|---|---|
| id vuoto | la riga non viene pubblicata | scrivi un id |
| id già usato | si pubblica solo la prima riga con quell'id | cambia l'id della seconda |
| tipo non valido | la riga non viene pubblicata | scrivi `sito` o `museo` |
| coordinate mancanti | la pagina c'è, ma il punto non compare sulla mappa | aggiungi `lat` e `lng` |
| museo collegato inesistente | quel collegamento non viene mostrato | controlla l'id del museo in `musei_reperti` |
| file della scheda senza riga nel foglio | il testo non viene usato | controlla che il nome del file sia uguale all'`id` |
| link_esterno non valido | il link non viene mostrato | scrivi un indirizzo completo, es. `https://www.museo.it` |

Se il foglio non si riesce proprio a scaricare (per esempio perché non è più pubblicato), l'aggiornamento si ferma e **online resta la versione precedente del sito**. L'esecuzione in **Actions** ha una ✗ rossa e il messaggio spiega il motivo.

---

## 2. Modificare una pagina di testo su GitHub

Le pagine di testo sono nella cartella **`src/content/pagine`** del progetto su GitHub. Ogni file `.md` è una pagina: per esempio `il-mesolitico.md` è la pagina «il Mesolitico».

### Modificare una pagina esistente

1. Apri il progetto su GitHub ed entra nelle cartelle `src` → `content` → `pagine`.
2. Clicca sul file della pagina, per esempio `il-mesolitico.md`.
3. Clicca sull'icona della **matita** in alto a destra (**Edit this file**).
4. Modifica il testo. La scheda **Preview** mostra l'anteprima.
5. Clicca il pulsante verde **Commit changes…** in alto a destra.
6. Nella finestra che si apre puoi scrivere una breve descrizione (es. «Corretto paragrafo sui Sentinelesi»). Lascia selezionato **Commit directly to the `main` branch** e clicca **Commit changes**.
7. Dopo 2–3 minuti la modifica è online.

### Com'è fatto un file di pagina

```markdown
---
titolo: il Mesolitico
ordine: 2
---

Il testo della pagina comincia qui.

## Un sottotitolo

Un altro paragrafo, con una parola in **grassetto** e un [link](https://esempio.it).
```

La parte tra le due righe `---` contiene le impostazioni della pagina:

| Riga | A cosa serve |
|---|---|
| `titolo:` | Il titolo della pagina e la voce del menu |
| `ordine:` | La posizione nel menu (1 = prima voce). Senza `ordine` la pagina esiste ma non compare nel menu |
| `sezione:` | Facoltativa. Mette la pagina in un sottomenu, per esempio `sezione: chi siamo` |
| `immagine:` | Facoltativa. La grande foto in apertura, con il titolo sopra (vedi la sezione 3) |

Fai attenzione a lasciare le due righe `---` e i due punti dopo ogni nome (`titolo:`).

Il testo della **home** è nel file `home.md`.

### I temi

I temi (il tempo, gli ambienti, la vita quotidiana, le risorse, il pensiero e l'aldilà) sono nella cartella `src/content/pagine/temi`. La pagina «temi» li mostra da sola, a fasce: la foto di ogni fascia è quella indicata in `immagine:`. In home compaiono i **primi tre**, secondo la `posizione`. In fondo a ogni tema ci sono i link «Torna a temi» e «Prosegui con…». Nelle pagine dei temi si usano due righe in più:

| Riga | A cosa serve |
|---|---|
| `posizione:` | L'ordine dei temi (1 = primo) |
| `descrizione:` | Il riassunto che compare nella fascia. Se manca, il sito usa la prima frase del testo. Se il testo contiene i due punti (`:`), mettilo tra virgolette: `descrizione: "…"` |

Per aggiungere un tema basta creare un nuovo file nella cartella `temi`.

### L'accampamento 3D in home

In `home.md` ci sono tre righe che iniziano con `#`, dedicate all'accampamento 3D. Per mostrarlo in home togli il `#` all'inizio di ciascuna e, al posto di `https://edu.cospaces.io/...`, incolla il link di condivisione di CoSpaces. Se in seguito vuoi toglierlo, rimetti i `#`.

### Aggiungere una pagina nuova

1. Nella cartella `src/content/pagine` clicca **Add file** → **Create new file**.
2. Scrivi il nome del file, minuscolo e con i trattini, che finisca in `.md`. Esempio: `la-caccia.md` crea la pagina `…/la-caccia/`.
3. Incolla lo schema qui sopra e cambia titolo, ordine e testo.
4. Clicca **Commit changes…** e poi **Commit changes**, come sopra.

Per togliere una pagina dal menu senza cancellarla, togli la riga `ordine:`.

---

## 2 bis. Scrivere il testo della scheda di un luogo

Ogni luogo del foglio ha una pagina dedicata (la «scheda»). Nome, foto, coordinate e musei vengono dal foglio; il **testo lungo** sta in un file nella cartella **`src/content/luoghi`** su GitHub, che si chiama come l'`id` del foglio seguito da `.md`.

Esempio: per la riga con id `riparo-tagliente` il file è `src/content/luoghi/riparo-tagliente.md`.

**Per scrivere una scheda nuova:**

1. Su GitHub entra nella cartella `src` → `content` → `luoghi`.
2. Clicca **Add file** → **Create new file**.
3. Come nome scrivi l'id seguito da `.md`, per esempio `grotta-di-fumane.md`.
4. Scrivi il testo (stessa formattazione delle pagine: `**grassetto**`, `*corsivo*`, `## Sottotitolo`, link). Il file `_modello.md` nella stessa cartella è un esempio da copiare.
5. Clicca **Commit changes…** e poi **Commit changes**. Dopo 2–3 minuti il testo è online.

Per modificare una scheda esistente: apri il file, clicca la **matita**, modifica e fai **Commit changes**, come per le pagine.

Se il file non c'è, la scheda viene pubblicata lo stesso, con i dati del foglio e senza testo lungo.

---

## 3. Le immagini

Nella colonna `immagine` del foglio, o nella riga `immagine:` di una pagina, puoi mettere:

- **un indirizzo web** dell'immagine, che inizia con `https://`;
- **un link di Google Drive**. Il file deve essere condiviso come «Chiunque abbia il link»: in Drive, tasto destro sul file → **Condividi** → **Accesso generale** → **Chiunque abbia il link** → **Copia link**;
- **il nome di un file caricato su GitHub** (consigliato: è il metodo più affidabile):
  1. Su GitHub entra nella cartella `public` → `immagini`.
  2. Clicca **Add file** → **Upload files** e trascina la foto.
  3. Clicca **Commit changes**.
  4. Nel foglio scrivi solo il nome del file, per esempio `riparo-tagliente.jpg`.

Usa nomi di file senza spazi né accenti e foto larghe al massimo 2000 pixel.

### Mettere una foto accanto a un paragrafo

1. Carica la foto in `public` → `immagini`, come spiegato qui sopra.
2. Apri la pagina e, **dopo il testo che la foto deve accompagnare**, scrivi una riga come questa, con una riga vuota prima e una dopo:

```markdown
![Descrizione della foto per chi non la vede](/immagini/nome-della-foto.jpg "Didascalia che si legge sotto la foto")
```

L'indirizzo deve cominciare con `/immagini/`. Su computer la foto sta accanto al testo, sul telefono va sotto. Due foto su righe attaccate, senza riga vuota in mezzo, formano una fascia larga quanto la pagina.

### Didascalia, autore e licenza

Sono nel file `src/foto.json`, una voce per ogni foto. Per una foto nuova copia una voce che c'è già e cambia i dati; fai attenzione alle virgolette e alla virgola tra una voce e l'altra. Se la foto è vostra, puoi evitare questo file e scrivere la didascalia nella riga qui sopra.

Le foto prese da Wikimedia Commons si possono usare solo indicando autore e licenza: non togliere quei dati. Per **sostituire** una foto, caricane una nuova con un altro nome e cambia il nome nella pagina.

---

## 4. Forzare l'aggiornamento del sito

Il sito rilegge il foglio **ogni notte** (alle 3:00, alle 4:00 con l'ora legale). Per vedere subito una modifica al foglio:

1. Su GitHub apri la scheda **Actions** del progetto.
2. Nella colonna di sinistra clicca **Pubblica il sito**.
3. A destra clicca **Run workflow**, poi il pulsante verde **Run workflow**.
4. Dopo qualche secondo compare una nuova riga:
   - pallino giallo: in corso (2–3 minuti);
   - ✓ verde: fatto, il sito è aggiornato;
   - ✗ rossa: qualcosa non è andato. Clicca sulla riga per leggere il motivo.

Le modifiche alle pagine di testo su GitHub non hanno bisogno di questo passaggio: partono da sole.

> Se il sito online non mostra la modifica, ricarica la pagina forzando il browser: **Ctrl+Maiusc+R** (su Mac **⌘+Maiusc+R**).

---

## Se qualcosa non torna

- **Il luogo non compare sulla mappa ma la pagina c'è:** mancano le coordinate, oppure sono in un formato sbagliato (vedi la nota nella sezione 1).
- **Il luogo non c'è proprio:** controlla `id`, `tipo` e `pubblicato`, poi le segnalazioni in **Actions** (sezione 1).
- **La scheda non ha il testo lungo:** controlla che il file in `src/content/luoghi` si chiami esattamente come l'`id`, con `.md` alla fine.
- **Una pagina di testo è sparita dal menu:** controlla la riga `ordine:` e le righe `---` nel file.
- **L'aggiornamento notturno non parte più:** è previsto un meccanismo che lo tiene attivo. Se in **Actions** compare comunque un avviso giallo che dice che il workflow è disattivato, clicca **Enable workflow**.
