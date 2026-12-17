import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Pagine di testo: ogni file .md in src/content/pagine diventa una pagina del sito.
const pagine = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pagine' }),
  schema: z.object({
    titolo: z.string(),
    // Posizione nel menu (1 = prima). Senza numero la pagina esiste ma non è nel menu.
    ordine: z.number().optional(),
    // Per mettere la pagina in un sottomenu, es. "chi siamo".
    sezione: z.string().optional(),
    descrizione: z.string().optional(),
    immagine: z.string().optional(),
    // Ordine tra le pagine della stessa cartella (es. i temi dentro temi/).
    posizione: z.number().optional(),
    // Solo per la home: un contenuto incorporato (es. l'accampamento 3D).
    incorpora: z.object({ titolo: z.string(), url: z.string() }).optional(),
  }),
});

export const collections = { pagine };
