import { defineConfig } from 'vite';
import { m3eCss } from '../../packages/lit-m3e/scripts/css-plugin.mjs';

export default defineConfig({
  // The docs run on the library's source, so that a change shows up at once.
  plugins: [m3eCss()],
  resolve: { conditions: ['source', 'module', 'browser', 'development|production'] },
  build: { target: 'esnext', chunkSizeWarningLimit: 800 },
});
