// Browsers have to take over the markup of a server without errors, and end up with what they
// would have rendered on their own. Run after a build: `bun run test:ssr`.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, unsafeStatic } from 'lit/static-html.js';
import * as playwright from 'playwright';
import { rolldown } from 'rolldown';
import '../dist/index.js';

const icon = (slot = '') => `<m3e-icon${slot && ` slot="${slot}"`}>star</m3e-icon>`;

const SAMPLES = {
  'app bar': `<m3e-app-bar size="large" headline="Inbox" scroll-behavior="collapse"
      ><m3e-icon-button slot="leading" aria-label="Menu">${icon()}</m3e-icon-button
      ><span slot="subtitle">3 new</span></m3e-app-bar>`,
  autocomplete: `<m3e-autocomplete label="City"><m3e-option value="r">Rome</m3e-option
      ><m3e-option value="o">Oslo</m3e-option></m3e-autocomplete>`,
  avatar: '<m3e-avatar name="Ada Lovelace"></m3e-avatar><m3e-avatar label="Ada">A</m3e-avatar>',
  badge: `<m3e-icon-button aria-label="Mail">${icon()}<m3e-badge value="3"></m3e-badge></m3e-icon-button>`,
  'bottom sheet':
    '<m3e-bottom-sheet open variant="standard" headline="Now">Text</m3e-bottom-sheet>',
  button: `<m3e-button toggle selected>${icon('icon')}Save</m3e-button><m3e-button href="#a">Go</m3e-button>`,
  'button group': `<m3e-button-group variant="connected" selection="single" aria-label="View"
      ><m3e-button value="a" selected>Day</m3e-button><m3e-button value="b">Week</m3e-button
      ></m3e-button-group>`,
  card: `<m3e-card href="#a"><h3>Title</h3><m3e-button>Buy</m3e-button></m3e-card>
      <m3e-card interactive>Text</m3e-card>`,
  carousel: `<m3e-carousel aria-label="Places"><m3e-carousel-item label="A"></m3e-carousel-item
      ><m3e-carousel-item label="B" interactive></m3e-carousel-item
      ><m3e-carousel-item>C<span slot="label">D</span></m3e-carousel-item></m3e-carousel>`,
  checkbox: '<label><m3e-checkbox checked></m3e-checkbox> Yes</label>',
  chip: `<m3e-chip-set selection="multiple" aria-label="Filter"
      ><m3e-chip variant="filter" value="a" selected>A</m3e-chip
      ><m3e-chip variant="input" removable>${icon('icon')}B</m3e-chip></m3e-chip-set>`,
  'date picker': `<m3e-date-picker label="Day" value="2026-03-04"></m3e-date-picker
      ><m3e-calendar value="2026-03-04"></m3e-calendar>`,
  dialog: `<m3e-dialog open headline="Leave?">${icon('icon')}Text<m3e-button slot="actions">OK</m3e-button></m3e-dialog>`,
  divider: '<m3e-divider></m3e-divider>',
  fab: `<m3e-fab extended>${icon('icon')}New</m3e-fab><m3e-fab aria-label="New">${icon()}</m3e-fab>`,
  'fab menu': `<m3e-fab-menu><m3e-fab-menu-item>${icon('icon')}A</m3e-fab-menu-item
      ><m3e-fab-menu-item>B</m3e-fab-menu-item></m3e-fab-menu>`,
  'icon button': `<m3e-icon-button toggle selected aria-label="A">${icon()}${icon('selected-icon')}</m3e-icon-button>`,
  list: `<m3e-list aria-label="Food" reorderable handle="start"><m3e-list-item interactive
      supporting-text="B">A${icon('leading')}<m3e-icon-button slot="trailing" aria-label="C">${icon()}</m3e-icon-button
      ></m3e-list-item><m3e-list-item>G<m3e-list-item slot="items">H</m3e-list-item></m3e-list-item></m3e-list>`,
  'selection list': `<m3e-list selection="multiple" aria-label="Food"><m3e-list-item selected value="a">A</m3e-list-item
      ><m3e-list-item value="b">B</m3e-list-item></m3e-list>`,
  'loading indicator': '<m3e-loading-indicator aria-label="Loading"></m3e-loading-indicator>',
  menu: `<m3e-menu open><m3e-menu-item>${icon('icon')}A</m3e-menu-item><m3e-menu-item>B<m3e-menu slot="submenu"
      ><m3e-menu-item>C</m3e-menu-item></m3e-menu></m3e-menu-item></m3e-menu>`,
  'navigation bar': `<m3e-navigation-bar aria-label="Main"><m3e-navigation-item selected>${icon('icon')}A</m3e-navigation-item
      ><m3e-navigation-item badge="3">${icon('icon')}B</m3e-navigation-item></m3e-navigation-bar>`,
  'navigation rail': `<m3e-navigation-rail aria-label="Main"><m3e-fab slot="fab" aria-label="New">${icon()}</m3e-fab
      ><m3e-navigation-item selected>${icon('icon')}A</m3e-navigation-item></m3e-navigation-rail>`,
  'navigation drawer': `<m3e-navigation-drawer open variant="standard" aria-label="Main"
      ><m3e-navigation-item selected>${icon('icon')}A</m3e-navigation-item></m3e-navigation-drawer>`,
  progress: `<m3e-linear-progress value="0.4" wavy aria-label="A"></m3e-linear-progress
      ><m3e-circular-progress aria-label="B"></m3e-circular-progress>`,
  radio: `<m3e-radio-group aria-label="Size"><label><m3e-radio value="a" checked></m3e-radio>A</label
      ><label><m3e-radio value="b"></m3e-radio>B</label></m3e-radio-group>`,
  'scroll field': '<m3e-scroll-field label="Hour" min="0" max="23" value="7"></m3e-scroll-field>',
  search: `<m3e-search-view open><m3e-search-bar slot="bar" label="Search" value="a">${icon('leading')}<m3e-icon-button
      slot="trailing" aria-label="Voice">${icon()}</m3e-icon-button></m3e-search-bar>Results</m3e-search-view>`,
  'segmented button': `<m3e-segmented-button aria-label="Price"><m3e-segment value="a" selected>A</m3e-segment
      ><m3e-segment value="b">B</m3e-segment></m3e-segmented-button>`,
  select: `<m3e-select label="City" value="o"><m3e-option value="r">Rome</m3e-option
      ><m3e-option value="o">Oslo</m3e-option></m3e-select>`,
  'empty text': `<m3e-text-field id="changes"></m3e-text-field><m3e-button>A</m3e-button>
      <script type="module">
        const field = document.querySelector('#changes');
        customElements.whenDefined('m3e-text-field').then(() => setTimeout(() => {
          field.label = 'Name';
          field.supportingText = 'Help';
        }, 100));
      </script>`,
  shape: '<m3e-shape name="sunny" aria-label="Sun"></m3e-shape>',
  'side sheet': `<m3e-side-sheet open headline="Filter">Text<m3e-button slot="actions">OK</m3e-button></m3e-side-sheet>`,
  slider: `<m3e-slider aria-label="A" value="30" value-indicator>${icon('icon')}</m3e-slider
      ><m3e-slider variant="range" value-start="20" value-end="60"></m3e-slider>`,
  snackbar: '<m3e-snackbar open action="Undo" closable>Deleted</m3e-snackbar>',
  'split button': `<m3e-split-button menu-label="More">${icon('icon')}Send<m3e-menu slot="menu"
      ><m3e-menu-item>Later</m3e-menu-item></m3e-menu></m3e-split-button>`,
  switch: `<label><m3e-switch checked icons="both">${icon('selected-icon')}</m3e-switch> On</label>`,
  tabs: `<m3e-tabs aria-label="Trip"><m3e-tab panel="a">${icon('icon')}A</m3e-tab><m3e-tab panel="b" selected>B</m3e-tab></m3e-tabs
      ><m3e-tab-panels><m3e-tab-panel id="a">One</m3e-tab-panel><m3e-tab-panel id="b">Two</m3e-tab-panel></m3e-tab-panels>`,
  'text field': `<m3e-text-field label="Name" value="Ada" clearable supporting-text="B">${icon('leading-icon')}${icon('trailing-icon')}</m3e-text-field
      ><m3e-text-field variant="outlined" baseline label="C" error error-text="D"></m3e-text-field
      ><label>E <m3e-text-field multiline max-length="20"></m3e-text-field></label>`,
  'time picker': '<m3e-time-picker value="07:20"></m3e-time-picker>',
  toolbar: `<m3e-toolbar aria-label="Edit"><m3e-icon-button aria-label="A">${icon()}</m3e-icon-button
      ><m3e-divider></m3e-divider><m3e-button>B</m3e-button><m3e-fab slot="fab" aria-label="C">${icon()}</m3e-fab></m3e-toolbar>`,
  tooltip: `<m3e-button id="t">A</m3e-button><m3e-tooltip for="t">Help</m3e-tooltip
      ><m3e-rich-tooltip for="t" headline="H">Text<m3e-button slot="actions">OK</m3e-button></m3e-rich-tooltip>`,
};

/** What is in the page, with the shadow roots, without what differs between two of the same. */
const content = () => {
  const show = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.data.trim();
    if (!(node instanceof Element) || node.localName === 'style') return '';
    const attributes = [...node.attributes]
      .map(({ name, value }) => [name, value.trim().split(/\s+/).toSorted().join(' ')])
      // Numbers, what motions write on their way, and a value that only counts before the script.
      .filter(
        ([name, value]) =>
          !/^(style|d|value|defer-hydration)$/.test(name) && !value.startsWith('m3e'),
      )
      .map(([name, value]) => `${name}="${value}"`)
      .toSorted();
    const children = [...(node.shadowRoot?.childNodes ?? []), '|', ...node.childNodes];
    return `<${[node.localName, ...attributes].join(' ')}>${children
      .map((child) => (child === '|' ? child : show(child)))
      .filter(Boolean)
      .join('\n')}</${node.localName}>`;
  };
  return [...document.querySelector('main').childNodes].map(show).filter(Boolean).join('\n');
};

/** What is measured in one frame shows in the next. A busy machine takes its time for them. */
const frames = async () => {
  for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
};

let server;
let base;
const pages = new Map();

before(async () => {
  const bundle = await rolldown({
    input: 'hydrate',
    platform: 'browser',
    checks: { pluginTimings: false },
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id === 'hydrate' ? id : null),
        load: (id) =>
          id === 'hydrate'
            ? `import '@lit-labs/ssr-client/lit-element-hydrate-support.js'; import './dist/index.js';`
            : null,
      },
    ],
  });
  const { output } = await bundle.generate({ format: 'esm', codeSplitting: false });
  server = createServer((request, response) => {
    const script = request.url === '/lit-m3e.js';
    response.setHeader('content-type', script ? 'text/javascript' : 'text/html; charset=utf-8');
    response.end(script ? output[0].code : pages.get(decodeURIComponent(request.url)));
  });
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const page = (body, language) =>
  `<!doctype html><html lang="${language}"><meta charset="utf-8"><title>Test</title><main>${body}</main>
  <script type="module" src="/lit-m3e.js"></script></html>`;

for (const engine of (process.env.BROWSERS ?? 'chromium,firefox,webkit').split(',')) {
  test(engine, { concurrency: 4 }, async (t) => {
    const browser = await playwright[engine].launch();
    const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
    const runs = [];
    for (const [name, markup] of Object.entries(SAMPLES)) {
      // A server does not know the language of the page.
      for (const language of ['en', 'de']) {
        const run = t.test(`${name}, ${language}`, async () => {
          const served = await collectResult(render(html`${unsafeStatic(markup)}`));
          assert.match(served, /shadowroot/);
          const looks = [];
          for (const body of [served, markup]) {
            const tab = await context.newPage();
            const problems = [];
            tab.on('pageerror', (error) => problems.push(error.message));
            tab.on('console', (message) => {
              if (message.type() === 'error') problems.push(message.text());
            });
            const path = `/${engine}/${name}/${language}/${looks.length}`;
            pages.set(path, page(body, language));
            await tab.goto(base + encodeURI(path));
            await tab.waitForFunction(() => customElements.get('m3e-button'));
            let last;
            // Until nothing changes any more.
            for (let i = 0; i < 20; i++) {
              await tab.waitForTimeout(150);
              await tab.evaluate(frames);
              const now = await tab.evaluate(content);
              if (now === last) break;
              last = now;
            }
            looks.push(last);
            assert.deepEqual(problems, []);
            await tab.close();
          }
          assert.equal(looks[0], looks[1]);
        });
        runs.push(run);
      }
    }
    await Promise.all(runs);
    await browser.close();
  });
}
