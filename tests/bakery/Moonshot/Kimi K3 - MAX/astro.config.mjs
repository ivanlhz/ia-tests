import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://miga-obrador.es',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
