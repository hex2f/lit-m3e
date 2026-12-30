import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { m3eCss } from './scripts/css-plugin.mjs';

const browsers = (process.env.BROWSERS ?? 'chromium,firefox,webkit').split(',') as (
  'chromium' | 'firefox' | 'webkit'
)[];

export default defineConfig({
  plugins: [m3eCss()],
  // Runs at the same time need a cache each.
  cacheDir: process.env.VITEST_CACHE ?? 'node_modules/.vitest',
  optimizeDeps: {
    include: [
      'axe-core',
      'lit',
      'lit/decorators.js',
      ...['class-map', 'guard', 'if-defined', 'live', 'ref', 'repeat', 'style-map', 'when'].map(
        (name) => `lit/directives/${name}.js`,
      ),
    ],
  },
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      // They take up room for most people with a mouse, and must not come and go in a motion.
      provider: playwright({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } }),
      viewport: { width: 1000, height: 800 },
      instances: browsers.map((browser) => ({ browser })),
    },
  },
});
