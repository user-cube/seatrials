import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';
import { content } from './scripts/content.mjs';
import { offline } from './scripts/offline.ts';
import { pages } from './scripts/pages.ts';

const empty = fileURLToPath(new URL('./src/lib/empty.ts', import.meta.url));

export default defineConfig({
  // Relative addresses, so the site works at the root of a domain and under /repository/ on GitHub Pages.
  base: './',
  plugins: [content(), svelte(), pages(), offline()],
  // jsPDF can use these to turn HTML into PDF. We only write text and shapes.
  resolve: { alias: { html2canvas: empty, canvg: empty, dompurify: empty } },
  // licenses.md lists the licenses of the libraries inside the published code, as they require.
  build: { target: 'es2022', modulePreload: { polyfill: false }, license: { fileName: 'licenses.md' } },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
