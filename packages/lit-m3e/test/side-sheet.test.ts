import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, expect, test } from 'vitest';
import '../src/button/button.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { M3eSideSheet } from '../src/side-sheet/side-sheet.js';
import { expectAccessible, fixture, record, settled, wait } from './helpers.js';
import { recordSmooth, still } from './overlay-helpers.js';

const part = (el: M3eSideSheet, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const box = (el: M3eSideSheet, selector = '.sheet') => part(el, selector).getBoundingClientRect();

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed', 'back'])
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  return events;
};

afterEach(() => page.viewport(1000, 800));

const layout = (sheet: ReturnType<typeof html>, style = '') => html`
  <div style="display:flex;position:fixed;inset:0;${style}">
    <main style="flex:1;min-width:0"><button>Page</button></main>
    ${sheet}
  </div>
`;

const modal = html`
  <m3e-side-sheet variant="modal">
    <h2 slot="headline">Filters</h2>
    <button>Lakes</button>
    <m3e-button slot="actions" data-close>Apply</m3e-button>
  </m3e-side-sheet>
`;

test('a standard one takes its space from the content and gives it back', async () => {
  const root = await fixture(
    layout(
      html`<m3e-side-sheet
        ><h2 slot="headline">Settings</h2>
        Text</m3e-side-sheet
      >`,
    ),
  );
  const el = root.querySelector('m3e-side-sheet')!;
  const main = root.querySelector('main')!;
  const events = log(el);
  expect(main.offsetWidth).toBe(1000);
  el.show();
  const widths = await recordSmooth(() => main.getBoundingClientRect().width, 600, 110);
  expect(widths.at(-1)).toBeCloseTo(744, 0);
  expect(box(el)).toMatchObject({ left: 744, right: 1000, top: 0, bottom: 800 });
  await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await expectAccessible(root);
  // The page stays usable, and Escape is not for the sheet.
  await userEvent.click(page.getByRole('button', { name: 'Page' }));
  await userEvent.keyboard('{Escape}');
  expect(el.open).toBe(true);
  await userEvent.click(page.getByRole('button', { name: 'Close' }));
  await still(400);
  expect(main.offsetWidth).toBe(1000);
  expect(el.getClientRects().length).toBe(0);
  expect(events).toEqual(['open:', 'opened:', 'close:action', 'closed:action']);
});

test('one that is open from the start does not move in', async () => {
  const root = await fixture(layout(html`<m3e-side-sheet open edge="start">Text</m3e-side-sheet>`));
  const el = root.querySelector('m3e-side-sheet')!;
  expect(root.querySelector('main')!.offsetWidth).toBe(744);
  expect(el.getAnimations({ subtree: true }).length).toBe(0);
});

test('the gap of the row comes along', async () => {
  const root = await fixture(layout(html`<m3e-side-sheet>Text</m3e-side-sheet>`, 'gap:40px'));
  const el = root.querySelector('m3e-side-sheet')!;
  const main = root.querySelector('main')!;
  el.show();
  await el.updateComplete;
  expect(main.getBoundingClientRect().width).toBeGreaterThan(995);
  await still(600);
  expect(main.offsetWidth).toBe(1000 - 256 - 40);
});

test('a modal one takes the focus and gives it back', async () => {
  const root = await fixture(html`<div><button>Open</button>${modal}</div>`);
  const el = root.querySelector('m3e-side-sheet')!;
  root.querySelector('button')!.focus();
  el.show();
  await still(600);
  expect(box(el)).toMatchObject({ left: 744, right: 1000, top: 0, bottom: 800 });
  await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
  expect(el.shadowRoot!.activeElement).toBe(part(el, '.close'));
  await expectAccessible(el);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(el.open).toBe(false);
  expect(document.activeElement).toBe(root.querySelector('button'));
  el.show();
  await wait(100);
  await userEvent.click(part(el, '.scrim'), { position: { x: 20, y: 20 } });
  expect(el.open).toBe(false);
  await still(400);
  el.show();
  await wait(100);
  el.querySelector('m3e-button')!.click();
  expect(el.open).toBe(false);
});

test('has the measurements of the specs', async () => {
  const el = await fixture<M3eSideSheet>(modal);
  const events = log(el);
  el.back = true;
  el.show();
  await still(600);
  const { left, top, right, bottom } = box(el);
  const icon = (selector: string) => {
    const rect = box(el, selector);
    return [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2];
  };
  // Icons of 24px, with 16 and 24px at the sides and 24px above.
  expect(icon('.back')).toEqual([left + 16 + 12, top + 24 + 12]);
  expect(icon('.close')).toEqual([right - 24 - 12, top + 24 + 12]);
  const headline = el.querySelector('h2')!.getBoundingClientRect();
  expect(headline.left).toBe(left + 16 + 24 + 12);
  expect(headline.top).toBe(top + 24);
  const action = el.querySelector('m3e-button')!.getBoundingClientRect();
  expect(action.left).toBe(left + 24);
  expect(bottom - action.bottom).toBe(24);
  expect(getComputedStyle(part(el, '.surface')).borderRadius).toBe('16px 0px 0px 16px');
  await userEvent.click(page.getByRole('button', { name: 'Back' }));
  expect(events.at(-1)).toBe('back:');
  el.back = false;
  el.detached = true;
  await settled();
  expect(box(el)).toMatchObject({ right: 984, top: 16, bottom: 784 });
  expect(getComputedStyle(part(el, '.surface')).borderRadius).toBe('16px');
  el.style.setProperty('--m3e-side-sheet-width', '900px');
  expect(box(el).width).toBe(400);
  await page.viewport(360, 700);
  expect(box(el).width).toBe(360 - 56);
});

test('is at the left edge in RTL, and with edge="start"', async () => {
  const root = await fixture(html`<div dir="rtl">${modal}</div>`);
  const el = root.querySelector('m3e-side-sheet')!;
  el.show();
  const lefts = await record(() => box(el).left, 600);
  expect(Math.max(...lefts)).toBeLessThan(10);
  await still();
  expect(box(el)).toMatchObject({ left: 0, right: 256 });
  expect(getComputedStyle(part(el, '.surface')).borderRadius).toBe('0px 16px 16px 0px');
  root.dir = 'ltr';
  el.edge = 'start';
  await settled();
  expect(box(el)).toMatchObject({ left: 0, right: 256 });
  expect(getComputedStyle(part(el, '.surface')).borderRadius).toBe('0px 16px 16px 0px');
});

test('a swipe to the edge throws a modal one away', async () => {
  const el = await fixture<M3eSideSheet>(modal);
  const events = log(el);
  el.show();
  await still(600);
  part(el, '.sheet').setPointerCapture = () => {};
  const pointer = (type: string, clientX: number) =>
    part(el, '.inner').dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        isPrimary: true,
        pointerType: 'touch',
        clientX,
        clientY: 300,
      }),
    );
  pointer('pointerdown', 800);
  pointer('pointermove', 780);
  // Not further into the window.
  expect(box(el).left).toBe(744);
  pointer('pointermove', 860);
  expect(box(el).left).toBe(804);
  await wait(120);
  pointer('pointerup', 860);
  await still(500);
  expect(el.open).toBe(true);
  expect(box(el).left).toBeCloseTo(744, 0);
  expect(getComputedStyle(part(el, '.scrim')).opacity).toBe('0.32');
  pointer('pointerdown', 800);
  pointer('pointermove', 840);
  pointer('pointermove', 960);
  await wait(120);
  pointer('pointerup', 960);
  expect(el.open).toBe(false);
  await still(400);
  expect(events.slice(-2)).toEqual(['close:swipe', 'closed:swipe']);
});

test('stays in its place when it goes from modal to standard', async () => {
  const root = await fixture(
    layout(html`<m3e-side-sheet variant="modal"><button>In it</button></m3e-side-sheet>`),
  );
  const el = root.querySelector('m3e-side-sheet')!;
  const main = root.querySelector('main')!;
  el.show();
  await still(600);
  expect(main.offsetWidth).toBe(1000);
  el.querySelector('button')!.focus();
  el.variant = 'standard';
  await el.updateComplete;
  const lefts = await record(() => box(el).left, 600);
  for (const left of lefts) expect(Math.abs(left - 744)).toBeLessThan(1);
  expect(main.offsetWidth).toBe(744);
  expect(document.activeElement).toBe(el.querySelector('button'));
  expect(document.documentElement.style.overflow).toBe('');
  el.variant = 'modal';
  await el.updateComplete;
  expect(main.getBoundingClientRect().width).toBeLessThan(760);
  await wait(100);
  el.variant = 'standard';
  await el.updateComplete;
  for (const left of await record(() => box(el).left, 600))
    expect(Math.abs(left - 744)).toBeLessThan(1);
  el.variant = 'modal';
  await still(600);
  expect(main.offsetWidth).toBe(1000);
  expect(part(el, 'dialog').matches(':modal')).toBe(true);
});

test('variant="auto" follows the window', async () => {
  const root = await fixture(
    layout(html`<m3e-side-sheet variant="auto" open>Text</m3e-side-sheet>`),
  );
  const el = root.querySelector('m3e-side-sheet')!;
  expect(part(el, 'dialog').matches(':modal')).toBe(false);
  await page.viewport(400, 800);
  await still(500);
  expect(part(el, 'dialog').matches(':modal')).toBe(true);
  expect(box(el).right).toBe(400);
});

test('turns around without a jump and leaves nothing behind', async () => {
  const root = await fixture(layout(html`<m3e-side-sheet>Text</m3e-side-sheet>`));
  const el = root.querySelector('m3e-side-sheet')!;
  const main = root.querySelector('main')!;
  el.show();
  await still(600);
  el.hide();
  await wait(70);
  el.show();
  const widths = await recordSmooth(() => main.getBoundingClientRect().width, 600, 110);
  expect(widths.at(-1)).toBeCloseTo(744, 0);
  expect(getComputedStyle(part(el, '.body')).opacity).toBe('1');
  for (let i = 0; i < 9; i++) {
    el.open = !el.open;
    await wait(25);
  }
  await still(600);
  expect(main.offsetWidth).toBe(1000);
  el.show();
  await wait(60);
  el.remove();
  root.append(el);
  await still(600);
  expect(main.offsetWidth).toBe(744);
});
