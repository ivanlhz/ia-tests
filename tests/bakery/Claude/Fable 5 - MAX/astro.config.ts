import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// `site` es el dominio canonico de la marca (ficticio, documentado en el README):
// lo usan el sitemap, las etiquetas og:* y el JSON-LD.
export default defineConfig({
  site: 'https://migaja.es',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
