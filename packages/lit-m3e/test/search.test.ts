import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, expect, onTestFinished, test, vi } from 'vitest';
import '../src/icon-button/icon-button.js';
import '../src/list/list.js';
import '../src/menu/menu.js';
import type { M3eSearchBar } from '../src/search-bar/search-bar.js';
import type { M3eSearchView } from '../src/search-view/search-view.js';
import '../src/search-view/search-view.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { film, still } from './film.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const input = (bar: Element) => part(bar, 'input') as HTMLInputElement;
const box = (el: Element) => el.getBoundingClientRect();
const once = (el: EventTarget, type: string) =>
  new Promise<Event>((resolve) => el.addEventListener(type, resolve, { once: true }));
const during = async (el: EventTarget, type: string, action: () => unknown) => {
  const event = once(el, type);
  await action();
  await event;
};
const press = (keys: string) => userEvent.keyboard(keys);
const visible = (el: Element) => el.checkVisibility({ visibilityProperty: true });

const icon = html`<svg slot="leading" viewBox="0 0 24 24"></svg>`;
const button = (slot: string, label: string) =>
  html`<m3e-icon-button slot=${slot} variant="standard" aria-label=${label}
    ><svg viewBox="0 0 24 24"></svg
  ></m3e-icon-button>`;

afterEach(() => page.viewport(1000, 800));

// Bar -------------------------------------------------------------------------------------------

async function makeBar(template: unknown, width = 400) {
  const root = await fixture(html`<div style="width:${width}px">${template}</div>`);
  return root.querySelector<M3eSearchBar>('m3e-search-bar')!;
}

test('the bar has the measures of the specification', async () => {
  const el = await makeBar(
    html`<m3e-search-bar label="Search photos"
      >${button('leading', 'Menu')}${button('trailing', 'Voice')}${button('avatar', 'Account')}</m3e-search-bar
    >`,
  );
  const outer = box(el);
  expect(outer.height).toBe(56);
  expect(outer.width).toBe(400);
  // A cell of 48px, 4px from the edge and 4px from the text.
  expect(box(input(el)).left - outer.left).toBe(56);
  const [menu, voice, account] = [...el.children].map(box);
  expect((menu!.left + menu!.right) / 2 - outer.left).toBe(28);
  expect(outer.right - (account!.left + account!.right) / 2).toBe(28);
  expect(outer.right - (voice!.left + voice!.right) / 2).toBe(76);
  const style = getComputedStyle(part(el, '.surface'));
  expect(style.borderRadius).not.toBe('0px');
  expect(style.boxShadow).toBe('none');
  expect(getComputedStyle(input(el)).fontSize).toBe('16px');
  await expectAccessible(el);
});

test('the bar is 360 to 720px wide, and 16px from the text without icons', async () => {
  const wide = await makeBar(html`<m3e-search-bar label="Search"></m3e-search-bar>`, 900);
  expect(wide.offsetWidth).toBe(720);
  expect(box(input(wide)).left - box(wide).left).toBe(16);
  const root = await fixture(
    html`<div style="width:900px;display:flex">
      <m3e-search-bar label="Search"></m3e-search-bar>
    </div>`,
  );
  expect(root.querySelector('m3e-search-bar')!.offsetWidth).toBe(360);
});

test('it is a search field with a name', async () => {
  const el = await makeBar(html`<m3e-search-bar label="Search photos">${icon}</m3e-search-bar>`);
  const field = page.getByRole('searchbox', { name: 'Search photos' });
  await expect.element(field).toBeVisible();
  const events: string[] = [];
  for (const type of ['input', 'change', 'search'])
    el.addEventListener(type, () => events.push(`${type} ${el.value}`));
  await userEvent.type(input(el), 'sea');
  expect(el.value).toBe('sea');
  expect(events).toEqual(['input s', 'input se', 'input sea']);
  await press('{Enter}');
  expect(events.at(-1)).toBe('search sea');
});

test('an external label names it, and a click on it focuses the field', async () => {
  const root = await fixture(
    html`<div><label for="s">Photos</label><m3e-search-bar id="s"></m3e-search-bar></div>`,
  );
  await expect.element(page.getByRole('searchbox', { name: 'Photos' })).toBeVisible();
  root.querySelector('label')!.click();
  const el = root.querySelector('m3e-search-bar')!;
  expect(document.activeElement).toBe(el);
  expect(el.shadowRoot!.activeElement).toBe(input(el));
});

test('its name can change', async () => {
  const el = await makeBar(html`<m3e-search-bar aria-label="One"></m3e-search-bar>`);
  await expectAccessible(el);
  el.setAttribute('aria-label', 'Two');
  await settled();
  await expect.element(page.getByRole('searchbox', { name: 'Two' })).toBeVisible();
});

/** The Enter that takes the text of an input method, as Safari sends it. */
const takesText = (field: HTMLElement) => {
  const init = { key: 'Enter', keyCode: 229, bubbles: true, composed: true, cancelable: true };
  field.dispatchEvent(new KeyboardEvent('keydown', init));
};

test('the Enter of an input method does not search, and does not open the view', async () => {
  const { view, bar, open } = await setup();
  let searches = 0;
  view.addEventListener('search', () => searches++);
  input(bar).focus();
  takesText(input(bar));
  await settled();
  expect(view.open).toBe(false);
  await open();
  takesText(input(bar));
  await settled();
  expect(searches).toBe(0);
  expect(view.open).toBe(true);
});

test('the clear button empties the field and keeps the focus there', async () => {
  const el = await makeBar(
    html`<m3e-search-bar label="Search" value="lake"
      >${button('trailing', 'Voice')}</m3e-search-bar
    >`,
  );
  // Both fit at rest.
  await expect.element(page.getByRole('button', { name: 'Voice' })).toBeVisible();
  const events: string[] = [];
  for (const type of ['input', 'change']) el.addEventListener(type, () => events.push(type));
  await userEvent.click(page.getByRole('button', { name: 'Clear' }));
  await settled();
  expect(el.value).toBe('');
  expect(events).toEqual(['input', 'change']);
  expect(el.shadowRoot!.activeElement).toBe(input(el));
  await expect.poll(() => visible(part(el, '.clear'))).toBe(false);
});

test('it takes part in forms', async () => {
  const form = (await fixture(
    html`<form>
      <m3e-search-bar label="Search" name="q" value="lake" required></m3e-search-bar>
    </form>`,
  )) as unknown as HTMLFormElement;
  const el = form.querySelector('m3e-search-bar')!;
  let submits = 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits++;
  });
  expect(new FormData(form).get('q')).toBe('lake');
  input(el).focus();
  await press('{Enter}');
  expect(submits).toBe(1);
  el.addEventListener('search', (event) => event.preventDefault(), { once: true });
  await press('{Enter}');
  expect(submits).toBe(1);
  el.value = '';
  await settled(form);
  expect(form.checkValidity()).toBe(false);
  form.reset();
  await settled(form);
  expect(el.value).toBe('lake');
  expect(form.checkValidity()).toBe(true);
});

test('a disabled bar cannot be used', async () => {
  const el = await makeBar(
    html`<m3e-search-bar label="Search" value="a" disabled></m3e-search-bar>`,
  );
  expect(input(el).disabled).toBe(true);
  expect(visible(part(el, '.clear'))).toBe(false);
  await expectAccessible(el);
});

test('the focus ring shows for the keyboard and not for the pointer', async () => {
  const el = await makeBar(
    html`<button>Before</button><m3e-search-bar label="Search">${icon}</m3e-search-bar>`,
  );
  const outline = () => getComputedStyle(part(el, '.surface')).outlineWidth;
  await userEvent.click(input(el));
  expect(outline()).toBe('0px');
  el.parentElement!.querySelector('button')!.focus();
  await wait(520);
  await userEvent.tab();
  expect(el.shadowRoot!.activeElement).toBe(input(el));
  await expect.poll(outline).toBe('3px');
});

// View ------------------------------------------------------------------------------------------

interface Options {
  small?: boolean;
  attributes?: Partial<M3eSearchView>;
  results?: unknown;
  value?: string;
  dir?: 'ltr' | 'rtl';
}

const words = ['Cabin', 'Peanut', 'Soup'];
const list = html`<m3e-list aria-label="Recent">
  ${words.map((word) => html`<m3e-list-item interactive value=${word}>${word}</m3e-list-item>`)}
</m3e-list>`;

/** What the scroll bar of the page leaves of the window. Its place stays free while it is locked. */
const roomy = () => document.documentElement.offsetWidth;

async function setup(options: Options = {}) {
  const { small = false, attributes = {}, results = list, value = '', dir = 'ltr' } = options;
  await page.viewport(small ? 412 : 1000, small ? 700 : 800);
  const root = await fixture(
    html`<div dir=${dir}>
      <div style="padding:${small ? '60px 24px' : '60px 200px'}">
        <m3e-search-view style="width:${small ? 'auto' : '400px'}">
          <m3e-search-bar slot="bar" label="Search messages" value=${value || nothing}
            >${icon}${button('trailing', 'Voice')}</m3e-search-bar
          >
          ${results}
        </m3e-search-view>
      </div>
      <button id="after">After</button>
      <div style="height:2000px"></div>
    </div>`,
  );
  const view = root.querySelector<M3eSearchView>('m3e-search-view')!;
  const bar = root.querySelector<M3eSearchBar>('m3e-search-bar')!;
  Object.assign(view, attributes);
  await settled(root);
  await frame();
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed'])
    view.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  const open = () => during(view, 'opened', () => userEvent.click(input(bar)));
  return { root, view, bar, events, open, items: [...root.querySelectorAll('m3e-list-item')] };
}

const popup = (view: Element) => part(view, '.popup');
const shown = (view: Element) => popup(view).matches(':popover-open');
const focusInField = (bar: Element) =>
  document.activeElement === bar && bar.shadowRoot!.activeElement === input(bar);

test('at rest the view is a bar in the page', async () => {
  const { view, bar } = await setup();
  expect(box(view).height).toBe(56);
  expect(box(bar).toJSON()).toEqual(box(view).toJSON());
  expect(visible(view.querySelector('m3e-list-item')!)).toBe(false);
  await expect.element(page.getByRole('search')).toBeVisible();
  await expectAccessible(view);
});

test('a click opens it docked on a large window, with the same field and focus', async () => {
  const { view, bar, events, open } = await setup();
  const rest = box(bar);
  const field = input(bar);
  await open();
  expect(events).toEqual(['open:', 'opened:']);
  expect(focusInField(bar)).toBe(true);
  expect(input(bar)).toBe(field);
  // It grows by 12px on each side, and the page does not move.
  expect(box(bar).left).toBeCloseTo(rest.left - 12, 0);
  expect(box(bar).width).toBeCloseTo(rest.width + 24, 0);
  expect(box(bar).top).toBeCloseTo(rest.top, 0);
  expect(box(view).toJSON()).toEqual(rest.toJSON());
  const panel = box(part(view, '.panel'));
  expect(panel.top - box(bar).bottom).toBeCloseTo(2, 1);
  expect(panel.width).toBeCloseTo(box(bar).width, 0);
  expect(panel.bottom - box(bar).top).toBeCloseTo(240, 0);
  expect(getComputedStyle(part(view, '.panel')).borderRadius).toBe('12px');
  await expect.element(page.getByRole('dialog', { name: 'Search messages' })).toBeVisible();
  await expect.element(page.getByRole('status')).toHaveTextContent('Results available');
  await expectAccessible(view);
});

test('it covers a small window, with a margin of 12px around the bar', async () => {
  const { view, bar, open } = await setup({ small: true });
  await open();
  const width = roomy();
  expect(box(part(view, '.panel')).toJSON()).toMatchObject({ x: 0, y: 0, width, height: 700 });
  expect(box(bar)).toMatchObject({ left: 12, width: width - 24, top: 8 });
  // 2px between the bar and the results.
  expect(box(view.querySelector('m3e-list')!).top - box(bar).bottom).toBe(2);
  await expectAccessible(view);
});

test('the divided style is one container with a line', async () => {
  const { view, bar, open } = await setup({ attributes: { variant: 'divided' } });
  const rest = box(bar);
  await open();
  const panel = box(part(view, '.panel'));
  expect(panel.left).toBeCloseTo(rest.left, 0);
  expect(panel.top).toBeCloseTo(rest.top, 0);
  expect(getComputedStyle(part(view, '.panel')).borderRadius).toBe('28px');
  const divider = box(part(view, '.divider'));
  expect(divider.height).toBe(1);
  expect(divider.top - panel.top).toBe(56);
  await expectAccessible(view);
});

test('the divided style has a header of 72px over a whole window', async () => {
  const { view, bar, open } = await setup({ small: true, attributes: { variant: 'divided' } });
  await open();
  expect(box(bar)).toMatchObject({ left: 0, width: roomy() });
  expect(box(part(view, '.divider')).top).toBe(72);
  expect(box(view.querySelector('m3e-list')!).top).toBe(73);
});

test('it changes its layout with the window while it is open', async () => {
  const { view, bar, open } = await setup();
  await open();
  await page.viewport(412, 700);
  await expect.poll(() => bar.expanded).toBe('full-screen');
  await expect.poll(() => box(bar).width).toBeCloseTo(roomy() - 24, 0);
  await page.viewport(1000, 800);
  await expect.poll(() => bar.expanded).toBe('docked');
  await expect.poll(() => box(bar).width).toBeCloseTo(424, 0);
  expect(view.open).toBe(true);
});

test('the back button closes it, brings back the text and releases the focus', async () => {
  const { view, bar, events, open } = await setup();
  await open();
  await press('cab');
  expect(bar.value).toBe('cab');
  events.length = 0;
  await during(view, 'closed', () => userEvent.click(page.getByRole('button', { name: 'Back' })));
  expect(events).toEqual(['close:action', 'closed:action']);
  expect(bar.value).toBe('');
  expect(bar.contains(document.activeElement)).toBe(false);
  expect(shown(view)).toBe(false);
  expect(bar.expanded).toBe(null);
  expect(box(bar).toJSON()).toEqual(box(view).toJSON());
  // Nothing is left of the motion.
  expect(part(view, '.field').getAnimations({ subtree: true })).toEqual([]);
});

test('Escape closes it and leaves the focus in the field', async () => {
  const { view, bar, open } = await setup({ value: 'cabin' });
  await open();
  await press('x');
  await during(view, 'closed', () => press('{Escape}'));
  expect(bar.value).toBe('cabin');
  expect(focusInField(bar)).toBe(true);
  expect(view.open).toBe(false);
  // The down arrow opens it again.
  await during(view, 'opened', () => press('{ArrowDown}'));
  expect(focusInField(bar)).toBe(true);
});

test('Escape in the results closes it, too', async () => {
  const { view, bar, open } = await setup();
  await open();
  await press('{ArrowDown}');
  expect(focusInField(bar)).toBe(false);
  await during(view, 'closed', () => press('{Escape}'));
  expect(focusInField(bar)).toBe(true);
});

test('a press on the scrim closes it, keeps the text and clicks nothing below', async () => {
  const { root, view, bar, open } = await setup();
  let clicks = 0;
  root.addEventListener('click', () => clicks++);
  await open();
  await press('cab');
  clicks = 0;
  await during(view, 'closed', () =>
    userEvent.click(part(view, '.scrim'), { position: { x: 20, y: 700 } }),
  );
  expect(clicks).toBe(0);
  expect(bar.value).toBe('cab');
  expect(bar.contains(document.activeElement)).toBe(false);
});

test('a listener can keep it open', async () => {
  const { view, bar, open } = await setup();
  await open();
  await press('cab');
  view.addEventListener('close', (event) => event.preventDefault());
  await press('{Escape}');
  await userEvent.click(page.getByRole('button', { name: 'Back' }));
  expect(view.open).toBe(true);
  expect(bar.value).toBe('cab');
});

test('typing opens it, and the way back starts before the first letter', async () => {
  const { view, bar } = await setup({ value: 'so' });
  input(bar).focus();
  await frame();
  expect(view.open).toBe(false); // The focus alone does not open it.
  await during(view, 'opened', () => press('{End}u'));
  expect(bar.value).toBe('sou');
  await during(view, 'closed', () => press('{Escape}'));
  expect(bar.value).toBe('so');
});

test('Enter opens it first, and then searches', async () => {
  const { view, bar } = await setup({ value: 'soup' });
  const searches: string[] = [];
  view.addEventListener('search', () => searches.push(bar.value));
  input(bar).focus();
  await during(view, 'opened', () => press('{Enter}'));
  expect(searches).toEqual([]);
  await during(view, 'closed', () => press('{Enter}'));
  expect(searches).toEqual(['soup']);
  expect(bar.value).toBe('soup');
  expect(focusInField(bar)).toBe(false);
});

test('if the search event is cancelled it stays open, and the focus goes to the results', async () => {
  const { view, bar, open, items } = await setup();
  view.addEventListener('search', (event) => event.preventDefault());
  await open();
  await press('soup{Enter}');
  await settled();
  expect(view.open).toBe(true);
  expect(bar.value).toBe('soup');
  // So that an on-screen keyboard does not cover them.
  expect(view.shadowRoot!.activeElement).toBe(part(view, '.results'));
  await press('{ArrowUp}');
  expect(focusInField(bar)).toBe(true);
  await press('{Enter}');
  await settled();
  await press('{ArrowDown}');
  expect(document.activeElement).toBe(items[0]);
});

test('the results end above an on-screen keyboard', async () => {
  const keyboard = Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, height: 0 });
  const { visualViewport } = window;
  Object.defineProperty(window, 'visualViewport', { value: keyboard, configurable: true });
  onTestFinished(() => {
    Object.defineProperty(window, 'visualViewport', { value: visualViewport, configurable: true });
  });
  const toggle = (height: number) => {
    keyboard.height = innerHeight - height;
    keyboard.dispatchEvent(new Event('resize'));
  };
  const small = await setup({ small: true });
  toggle(0);
  await small.open();
  const space = () => getComputedStyle(part(small.view, '.results')).paddingBottom;
  expect(space()).toBe('0px');
  toggle(300);
  expect(space()).toBe('300px');
  await during(small.view, 'closed', () => small.view.hide());

  const { root, view, open } = await setup({
    results: html`<div style="height:2000px">Results</div>`,
  });
  toggle(0);
  root.style.paddingTop = '200px';
  await open();
  await still();
  expect(box(part(view, '.panel')).bottom).toBeGreaterThan(700);
  toggle(400);
  expect(box(part(view, '.panel')).bottom).toBeCloseTo(388, 0);
});

test('the arrow keys go from the field through the results and back', async () => {
  const { bar, open, items } = await setup();
  await open();
  await press('{ArrowUp}');
  expect(focusInField(bar)).toBe(true);
  await press('{ArrowDown}');
  expect(document.activeElement).toBe(items[0]);
  await press('{ArrowDown}{ArrowDown}{ArrowDown}');
  expect(document.activeElement).toBe(items[2]);
  await press('{ArrowUp}{ArrowUp}');
  expect(document.activeElement).toBe(items[0]);
  await press('{ArrowUp}');
  expect(focusInField(bar)).toBe(true);
});

test('Tab stays in the view', async () => {
  const { root, view, open } = await setup();
  await open();
  for (let i = 0; i < 8; i++) {
    await userEvent.tab();
    expect(view.contains(document.activeElement)).toBe(true);
  }
  for (let i = 0; i < 8; i++) {
    await userEvent.tab({ shift: true });
    expect(view.contains(document.activeElement)).toBe(true);
  }
  await during(view, 'closed', () => view.hide());
  root.querySelector<HTMLElement>('#after')!.focus();
  expect(document.activeElement!.id).toBe('after');
});

test('a click on a result fills the field and searches', async () => {
  const { view, bar, open, items } = await setup();
  const events: string[] = [];
  for (const type of ['input', 'change', 'search'])
    view.addEventListener(type, () => events.push(`${type} ${bar.value}`));
  await open();
  await during(view, 'closed', () => userEvent.click(items[1]!));
  expect(events).toEqual(['input Peanut', 'change Peanut', 'search Peanut']);
  expect(focusInField(bar)).toBe(false);
});

test('a result without a value only closes it, and a cancelled click does nothing', async () => {
  const { view, bar, open, items } = await setup({
    results: html`<m3e-list aria-label="People">
      <m3e-list-item interactive>Ada</m3e-list-item>
      <m3e-list-item interactive @click=${(event: Event) => event.preventDefault()}
        >Ali</m3e-list-item
      >
    </m3e-list>`,
  });
  await open();
  await userEvent.click(items[1]!);
  expect(view.open).toBe(true);
  await during(view, 'closed', () => userEvent.click(items[0]!));
  expect(bar.value).toBe('');
});

test('the page behind it does not scroll while it is open', async () => {
  const { view, open } = await setup();
  await open();
  expect(getComputedStyle(document.documentElement).overflowY).toBe('hidden');
  await during(view, 'closed', () => press('{Escape}'));
  expect(getComputedStyle(document.documentElement).overflowY).not.toBe('hidden');
});

test('it says what there is, every time that it changes', async () => {
  const { view, open } = await setup({ results: nothing });
  await open();
  const status = part(view, '.status');
  const says = (text: string) => expect.poll(() => status.textContent).toBe(text);
  expect(visible(part(view, '.panel'))).toBe(false); // It is only the bar.
  expect(status.textContent).toBe('');
  view.insertAdjacentHTML('beforeend', '<p>No one found</p>');
  await says('No one found');
  expect(visible(part(view, '.panel'))).toBe(true);
  const result = view.lastElementChild!;
  result.innerHTML = '<button>Ada</button>';
  await says('Results available');
  // Screen readers only read it again if it was gone.
  result.querySelector('button')!.textContent = 'Ali';
  await says('');
  await says('Results available');
  await during(view, 'closed', () => view.hide());
  expect(status.textContent).toBe('');
});

test('results without anything to click scroll with the keyboard', async () => {
  const { view, open } = await setup({
    results: html`<div style="height:2000px">Results</div>`,
  });
  await open();
  const results = part(view, '.results');
  await expect.poll(() => results.tabIndex).toBe(0);
  await expectAccessible(view);
  results.focus();
  await press('{ArrowDown}');
  await expect.poll(() => results.scrollTop).toBeGreaterThan(0);
});

test('a disabled bar does not open the view', async () => {
  const { view, bar } = await setup();
  bar.disabled = true;
  await settled(view);
  await userEvent.click(bar, { force: true });
  await wait(50);
  expect(view.open).toBe(false);
});

const times = (to: number) => Array.from({ length: to / 10 + 1 }, (_, i) => i * 10);

test.each(['contained', 'divided'] as const)(
  'the bar of the %s style turns around without a jump',
  async (variant) => {
    const { view, bar } = await setup({ small: true, attributes: { variant } });
    const top = () => box(bar).top;
    expect(top()).toBe(60);
    const path = [top()];
    for (const [open, ms] of [
      [true, 70],
      [false, 40],
      [true, 400],
    ] as const) {
      view.open = open;
      await settled();
      path.push(...film(top, times(ms)));
    }
    expect(path.at(-1)).toBeCloseTo(8, 0);
    expect(Math.min(...path)).toBeGreaterThan(-4);
    // The whole way is 52px.
    expect(Math.max(...path.slice(1).map((y, i) => Math.abs(y - path[i]!)))).toBeLessThan(16);
    await during(view, 'closed', () => view.hide());
    expect(top()).toBe(60);
    expect(shown(view)).toBe(false);
  },
);

test('the container of the divided style closes to the shape of the bar, and no further', async () => {
  const { view, bar } = await setup({ small: true, attributes: { variant: 'divided' } });
  view.show();
  await still();
  view.hide();
  await settled();
  const panel = part(view, '.panel');
  // From the bottom of the bar to the bottom of the container.
  const rest = film(() => {
    const inset = getComputedStyle(panel).clipPath.split(' round')[0]!;
    const [all, , bottom = all] = inset.match(/-?[\d.]+/g)!.map(Number);
    return box(panel).height - bottom! - box(bar).bottom;
  }, times(300));
  expect(rest[0]).toBeGreaterThan(500);
  expect(Math.min(...rest)).toBeGreaterThan(-0.5);
  expect(rest.at(-1)).toBeCloseTo(0, 0);
});

test.each(['contained', 'divided'] as const)(
  'with reduced motion the %s view only fades',
  async (variant) => {
    const { matches } = Object.getOwnPropertyDescriptors(MediaQueryList.prototype);
    const reduced = vi.spyOn(MediaQueryList.prototype, 'matches', 'get');
    reduced.mockImplementation(function (this: MediaQueryList) {
      return this.media.includes('reduced-motion') || matches.get!.call(this);
    });
    onTestFinished(() => reduced.mockRestore());
    const { view } = await setup({ small: true, attributes: { variant } });
    const started = vi.spyOn(Element.prototype, 'animate');
    onTestFinished(() => started.mockRestore());
    for (const open of [true, false]) {
      await during(view, open ? 'opened' : 'closed', () => (view.open = open));
      const moved = started.mock.calls.flatMap(([frames]) =>
        (frames as Keyframe[]).flatMap((keyframe) => Object.keys(keyframe)),
      );
      expect(new Set(moved)).toEqual(new Set(['opacity']));
      started.mockClear();
    }
  },
);

test('a press on the bar turns the exit around', async () => {
  const { view, bar, open, events } = await setup();
  await open();
  await press('{Escape}');
  expect(view.open).toBe(false);
  await userEvent.click(input(bar));
  expect(view.open).toBe(true);
  await still();
  await frame();
  expect(shown(view)).toBe(true);
  expect(events.at(-1)).toBe('opened:');
  expect(part(view, '.panel').inert).toBe(false);
});

test('it can be removed at any time', async () => {
  const { root, view, bar } = await setup();
  view.show();
  await wait(60);
  view.remove();
  await wait(60);
  expect(getComputedStyle(document.documentElement).overflowY).not.toBe('hidden');
  root.append(view);
  await expect.poll(() => shown(view)).toBe(true);
  await during(view, 'closed', () => view.hide());
  expect(box(bar).toJSON()).toEqual(box(view).toJSON());
});

test('it is placed right in RTL, and stays in the window', async () => {
  const { view, bar, open } = await setup({ dir: 'rtl' });
  const rest = box(bar);
  await open();
  expect(box(bar).left).toBeCloseTo(rest.left - 12, 0);
  expect(box(part(bar, '.back')).left).toBeGreaterThan(box(input(bar)).left);
  await during(view, 'closed', () => view.hide());
  view.style.position = 'absolute';
  view.style.left = '0';
  await during(view, 'opened', () => view.show());
  expect(box(bar).left).toBe(12);
});

test('keys in a menu inside of the results are for the menu', async () => {
  const { view, open } = await setup({
    results: html`<button id="more">More</button>
      <m3e-menu anchor="more"
        ><m3e-menu-item>One</m3e-menu-item><m3e-menu-item>Two</m3e-menu-item></m3e-menu
      >`,
  });
  const menu = view.querySelector('m3e-menu')!;
  onTestFinished(() => menu.hide());
  await open();
  // Buttons that open something do not close the view.
  view.querySelector('#more')!.addEventListener('click', (event) => event.stopPropagation());
  menu.show();
  await expect.poll(() => menu.contains(document.activeElement)).toBe(true);
  await press('{ArrowDown}');
  expect(document.activeElement!.textContent).toBe('Two');
  await press('{Escape}');
  expect(menu.open).toBe(false);
  expect(view.open).toBe(true);
});
