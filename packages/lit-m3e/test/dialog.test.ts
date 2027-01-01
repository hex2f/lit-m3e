import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, expect, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/button-group/button-group.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { M3eDialog } from '../src/dialog/dialog.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { recordSmooth, still } from './overlay-helpers.js';

const part = (el: M3eDialog, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const box = (el: M3eDialog, selector = '.container') => part(el, selector).getBoundingClientRect();

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed'])
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  return events;
};

afterEach(() => page.viewport(1000, 800));

const basic = (content = html`The message has not been sent.`) => html`
  <m3e-dialog>
    <h2 slot="headline">Discard draft?</h2>
    ${content}
    <m3e-button slot="actions" variant="text" data-close>Keep</m3e-button>
    <m3e-button slot="actions" variant="text" data-close="discard">Discard</m3e-button>
  </m3e-dialog>
`;

test('is a named alert dialog, takes the focus and gives it back', async () => {
  const root = await fixture(html`<div><button>Open</button>${basic()}</div>`);
  const el = root.querySelector('m3e-dialog')!;
  const opener = root.querySelector('button')!;
  opener.focus();
  const events = log(el);
  el.show();
  await still(700);
  await expect.element(page.getByRole('alertdialog', { name: 'Discard draft?' })).toBeVisible();
  await expect
    .element(page.getByRole('alertdialog'))
    .toHaveAccessibleDescription('The message has not been sent.');
  expect(document.activeElement?.textContent).toBe('Keep');
  await expectAccessible(el);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
  expect(document.activeElement).toBe(opener);
  expect(part(el, 'dialog').checkVisibility()).toBe(false);
});

test('has the size and place from the specs', async () => {
  const el = await fixture<M3eDialog>(basic());
  el.show();
  await still(700);
  const { left, right, top, bottom, width } = box(el);
  expect(width).toBeGreaterThanOrEqual(280);
  expect((left + right) / 2).toBeCloseTo(500, 0);
  expect((top + bottom) / 2).toBeCloseTo(400, 0);
  // Padding, headline, gap, text, gap, buttons, padding.
  expect(bottom - top).toBeCloseTo(24 + 32 + 16 + 20 + 24 + 40 + 24, 0);
  el.append('A long text. '.repeat(30));
  await wait(50);
  expect(box(el).width).toBe(560);
  await page.viewport(412, 800);
  await wait(50);
  expect(box(el).width).toBe(312);
});

test('returns the value of the button', async () => {
  const el = await fixture<M3eDialog>(basic());
  const events = log(el);
  el.show();
  await wait(100);
  el.querySelector<HTMLElement>('[data-close="discard"]')!.click();
  await still(400);
  expect(el.returnValue).toBe('discard');
  expect(events.slice(-2)).toEqual(['close:action', 'closed:action']);
  el.show();
  await wait(100);
  expect(el.returnValue).toBe('');
  el.addEventListener('close', (e) => e.preventDefault(), { once: true });
  el.querySelector<HTMLElement>('[data-close="discard"]')!.click();
  expect(el.open).toBe(true);
  expect(el.returnValue).toBe('');
});

test('a persistent one stays with Escape and with a press on the scrim', async () => {
  const el = await fixture<M3eDialog>(basic());
  el.persistent = true;
  el.show();
  await still(300);
  await userEvent.keyboard('{Escape}');
  await userEvent.keyboard('{Escape}');
  await userEvent.click(part(el, '.scrim'), { position: { x: 5, y: 5 } });
  expect(el.open).toBe(true);
  el.persistent = false;
  await el.updateComplete;
  await userEvent.click(part(el, '.scrim'), { position: { x: 5, y: 5 } });
  expect(el.open).toBe(false);
});

test('a form with method="dialog" closes it when it is valid', async () => {
  const el = await fixture<M3eDialog>(html`
    <m3e-dialog dialog-role="dialog">
      <h2 slot="headline">Rename album</h2>
      <form id="f" method="dialog"><input name="name" aria-label="Name" required /></form>
      <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
      <m3e-button slot="actions" variant="text" type="submit" form="f" value="rename">
        Rename
      </m3e-button>
    </m3e-dialog>
  `);
  let submits = 0;
  el.addEventListener('submit', () => submits++);
  el.show();
  await still(300);
  await expect.element(page.getByRole('dialog', { name: 'Rename album' })).toBeVisible();
  expect(document.activeElement?.localName).toBe('input');
  const submit = el.querySelector<HTMLElement>('[type="submit"]')!;
  submit.click();
  await wait(50);
  expect(el.open).toBe(true);
  await userEvent.type(el.querySelector('input')!, 'Summer');
  submit.click();
  await wait(50);
  expect(el.open).toBe(false);
  expect(el.returnValue).toBe('rename');
  expect(submits).toBe(1);

  await still(300);
  el.show();
  await still(300);
  await userEvent.type(el.querySelector('input')!, 's{Enter}');
  await wait(50);
  expect(el.open).toBe(false);
});

test('only the content scrolls, between two lines, and the keyboard reaches it', async () => {
  const el = await fixture<M3eDialog>(
    basic(html`${Array.from({ length: 40 }, (_, i) => html`<p>Paragraph ${i}</p>`)}`),
  );
  el.show();
  await still(700);
  const body = part(el, '.body');
  expect(box(el).top).toBe(56);
  expect(box(el).height).toBe(800 - 2 * 56);
  expect(getComputedStyle(part(el, '.head'), '::after').opacity).toBe('1');
  expect(document.activeElement?.textContent).toBe('Keep');
  expect(body.tabIndex).toBe(0);
  await expectAccessible(el);
  el.replaceChildren('Short');
  await wait(100);
  expect(getComputedStyle(part(el, '.head'), '::after').opacity).toBe('0');
  expect(body.hasAttribute('tabindex')).toBe(false);
});

test('is full-screen with a close button in a header', async () => {
  await page.viewport(412, 800);
  const el = await fixture<M3eDialog>(html`
    <m3e-dialog fullscreen>
      <h2 slot="headline">New event</h2>
      <div style="height:1200px">Fields</div>
      <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
      <m3e-button slot="actions" variant="text" data-close="save">Save</m3e-button>
    </m3e-dialog>
  `);
  el.show();
  await still(700);
  await expect.element(page.getByRole('dialog', { name: 'New event' })).toBeVisible();
  expect(box(el)).toMatchObject({ left: 0, top: 0, width: 412, height: 800 });
  expect(box(el, '.head').height).toBe(56);
  // The close button does what Cancel does.
  expect(el.querySelector('[data-close=""]')!.checkVisibility()).toBe(false);
  const head = part(el, '.head');
  const flat = getComputedStyle(head).backgroundColor;
  part(el, '.body').scrollTop = 100;
  await still(400);
  expect(getComputedStyle(head).backgroundColor).not.toBe(flat);
  await expectAccessible(el);
  await userEvent.click(page.getByRole('button', { name: 'Close' }));
  await still(400);
  expect(el.open).toBe(false);
  expect(el.returnValue).toBe('');
});

test('fills only a compact window with fullscreen="compact", also while it is open', async () => {
  const el = await fixture<M3eDialog>(html`
    <m3e-dialog fullscreen="compact"
      ><h2 slot="headline">Address</h2>
      Text</m3e-dialog
    >
  `);
  expect(el.fullscreen).toBe('compact');
  el.show();
  await still(500);
  expect(box(el).width).toBeLessThan(600);
  await page.viewport(412, 800);
  await wait(100);
  await settled();
  expect(box(el)).toMatchObject({ left: 0, top: 0, width: 412, height: 800 });
  await page.viewport(1000, 800);
  await wait(100);
  await settled();
  expect(box(el).height).toBeLessThan(300);
  expect(el.open).toBe(true);
});

test('turns around without a jump and leaves nothing behind', async () => {
  const el = await fixture<M3eDialog>(basic());
  const surface = part(el, '.surface');
  el.show();
  await still(700);
  const height = surface.getBoundingClientRect().height;
  el.hide();
  await wait(60);
  el.show();
  const heights = await recordSmooth(
    () => surface.getBoundingClientRect().height,
    600,
    height * 0.45,
  );
  expect(heights.at(-1)).toBeCloseTo(height, 1);
  expect(getComputedStyle(part(el, '.scrim')).opacity).toBe('0.32');
  expect(part(el, 'dialog').getAnimations({ subtree: true }).length).toBe(0);
  for (let i = 0; i < 9; i++) {
    el.open = !el.open;
    await wait(25);
  }
  await still(600);
  expect(el.open).toBe(false);
  expect(part(el, 'dialog').checkVisibility()).toBe(false);
  expect(document.documentElement.style.overflow).toBe('');
  el.show();
  await wait(40);
  el.remove();
  expect(document.documentElement.style.overflow).toBe('');
});

test('grows out of an element and goes back into it', async () => {
  const root = await fixture(html`
    <div>
      <m3e-button id="card" style="position:fixed;left:40px;top:40px">Details</m3e-button>
      <m3e-dialog from="card"
        ><h2 slot="headline">Storage</h2>
        14 of 15 GB used.</m3e-dialog
      >
    </div>
  `);
  const el = root.querySelector('m3e-dialog')!;
  const card = root.querySelector('#card')!.getBoundingClientRect();
  const surface = part(el, '.surface');
  el.show();
  await el.updateComplete;
  const start = surface.getBoundingClientRect();
  expect(start.left).toBeCloseTo(card.left, 0);
  expect(start.width).toBeCloseTo(card.width, 0);
  await still(700);
  expect(surface.getBoundingClientRect().width).toBeCloseTo(box(el).width, 1);
  el.hide();
  await el.updateComplete;
  // It covers the element until it has its shape.
  expect(Number(getComputedStyle(surface).opacity)).toBeGreaterThan(0.9);
  for (const motion of surface.getAnimations()) {
    motion.pause();
    motion.currentTime = Number(motion.effect!.getComputedTiming().endTime) - 1;
  }
  const end = surface.getBoundingClientRect();
  expect(end.left).toBeCloseTo(card.left, 0);
  expect(end.width).toBeCloseTo(card.width, 0);
});

test('the shadow keeps its size while the surface grows', async () => {
  const el = await fixture<M3eDialog>(basic());
  el.show();
  await el.updateComplete;
  const [shade, surface] = [part(el, '.shade'), part(el, '.surface')];
  const whole = box(el).height;
  expect(surface.offsetHeight).toBeLessThan(whole * 0.6);
  expect(shade.offsetHeight).toBe(part(el, '.container').offsetHeight);
  expect(getComputedStyle(surface).boxShadow).toBe('none');
  await still(700);
  expect(getComputedStyle(shade).boxShadow).not.toBe('none');
  expect(getComputedStyle(shade).opacity).toBe('1');
});

test('a dialog in a full-screen dialog can ask before it closes', async () => {
  const root = await fixture<M3eDialog>(html`
    <m3e-dialog fullscreen>
      <h2 slot="headline">New event</h2>
      <m3e-dialog id="ask">
        <h2 slot="headline">Discard event?</h2>
        <m3e-button slot="actions" variant="text" data-close="discard">Discard</m3e-button>
      </m3e-dialog>
    </m3e-dialog>
  `);
  const ask = root.querySelector<M3eDialog>('#ask')!;
  root.addEventListener('close', (event) => {
    if (!event.cancelable) return;
    event.preventDefault();
    ask.show();
  });
  ask.addEventListener('closed', () => ask.returnValue && root.hide());
  root.show();
  await still(300);
  await userEvent.keyboard('{Escape}');
  expect(root.open).toBe(true);
  expect(ask.open).toBe(true);
  await still(300);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(ask.open).toBe(false);
  expect(root.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await still(300);
  ask.querySelector('m3e-button')!.click();
  await still(600);
  expect(root.open).toBe(false);
});

test('buttons at the end of the text do not make it scroll', async () => {
  const el = await fixture<M3eDialog>(
    html`<m3e-dialog open>
      <h2 slot="headline">Repeat</h2>
      <div style="height:160px">How often?</div>
      <m3e-button-group connected aria-label="Repeat">
        <m3e-button toggle selected>Daily</m3e-button>
        <m3e-button toggle>Weekly</m3e-button>
      </m3e-button-group>
      <m3e-button slot="actions" variant="text" data-close>Save</m3e-button>
    </m3e-dialog>`,
  );
  const body = part(el, '.body');
  await still();
  // Their targets of 48px stick out of it, and must not be cut off.
  const last = el.querySelector('m3e-button-group m3e-button')!;
  const { left, bottom } = last.getBoundingClientRect();
  expect(bottom).toBeCloseTo(body.getBoundingClientRect().bottom, 0);
  expect(document.elementFromPoint(left + 40, bottom + 3)).toBe(last);
  expect(getComputedStyle(body).overflow).toBe('visible');
  const tops = await record(() => box(el, '.foot').top, 200);
  expect(new Set(tops).size).toBe(1);
});

test('decides once whether it scrolls, also right at the limit', async () => {
  const el = await fixture<M3eDialog>(
    html`<m3e-dialog open>
      <h2 slot="headline">Rules</h2>
      <div id="text">Text</div>
      <m3e-button slot="actions" variant="text" data-close>OK</m3e-button>
    </m3e-dialog>`,
  );
  await still();
  const text = el.querySelector<HTMLElement>('#text')!;
  const body = part(el, '.body');
  // What is left of the window: 56px above and below, the head and the actions.
  const room = 800 - 2 * 56 - part(el, '.head').offsetHeight - part(el, '.foot').offsetHeight;
  const scrolls = async (height: number) => {
    text.style.height = `${height}px`;
    await frame();
    const states = await record(() => Number(el.matches(':state(scrolls)')), 100);
    expect(new Set(states).size, `${height} of ${room}`).toBe(1);
    expect(body.scrollHeight - body.clientHeight > 1).toBe(states[0] === 1);
    return states[0] === 1;
  };
  for (const missing of [40, 32, 20, 4, 0]) expect(await scrolls(room - missing)).toBe(false);
  for (const more of [2, 20, 40]) expect(await scrolls(room + more)).toBe(true);
  // On the way back it keeps the padding as long as that is needed.
  expect(await scrolls(room - 20)).toBe(true);
  expect(await scrolls(room - 40)).toBe(false);
});

test('the focus has a ring after a key, but not after a click', async () => {
  const el = await fixture(
    html`<div>
      <m3e-button @click=${() => setTimeout(() => (dialog!.open = true), 50)}>Open</m3e-button>
      <m3e-dialog headline="Leave?"><m3e-button slot="actions">Stay</m3e-button></m3e-dialog>
    </div>`,
  );
  const [opener, dialog, stay] = ['m3e-button', 'm3e-dialog', '[slot]'].map(
    (tag) => el.querySelector(tag) as HTMLElement & { open: boolean },
  );
  await userEvent.click(opener!);
  await expect.poll(() => document.activeElement).toBe(stay);
  expect(stay!.matches(':focus-visible')).toBe(false);
  dialog!.open = false;
  await expect.poll(() => document.activeElement).toBe(opener);
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => document.activeElement).toBe(stay);
  expect(stay!.matches(':focus-visible')).toBe(true);
});

test('has no scroll bar while it opens and closes, only without room for its actions', async () => {
  const root = await fixture(html`<div>${basic()}</div>`);
  const el = root.querySelector('m3e-dialog')!;
  const content = part(el, '.content');
  // How it swings makes it larger than itself for a moment.
  const scrolls = () => Number(/auto|scroll/.test(getComputedStyle(content).overflowY));
  const bar = () => scrolls() + content.offsetWidth - content.clientWidth;
  el.show();
  expect(new Set(await record(bar, 700))).toEqual(new Set([0]));
  el.hide();
  expect(new Set(await record(bar, 400))).toEqual(new Set([0]));

  await page.viewport(400, 330);
  const actions = Array.from({ length: 6 }, (_, i) => {
    const button = document.createElement('m3e-button');
    button.slot = 'actions';
    button.textContent = `A long label for number ${i}`;
    return button;
  });
  const errors = vi.fn();
  addEventListener('error', errors);
  el.append(...actions);
  el.show();
  await still(600);
  expect(scrolls()).toBe(1);
  content.scrollTop = 1e4;
  const { bottom } = actions.at(-1)!.getBoundingClientRect();
  expect(bottom).toBeLessThanOrEqual(330);

  // Whether it scrolls changes sizes that are observed. Browsers report such loops as an error.
  for (const height of [700, 330]) {
    await page.viewport(400, height);
    await still(300);
    expect(scrolls()).toBe(Number(height === 330));
  }
  removeEventListener('error', errors);
  expect(errors).not.toHaveBeenCalled();
});
