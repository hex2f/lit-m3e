// Every element has to load and render where there is no DOM. Run after a build: `bun run test:ssr`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, unsafeStatic } from 'lit/static-html.js';
import { analyze, elementsOf } from '../scripts/manifest.mjs';

for (const { tagName, module } of elementsOf(analyze())) {
  test(tagName, async () => {
    await import(`../${module}`);
    const tag = unsafeStatic(tagName);
    const markup = await collectResult(render(html`<${tag}>Content</${tag}>`));
    assert.match(markup, new RegExp(`<${tagName}[^>]*>`));
    assert.match(markup, /shadowroot/);
  });
}

test('a theme for the page', async () => {
  const { createTheme, themeCss } = await import('../dist/theme/theme.js');
  assert.match(
    themeCss(await createTheme({ source: '#6750a4' })),
    /--md-sys-color-primary: light-dark/,
  );
});
