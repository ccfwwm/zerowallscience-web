import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import { mkdir, link } from 'node:fs/promises';
import { filmFiles, filmPath, originalPath } from './src/lib/film-assets.mjs';

const publishFilm = {
  name: 'film-assets',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      // Keep direct links valid for older pages, sharing the same files on disk.
      const source = new URL('.' + originalPath, dir);
      const target = new URL('.' + filmPath, dir);
      await mkdir(target, { recursive: true });
      for (const file of filmFiles) await link(new URL(file, source), new URL(file, target));
      await link(new URL('science-mobile.mp4', source), new URL('overview.mp4', source));
    },
  },
};

export default defineConfig({
  site: 'https://zerowallscience.org',
  integrations: [react(), tailwind(), publishFilm],
  i18n: {
    defaultLocale: 'zh',
    locales: ['en', 'zh'],
    routing: { prefixDefaultLocale: false },
  },
  output: 'static',
  redirects: { '/zh/': '/' },
});
