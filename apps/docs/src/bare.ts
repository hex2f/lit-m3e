import { html, render } from 'lit';
import { demoTemplate, loadPage } from './page.js';

const params = new URLSearchParams(location.search);
const page = await loadPage(params.get('bare')!);
if (!page) {
  document.body.textContent = 'No such page';
} else {
  const demos = params.has('demo') ? [page.demos[Number(params.get('demo'))]!] : page.demos;
  render(
    html`${demos.map(
      (demo) => html`
        ${demos.length > 1 ? html`<small style="opacity:.6;padding:8px">${demo.title}</small>` : ''}
        ${demoTemplate(demo, true)}
      `,
    )}`,
    document.body,
  );
}
await document.fonts.ready;
root();

function root() {
  document.documentElement.dataset.ready = '';
}
export {};
