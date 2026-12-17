// @ts-check
import { defineConfig } from 'astro/config';

// Su GitHub Pages l'Action imposta SITE e BASE (es. https://utente.github.io e /nome-repo).
// In locale il sito gira su http://localhost:4321/.
export default defineConfig({
  site: process.env.SITE || 'http://localhost:4321',
  base: process.env.BASE || '/',
  trailingSlash: 'always',
});
