import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { m3eCss } from './scripts/css-plugin.mjs';

const browsers = (process.env.BROWSERS ?? 'chromium,firefox,webkit').split(',') as (
  'chromium' | 'firefox' | 'webkit'
)[];

export default defineConfig({
  plugins: [m3eCss()],
  test: {
    include: ['test/**/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(),
      viewport: { width: 1000, height: 800 },
      instances: browsers.map((browser) => ({ browser })),
    },
  },
});
