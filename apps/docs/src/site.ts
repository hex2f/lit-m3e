import { html, render } from 'lit';
import { codeOf, demoTemplate, loadPage, pageNames } from './page.js';

async function show() {
  const name = location.hash.replace(/^#\//, '');
  const page = name ? await loadPage(name) : null;
  render(
    html`
      <nav>${pageNames.map((n) => html`<a href="#/${n}">${n}</a> `)}</nav>
      ${
        page
          ? html`<main>
              <h1>${page.title}</h1>
              <p>${page.summary}</p>
              ${page.demos.map(
                (demo) => html`
                  <h2>${demo.title}</h2>
                  ${demo.text ? html`<p>${demo.text}</p>` : ''} ${demoTemplate(demo)}
                  ${demo.hideCode ? '' : html`<pre><code>${codeOf(demo.content())}</code></pre>`}
                `,
              )}
            </main>`
          : ''
      }
    `,
    document.body,
  );
  document.documentElement.dataset.ready = '';
}

addEventListener('hashchange', show);
await show();
