// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import icon from "astro-icon";
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://portfolio-kendall-chacon.vercel.app',

  // Páginas del sitio anterior: ahora son secciones de la portada.
  redirects: {
    '/perfil': '/#sobre-mi',
    '/experiencia': '/#experiencia',
    '/certificaciones': '/#experiencia',
    '/proyectos': '/#experiencia',
    '/contacto': '/#contacto',
  },

  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    mdx(),
    icon(),
    sitemap(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
