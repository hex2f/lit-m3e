import { defineConfig } from 'vite';
import { m3eCss } from '../../packages/lit-m3e/scripts/css-plugin.mjs';
import { docsPlugin } from './scripts/docs-plugin.mjs';
import { fontPreload } from './scripts/font-preload.mjs';
import { iconFont } from './scripts/icon-font.mjs';

export default defineConfig({
  // Below another path: DOCS_BASE=/lit-m3e/ bun run build
  base: process.env['DOCS_BASE'] ?? '/',
  // The docs run on the library's source, so that a change shows up at once.
  plugins: [docsPlugin(), m3eCss(), iconFont(), fontPreload()],
  resolve: { conditions: ['@lit-m3e/source', 'module', 'browser', 'development|production'] },
  build: { target: 'esnext', chunkSizeWarningLimit: 800, assetsInlineLimit: 0 },
});
