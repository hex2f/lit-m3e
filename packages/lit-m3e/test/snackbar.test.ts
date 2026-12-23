import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, expect, test } from 'vitest';
import '../src/bottom-sheet/bottom-sheet.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import '../src/dialog/dialog.js';
import { M3eSnackbar, snackbar } from '../src/snackbar/snackbar.js';
import { expectAccessible, fixture, wait } from './helpers.js';
import { recordSmooth, SLOW, still } from './overlay-helpers.js';

const part = (el: M3eSnackbar, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const box = (el: M3eSnackbar, selector = '.container') =>
  part(el, selector).getBoundingClientRect();
/** Longer than the pause between two of them. */
const PAUSE = 400;
const all = () => [...document.querySelectorAll('m3e-snackbar')];

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed', 'action'])
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  return events;
};

afterEach(async () => {
  for (const el of all()) el.remove();
  // The time stands still for one that opens below the pointer.
  await userEvent.unhover(document.body);
  await page.viewport(1000, 800);
  await still(PAUSE);
});

test('has the measurements of the specs', async () => {
  await page.viewport(376, 700);
  const { element: el } = snackbar('Photo archived', { action: 'Undo', closable: false });
  await still(600);
  expect(box(el)).toMatchObject({ left: 16, right: 360, bottom: 684, height: 48 });
  expect(box(el, '.text > div').left).toBe(32);
  expect(box(el, '.action').right).toBeCloseTo(360 - 8, 1);
  el.closable = true;
  await el.updateComplete;
  const icon = box(el, '.close');
  expect(icon.right - 8).toBeCloseTo(360 - 12, 1);
  expect(icon.left + 8 - box(el, '.action').right).toBeCloseTo(12, 1);
  el.textContent = 'The photo is in the archive now. You can find it there for a year.';
  await wait(50);
  expect(box(el).height).toBe(68);
  el.action = 'Show the archive';
  await el.updateComplete;
  expect(box(el).height).toBe(112);
  expect(box(el, '.text > div').width).toBe(344 - 32);
  await page.viewport(1000, 700);
  // One line again, as wide as it needs.
  await expect.poll(() => box(el).height).toBe(48);
  expect((box(el).left + box(el).right) / 2).toBeCloseTo(500, 0);
  el.placement = 'start';
  await el.updateComplete;
  expect(box(el).left).toBe(16);
  el.style.setProperty('--m3e-snackbar-offset', '88px');
  expect(box(el).bottom).toBe(700 - 88);
});

test('is announced, does not take the focus and closes by itself', async () => {
  const root = await fixture(html`<button>Save</button>`);
  root.focus();
  const { element: el, closed } = snackbar('Saved', { duration: 600 });
  const events = log(el);
  await el.updateComplete;
  const live = part(el, '.live');
  // Empty at first, so that the text is a change.
  expect(live.textContent).toBe('');
  await still(300);
  await expect.element(page.getByRole('status')).toHaveTextContent('Saved');
  expect(document.activeElement).toBe(root);
  await expectAccessible(el);
  expect(await closed).toBe('timeout');
  expect(events.slice(-2)).toEqual(['close:timeout', 'closed:timeout']);
  expect(el.isConnected).toBe(false);
  expect(document.activeElement).toBe(root);
});

test(
  'the time stands still while the pointer is on it',
  async () => {
    const { element: el } = snackbar('Saved', { duration: 4000 });
    await still(200);
    await userEvent.hover(part(el, '.container'));
    await still(4000);
    expect(el.open).toBe(true);
    el.textContent = 'Saved again';
    await still(200);
    expect(part(el, '.live').textContent).toBe('Saved again');
    expect(el.open).toBe(true);
    await userEvent.unhover(part(el, '.container'));
    await still(1500);
    expect(el.open).toBe(true);
    await expect.poll(() => el.open, { timeout: 5000 }).toBe(false);
  },
  SLOW,
);

test('with an action it stays, and says what happened', async () => {
  let undone = 0;
  const { element: el, closed } = snackbar('Moved to the bin', {
    action: 'Undo',
    duration: 100,
    onAction: () => undone++,
  });
  await still(600);
  expect(el.open).toBe(true);
  await userEvent.click(page.getByRole('button', { name: 'Undo' }));
  expect(undone).toBe(1);
  expect(await closed).toBe('action');
  await still(PAUSE);

  const second = snackbar('Moved to the bin', { action: 'Undo' });
  await still(300);
  await userEvent.click(page.getByRole('button', { name: 'Close' }));
  expect(await second.closed).toBe('dismissed');
});

test('a listener of the element can keep it open', async () => {
  const el = await fixture<M3eSnackbar>(
    html`<m3e-snackbar open action="Retry">No connection</m3e-snackbar>`,
  );
  const events = log(el);
  el.addEventListener('action', (event) => event.preventDefault(), { once: true });
  await still(700);
  part(el, '.action').click();
  expect(el.open).toBe(true);
  part(el, '.action').click();
  expect(el.open).toBe(false);
  await still(300);
  expect(events).toEqual(['opened:', 'action:', 'action:', 'close:action', 'closed:action']);
});

test(
  'they wait for each other, and one can replace them',
  async () => {
    const first = snackbar('First', { duration: 300 });
    const second = snackbar('Second', { duration: 2000 });
    const third = snackbar('Third');
    const texts = () => all().map((el) => el.textContent);
    expect(texts()).toEqual(['First']);
    third.close();
    expect(await third.closed).toBe('dismissed');
    await first.closed;
    expect(texts()).toEqual([]);
    await expect.poll(texts).toEqual(['Second']);
    await second.closed;
    await still(PAUSE);
    expect(texts()).toEqual([]);

    const old = snackbar('1 of 3 sent');
    const waiting = snackbar('Never shown');
    await still(300);
    const now = snackbar('2 of 3 sent', { replace: true });
    expect(now.element.isConnected).toBe(true);
    expect(await old.closed).toBe('dismissed');
    expect(await waiting.closed).toBe('dismissed');
    expect(texts()).toEqual(['2 of 3 sent']);
    now.element.remove();
    expect(await now.closed).toBe('dismissed');
    await still(PAUSE);
    // One that is removed does not block the others.
    const last = snackbar('All sent', { duration: 100 });
    expect(texts()).toEqual(['All sent']);
    expect(await last.closed).toBe('timeout');
  },
  SLOW,
);

test('the keyboard reaches it, Escape closes it and the focus goes back', async () => {
  const root = await fixture(html`<button>Delete</button>`);
  root.focus();
  const { element: el, closed } = snackbar('Deleted', { action: 'Undo' });
  await still(300);
  await userEvent.keyboard('{Alt>}g{/Alt}');
  expect(document.activeElement).toBe(el);
  expect(el.shadowRoot!.activeElement).toBe(part(el, '.action'));
  await userEvent.keyboard('{Tab}');
  expect(el.shadowRoot!.activeElement).toBe(part(el, '.close'));
  await userEvent.keyboard('{Escape}');
  expect(el.open).toBe(false);
  expect(document.activeElement).toBe(root);
  await closed;
});

test('gives the focus back into a shadow root', async () => {
  const root = await fixture(html`<div></div>`);
  const shadow = root.attachShadow({ mode: 'open' });
  render(html`<button>Delete</button>`, shadow);
  const button = shadow.querySelector('button')!;
  const { element: el } = snackbar('Deleted', { action: 'Undo' });
  await still(300);
  // It came in after the snackbar had opened.
  button.focus();
  part(el, '.close').focus();
  expect(document.activeElement).toBe(el);
  await userEvent.keyboard('{Escape}');
  expect(shadow.activeElement).toBe(button);
});

test('can be used on top of a modal, and survives it', async () => {
  const root = await fixture(html`
    <m3e-dialog dialog-role="dialog"
      ><h2 slot="headline">Share</h2>
      Text</m3e-dialog
    >
  `);
  const dialog = root as HTMLElementTagNameMap['m3e-dialog'];
  let opened = 0;
  const { element: el } = snackbar('Link copied', { action: 'Open', onAction: () => opened++ });
  el.addEventListener('action', (event) => event.preventDefault());
  await still(300);
  dialog.show();
  await still(500);
  expect(dialog.shadowRoot!.contains(el)).toBe(true);
  expect(el.open).toBe(true);
  await userEvent.click(part(el, '.action'));
  expect(opened).toBe(1);
  expect(dialog.open).toBe(true);
  // Its Escape is not for the dialog.
  dialog.hide();
  await still(400);
  expect(el.parentNode).toBe(document.body);
  expect(el.open).toBe(true);
  expect(box(el).height).toBe(48);
  await userEvent.click(part(el, '.action'));
  expect(opened).toBe(2);

  dialog.show();
  await still(300);
  // Not only closed, but gone together with the place where the snackbar was.
  const parent = dialog.parentNode!;
  dialog.remove();
  expect(el.parentNode).toBe(document.body);
  expect(el.open).toBe(true);
  expect(part(el, '.popup').matches(':popover-open')).toBe(true);
  dialog.open = false;
  parent.append(dialog);

  dialog.show();
  await still(300);
  part(el, '.action').focus();
  await userEvent.keyboard('{Escape}');
  expect(el.open).toBe(false);
  expect(dialog.open).toBe(true);
});

test('can be used on top of a native modal in a shadow root', async () => {
  const root = await fixture(html`<div></div>`);
  const shadow = root.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<dialog><button>Native</button></dialog>';
  const native = shadow.querySelector('dialog')!;
  const { element: el } = snackbar('Link copied', { action: 'Open' });
  await still();
  // Nobody says when it opens or closes.
  native.showModal();
  await expect.poll(() => el.parentNode).toBe(native);
  await userEvent.click(part(el, '.close'));
  expect(el.open).toBe(false);
  await still();

  const { element: next } = snackbar('Deleted', { action: 'Undo' });
  await expect.poll(() => next.parentNode).toBe(native);
  native.close();
  await expect.poll(() => next.parentNode).toBe(document.body);
  expect(part(next, '.popup').checkVisibility()).toBe(true);
});

test('its size is right from the start, also with an action on a line of its own', async () => {
  await page.viewport(376, 700);
  const errors: string[] = [];
  const listener = (event: ErrorEvent) => errors.push(event.message);
  window.addEventListener('error', listener);
  const { element: el } = snackbar(
    'The photo is in the archive now. You can find it there for a year.',
    { action: 'Show the archive' },
  );
  await el.updateComplete;
  expect(box(el).height).toBe(112);
  await still();
  // Then it needs one line only, and its own size changes with that.
  await page.viewport(1000, 700);
  await expect.poll(() => box(el).height).toBe(48);
  window.removeEventListener('error', listener);
  expect(errors).toEqual([]);
});

test('a swipe throws it away', async () => {
  const { element: el, closed } = snackbar('Archived', { action: 'Undo' });
  const events = log(el);
  await still(500);
  const container = part(el, '.container');
  container.setPointerCapture = () => {};
  const { left, width } = box(el);
  const pointer = (type: string, clientX: number) =>
    container.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        isPrimary: true,
        pointerType: 'touch',
        clientX,
        clientY: 760,
      }),
    );
  pointer('pointerdown', 500);
  pointer('pointermove', 460);
  expect(box(el).left).toBeCloseTo(left - 40, 0);
  await wait(120);
  pointer('pointerup', 460);
  await still(500);
  expect(el.open).toBe(true);
  expect(box(el).left).toBeCloseTo(left, 0);
  expect(getComputedStyle(container).opacity).toBe('1');
  pointer('pointerdown', 500);
  pointer('pointermove', 500 - width * 0.6);
  await wait(120);
  pointer('pointerup', 500 - width * 0.6);
  expect(await closed).toBe('dismissed');
  expect(events.slice(-2)).toEqual(['close:swipe', 'closed:swipe']);
});

test('opens upwards, and turns around without a jump', async () => {
  const el = await fixture<M3eSnackbar>(html`<m3e-snackbar action="Undo">Archived</m3e-snackbar>`);
  const surface = part(el, '.surface');
  el.show();
  await el.updateComplete;
  const { bottom } = box(el);
  expect(surface.getBoundingClientRect().height).toBeLessThan(24);
  const heights = await recordSmooth(() => surface.getBoundingClientRect().height, 500, 24);
  expect(heights.at(-1)).toBeCloseTo(48, 0);
  expect(surface.getBoundingClientRect().bottom).toBeCloseTo(bottom, 1);
  el.hide();
  await wait(40);
  el.show();
  const shade = () => +getComputedStyle(part(el, '.container')).opacity;
  const shades = await recordSmooth(shade, 500, 0.4);
  expect(shades.at(-1)).toBe(1);
  expect(surface.getBoundingClientRect().height).toBeCloseTo(48, 1);
  for (let i = 0; i < 8; i++) {
    el.open = !el.open;
    await wait(20);
  }
  await still(700);
  expect(el.open).toBe(true);
  expect(part(el, '.popup').getAnimations({ subtree: true }).length).toBe(0);
  el.remove();
});
