import { html, nothing, render, type TemplateResult } from 'lit';
import 'lit-m3e/app-bar';
import 'lit-m3e/chip';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/navigation-bar';
import 'lit-m3e/navigation-rail';
import 'lit-m3e/shape';
import 'lit-m3e/tooltip';
import index from 'virtual:pages';
import './previews.css';
import { fontsReady } from './fonts.js';
import './site.css';
import { loadGuide, loadPage } from './page.js';
import { href, start, type Route } from './router.js';
import { onSettings } from './settings.js';
import './views/code.js';
import { componentView } from './views/component.js';
import { byGroup, componentsView, linkPreview } from './views/components.js';
import { guideView } from './views/guide.js';
import { searchView } from './views/search.js';
import { settingsPanel, toggleSettings } from './views/settings-panel.js';

const SECTIONS = [
  ['', 'Home', 'home'],
  ['start', 'Start', 'rocket_launch'],
  ['components', 'Components', 'widgets'],
  ['motion', 'Motion', 'animation'],
  ['theming', 'Theming', 'palette'],
] as const;

const REPOSITORY = 'https://github.com/hex2f/lit-m3e';

let path = '';
let content: TemplateResult | typeof nothing = nothing;

const section = () => (path.startsWith('start') ? 'start' : path.split('/')[0]!);
const value = (name: string) => name || 'home';

const destinations = () =>
  SECTIONS.map(
    ([name, label, icon]) => html`
      <m3e-navigation-item value=${value(name)} href=${href(name)}>
        <m3e-icon slot="icon">${icon}</m3e-icon>${label}
      </m3e-navigation-item>
    `,
  );

const link = (to: string, title: string) => html`
  <a href=${href(to)} aria-current=${path === to ? 'page' : 'false'}>${title}</a>
`;

/** The pages of a section, where there is room for them. */
function pane() {
  if (section() === 'components') {
    return html`
      ${link('components', 'All components')}
      ${byGroup(index.components).map(
        ({ group, entries }) => html`
          <h2>${group}</h2>
          ${entries.map(({ name, title }) => link(`components/${name}`, title))}
        `,
      )}
    `;
  }
  if (section() === 'start') {
    return index.guides
      .filter(({ name }) => name.startsWith('start'))
      .map(({ name, title }) => link(name, title));
  }
  return nothing;
}

function update() {
  const inPane = pane();
  render(
    html`
      <nav aria-label="Shortcuts"><a class="skip" href="#content">Skip to the content</a></nav>
      <div class="shell">
        <m3e-navigation-rail value=${value(section())} aria-label="Docs">
          ${destinations()}
        </m3e-navigation-rail>
        <div class="column">
          <m3e-app-bar role="banner">
            <a slot="leading" class="logo" href=${href()} aria-label="lit-m3e, home">
              <m3e-shape name="9-sided-cookie" hover="soft-burst" press="circle"></m3e-shape>
              <span>lit-m3e</span>
            </a>
            ${searchView(update)}
            <m3e-icon-button
              slot="trailing"
              variant="standard"
              id="open-settings"
              aria-label="Theme"
              @click=${toggleSettings}
            >
              <m3e-icon>tune</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button
              slot="trailing"
              variant="standard"
              class="repository"
              href=${REPOSITORY}
              aria-label="Repository on GitHub"
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M12 2a10 10 0 0 0-3.160 19.490c.5.090.680-.220.680-.480v-1.700c-2.780.600-3.370-1.340-3.370-1.340-.450-1.150-1.110-1.460-1.110-1.460-.910-.620.070-.610.070-.610 1 .070 1.530 1.030 1.530 1.030.890 1.530 2.340 1.090 2.910.830.090-.650.350-1.090.630-1.340-2.220-.250-4.550-1.110-4.550-4.940 0-1.090.390-1.980 1.030-2.680-.100-.250-.450-1.270.100-2.650 0 0 .840-.270 2.750 1.020a9.560 9.560 0 0 1 5 0c1.910-1.290 2.750-1.020 2.750-1.020.550 1.380.200 2.400.100 2.650.640.700 1.030 1.590 1.030 2.680 0 3.840-2.340 4.690-4.570 4.940.360.310.680.920.680 1.850v2.750c0 .260.180.580.690.480A10 10 0 0 0 12 2Z"
                />
              </svg>
            </m3e-icon-button>
          </m3e-app-bar>
          <div class="below">
            ${
              inPane === nothing
                ? nothing
                : html`<nav class="pane" aria-label="Pages">${inPane}</nav>`
            }
            <main id="content" class=${section() || 'home'}>${content}</main>
            ${settingsPanel()}
          </div>
        </div>
      </div>
      <m3e-navigation-bar value=${value(section())} aria-label="Docs">
        ${destinations()}
      </m3e-navigation-bar>
    `,
    document.body,
  );
}

/** Show where the page is in the list, if that is further down. */
function followInPane() {
  const current = document.querySelector('.pane [aria-current="page"]');
  if (!current) return;
  const list = current.closest('.pane')!;
  const [at, frame] = [current, list].map((element) => element.getBoundingClientRect());
  if (at!.top < frame!.top || at!.bottom > frame!.bottom - 48)
    list.scrollTop += at!.top - frame!.top - frame!.height / 2;
}

const missing = (): Route => ({
  title: 'Not found',
  show() {
    content = html`
      <article class="page missing">
        <m3e-shape name="ghost-ish" style="inline-size: 160px"></m3e-shape>
        <h1 tabindex="-1">There is nothing here</h1>
        <p>The page may have moved.</p>
        <m3e-button href=${href('components')}>All components</m3e-button>
      </article>
    `;
  },
});

async function load(to: string): Promise<Route> {
  if (!to) {
    const [{ homeView }, { wallReady }] = await Promise.all([
      import('./views/home.js'),
      import('./wall/wall.js'),
    ]);
    await wallReady();
    return { title: '', show: () => (content = homeView()) };
  }
  if (to === 'components') {
    return { title: 'Components', show: () => (content = componentsView(index.components)) };
  }
  const name = to === 'motion' ? to : /^components\/([\w-]+)$/.exec(to)?.[1];
  if (name) {
    const [page, guide, api] = await Promise.all([
      loadPage(name),
      to === name ? loadGuide(name) : undefined,
      import('virtual:api'),
    ]);
    if (!page) return missing();
    const entry = index.components.find((component) => component.name === name)!;
    // In the order of the list.
    const sorted = byGroup(index.components).flatMap(({ entries }) => entries);
    const place = sorted.indexOf(entry);
    const around = place < 0 ? undefined : ([sorted[place - 1], sorted[place + 1]] as const);
    return {
      title: page.title,
      show: () =>
        (content = componentView(entry, page, api.default, around ?? [], guide ?? undefined)),
    };
  }
  const guide = await loadGuide(to);
  return guide ? { title: guide.title, show: () => (content = guideView(guide)) } : missing();
}

onSettings(update);

await fontsReady('16px Roboto', "800 16px 'Roboto Flex'", "16px 'Material Symbols Rounded'");

await start({
  region: () => document.querySelector('main')!,
  async load(to) {
    const route = await load(to);
    return {
      title: route.title,
      async show() {
        const from = path;
        path = to;
        route.show();
        update();
        followInPane();
        // On the way back, the picture shrinks into its card.
        if (to === 'components' && from.startsWith('components/')) {
          return linkPreview(from.slice(11), 'closes');
        }
      },
    };
  },
});
document.documentElement.dataset.ready = '';
