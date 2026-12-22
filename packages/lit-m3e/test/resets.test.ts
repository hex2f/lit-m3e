import { html } from 'lit';
import { userEvent } from 'vitest/browser';
import { expect, onTestFinished, test } from 'vitest';
import '../src/index.js';
import { fixture, frame, settled, wait } from './helpers.js';

/** What many pages have for everything, among them all with Tailwind. */
const RESET = `
  *, ::before, ::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
  hr { height: 0; border-top-width: 1px; }
  h2 { font-size: inherit; font-weight: inherit; }
  img, svg { display: block; max-width: 100%; height: auto; }
  input { font: inherit; background-color: transparent; }
  :focus-visible { outline: 3px solid red; }
`;

function reset() {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(RESET);
  document.adoptedStyleSheets.push(sheet);
  onTestFinished(() => {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
  });
}

const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="30" height="20"/>')}`;
const button = (slot = '') => html`
  <m3e-icon-button slot=${slot} aria-label="Search"><m3e-icon>search</m3e-icon></m3e-icon-button>
`;

/** Where everything is, also inside of the elements. */
function boxes(root: Element | ShadowRoot): string[] {
  return [...root.querySelectorAll('*')].flatMap((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const place = [x, y, width, height].map((value) => value.toFixed(1)).join(' ');
    const line = `${element.localName}.${element.getAttribute('class')} ${place}`;
    return [line, ...(element.shadowRoot ? boxes(element.shadowRoot) : [])];
  });
}

test.each([
  [
    'toolbar',
    html`<m3e-toolbar aria-label="Edit"
      >${button()}${button()}<m3e-divider vertical></m3e-divider>${button()}</m3e-toolbar
    >`,
  ],
  [
    'vertical toolbar',
    html`<m3e-toolbar vertical aria-label="Edit">${button()}${button()}</m3e-toolbar>`,
  ],
  [
    'app bar',
    html`<m3e-app-bar headline="Photos"
      >${button('leading')}${button('trailing')}<img slot="avatar" src=${image} alt=""
    /></m3e-app-bar>`,
  ],
  ['search bar', html`<m3e-search-bar label="Search">${button('trailing')}</m3e-search-bar>`],
  [
    'text field',
    html`<m3e-text-field label="Name" value="Ada">${button('trailing')}</m3e-text-field>`,
  ],
  [
    'text area',
    html`<m3e-text-field multiline label="Name" value="Ada">${button('trailing')}</m3e-text-field>`,
  ],
  [
    'list',
    html`
      <m3e-list>
        <m3e-list-item
          ><img slot="leading" src=${image} alt="" />One${button('trailing')}</m3e-list-item
        >
        <m3e-list-item
          ><m3e-icon slot="leading">mail</m3e-icon>Two<m3e-checkbox
            slot="trailing"
            aria-label="Done"
          ></m3e-checkbox
        ></m3e-list-item>
      </m3e-list>
    `,
  ],
  ['tabs', html`<m3e-tabs><m3e-tab>One</m3e-tab><m3e-tab>Two</m3e-tab></m3e-tabs>`],
  [
    'segmented button',
    html`
      <m3e-segmented-button aria-label="View">
        <m3e-segment value="day">Day</m3e-segment><m3e-segment value="week">Week</m3e-segment>
      </m3e-segmented-button>
    `,
  ],
  [
    'chips',
    html`
      <m3e-chip-set aria-label="People">
        <m3e-chip variant="input"><img slot="avatar" src=${image} alt="" />Ada</m3e-chip
        ><input aria-label="Add" />
      </m3e-chip-set>
    `,
  ],
  ['avatar', html`<m3e-avatar><img src=${image} alt="" /></m3e-avatar>`],
  [
    'navigation rail',
    html`
      <m3e-navigation-rail expanded aria-label="Main">
        <m3e-navigation-item>Mail</m3e-navigation-item><m3e-divider></m3e-divider>
        <m3e-navigation-section label="Labels"
          ><m3e-navigation-item>Family</m3e-navigation-item></m3e-navigation-section
        >
      </m3e-navigation-rail>
    `,
  ],
])('a reset of the page changes nothing in a %s', async (_, template) => {
  const root = await fixture(html`<div style="inline-size: 400px">${template}</div>`);
  await settled(root);
  // Toolbars measure themselves first.
  await wait(100);
  const before = boxes(root);
  reset();
  await settled(root);
  await wait(100);
  expect(boxes(root)).toEqual(before);
});

test('a reset of the page changes nothing in an open menu', async () => {
  const root = await fixture(html`
    <div>
      <button id="more" style="font: 16px monospace; padding: 0; border: 0">More</button>
      <m3e-menu anchor="more">
        <m3e-menu-item>Reply</m3e-menu-item>
        <hr />
        <m3e-menu-item>Archive</m3e-menu-item>
      </m3e-menu>
    </div>
  `);
  const menu = root.querySelector('m3e-menu')!;
  const opened = new Promise((resolve) => menu.addEventListener('opened', resolve, { once: true }));
  menu.open = true;
  await opened;
  const sizes = () =>
    [...menu.children].map((child) => {
      const { width, height } = child.getBoundingClientRect();
      return `${width} ${height} ${getComputedStyle(child).margin}`;
    });
  const before = sizes();
  reset();
  await frame();
  expect(sizes()).toEqual(before);
});

test('a ring of the page does not add to the one of the element', async () => {
  reset();
  const root = await fixture(html`<div><m3e-button>Send</m3e-button></div>`);
  await userEvent.tab();
  const send = root.querySelector('m3e-button')!;
  expect(document.activeElement).toBe(send);
  expect(getComputedStyle(send).outlineStyle).toBe('none');
  const surface = send.shadowRoot!.querySelector('.surface')!;
  await expect.poll(() => getComputedStyle(surface).outlineWidth).toBe('3px');
});
