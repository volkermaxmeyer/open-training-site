// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://courtcards.org',

  vite: {
    plugins: [tailwindcss()]
  },

  // Sitemap for search engines (Volker, 2026-12-12). Left out: the pages that carry noindex (imprint, not-me and the
  // thanks pages after a thumb, /s/<slug>/<vote>/); tests/build.test.ts checks the sitemap against every built page.
  integrations: [
    sitemap({
      filter: (page) => !/\/(imprint|not-me)\/$/.test(page) && !/\/s\/[^/]+\/[^/]+\/$/.test(page),
    }),
  ]
});