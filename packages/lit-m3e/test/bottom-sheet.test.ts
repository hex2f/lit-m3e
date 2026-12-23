import { html, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '../src/button/button.js';
import { M3eBottomSheet } from '../src/bottom-sheet/bottom-sheet.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { expectAccessible, fixture, frame, record, wait } from './helpers.js';
import { recordSmooth, still } from './overlay-helpers.js';

const part = (el: M3eBottomSheet, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const box = (el: M3eBottomSheet, selector = '.sheet') => part(el, selector).getBoundingClientRect();
const top = (el: M3eBottomSheet) => box(el).top;

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed', 'detentchange'])
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  return events;
};

beforeEach(() => page.viewport(400, 800));
afterEach(() => page.viewport(1000, 800));

const tall = html`<div style="height:1500px">Comments</div>`;
const sheet = (content: TemplateResult = tall, detents = 'half full') => html`
  <m3e-bottom-sheet label="Comments" detents=${detents}>${content}</m3e-bottom-sheet>
`;

/** Not real touches, but events with the same content. Those work in every browser. */
function finger(target: Element) {
  let last = 0;
  // The moves have the speed of a finger, however slow the machine is.
  let time = 0;
  let real = 0;
  const send = (type: string, y?: number, x = 200) => {
    const event = new Event(type, { bubbles: true, cancelable: true, composed: true });
    const touches = y === undefined ? [] : [{ identifier: 1, clientX: x, clientY: y }];
    Object.assign(event, { touches });
    time += type === 'touchmove' ? 16 : performance.now() - real;
    Object.defineProperty(event, 'timeStamp', { value: time });
    real = performance.now();
    target.dispatchEvent(event);
    return event;
  };
  return {
    down: (y: number) => send('touchstart', (last = y)),
    async move(y: number, frames = 8, x?: number) {
      const from = last;
      const events: Event[] = [];
      for (let i = 1; i <= frames; i++) {
        last = from + ((y - from) * i) / frames;
        events.push(send('touchmove', last, x));
        await frame();
      }
      real = performance.now();
      return events;
    },
    up: () => send('touchend'),
    cancel: () => send('touchcancel'),
  };
}

test('opens at half height, takes the focus, and Escape closes it', async () => {
  const root = await fixture(html`<div><button>Open</button>${sheet()}</div>`);
  const el = root.querySelector('m3e-bottom-sheet')!;
  root.querySelector('button')!.focus();
  const events = log(el);
  el.show();
  await still(700);
  await expect.element(page.getByRole('dialog', { name: 'Comments' })).toBeVisible();
  expect(box(el)).toMatchObject({ left: 0, width: 400, top: 400, bottom: 800 });
  expect(el.shadowRoot!.activeElement).toBe(part(el, '.handle'));
  expect(part(el, '.body').tabIndex).toBe(0);
  await expectAccessible(el);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
  expect(document.activeElement).toBe(root.querySelector('button'));
});

test('keeps its margins and its largest width', async () => {
  const el = await fixture<M3eBottomSheet>(sheet(tall, 'full'));
  el.show();
  await still(700);
  expect(top(el)).toBe(72);
  await page.viewport(700, 800);
  await wait(100);
  expect(box(el)).toMatchObject({ top: 56, left: 56, width: 588 });
  await page.viewport(1000, 800);
  await wait(100);
  expect(box(el)).toMatchObject({ top: 56, left: 180, width: 640 });
});

test('is as high as its content, and follows it', async () => {
  const el = await fixture<M3eBottomSheet>(
    sheet(html`<div style="height:200px"></div>`, 'half fit'),
  );
  el.show();
  await still(700);
  expect(top(el)).toBe(800 - 36 - 200);
  // Half and fit are the same here, so that there is nothing to expand.
  expect(part(el, '.handle').hasAttribute('aria-expanded')).toBe(false);
  (el.firstElementChild as HTMLElement).style.height = '300px';
  const tops = await recordSmooth(() => top(el), 600, 45);
  expect(tops.at(-1)).toBeCloseTo(800 - 36 - 300, 0);
});

test('has a scroll bar only if its content is too long for its largest size', async () => {
  const el = await fixture<M3eBottomSheet>(
    sheet(html`<div style="height:600px"></div>`, 'half full'),
  );
  const errors = vi.fn();
  addEventListener('error', errors);
  el.show();
  await still(700);
  // At half height some of it is hidden, but it is the handle that shows more.
  expect(top(el)).toBe(400);
  expect(el.matches(':state(fits)')).toBe(true);
  (el.firstElementChild as HTMLElement).style.height = '1500px';
  await still(700);
  expect(el.matches(':state(fits)')).toBe(false);
  // The room for the bar changes sizes that are observed. Browsers report such loops.
  removeEventListener('error', errors);
  expect(errors).not.toHaveBeenCalled();
});

test('the handle is a button that steps through the heights', async () => {
  const el = await fixture<M3eBottomSheet>(sheet(tall, '200px half full'));
  const events = log(el);
  el.show();
  await still(700);
  const handle = page.getByRole('button', { name: 'Drag handle' });
  await expect.element(handle).toHaveAttribute('aria-expanded', 'false');
  expect(top(el)).toBe(600);
  await userEvent.keyboard('{Enter}');
  expect(el.detent).toBe('half');
  await still(700);
  expect(top(el)).toBe(400);
  await userEvent.keyboard(' ');
  await still(700);
  expect(el.detent).toBe('full');
  expect(top(el)).toBe(72);
  await expect.element(handle).toHaveAttribute('aria-expanded', 'true');
  await userEvent.keyboard('{Enter}');
  expect(el.detent).toBe('200px');
  await userEvent.keyboard('{ArrowUp}');
  expect(el.detent).toBe('half');
  await userEvent.keyboard('{ArrowDown}{ArrowDown}');
  expect(el.detent).toBe('200px');
  expect(events.filter((e) => e === 'detentchange:').length).toBe(5);
  el.hide();
  await still(400);
  // It opens again at the height it had at first.
  expect(el.detent).toBe('');
});

test('a handle with a single height closes the sheet', async () => {
  const el = await fixture<M3eBottomSheet>(sheet(html`Text`, 'fit'));
  el.show();
  await still(500);
  await userEvent.click(part(el, '.handle'));
  expect(el.open).toBe(false);
});

test('follows the mouse, and settles at the nearest height', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.show();
  await still(700);
  const target = part(el, '.top');
  const mouse = (type: string, clientY: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        isPrimary: true,
        pointerType: 'mouse',
        clientX: 100,
        clientY,
      }),
    );
  // Synthetic pointers cannot be captured.
  part(el, '.sheet').setPointerCapture = () => {};
  mouse('pointerdown', 410);
  mouse('pointermove', 400);
  const start = top(el);
  mouse('pointermove', 300);
  expect(top(el)).toBeCloseTo(start - 100, 0);
  await wait(120);
  mouse('pointerup', 300);
  await still(700);
  expect(el.detent).toBe('half');
  expect(top(el)).toBe(400);
  mouse('pointerdown', 410);
  mouse('pointermove', 200);
  await wait(120);
  mouse('pointerup', 200);
  await still(700);
  expect(el.detent).toBe('full');
});

test('one gesture raises the sheet, scrolls the content and comes back', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.show();
  await still(700);
  const body = part(el, '.body');
  const touch = finger(el.firstElementChild!);
  touch.down(700);
  const events = await touch.move(272);
  expect(events.every((event) => event.defaultPrevented)).toBe(true);
  expect(top(el)).toBeCloseTo(72, 0);
  expect(body.scrollTop).toBeCloseTo(100, 0);
  await touch.move(672);
  expect(body.scrollTop).toBe(0);
  expect(top(el)).toBeCloseTo(372, 0);
  await touch.move(372);
  await wait(120);
  touch.up();
  await still(700);
  expect(el.detent).toBe('full');
  expect(top(el)).toBe(72);

  // Up is a scroll now. That is for the browser.
  touch.down(700);
  const scrolled = await touch.move(500);
  expect(scrolled.some((event) => event.defaultPrevented)).toBe(false);
  touch.up();
  // So is a move to the side.
  touch.down(300);
  const sideways = await touch.move(310, 4, 300);
  expect(sideways.some((event) => event.defaultPrevented)).toBe(false);
  touch.up();
  expect(top(el)).toBe(72);
});

test('a flick carries on, up to the next height or away', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  const events = log(el);
  el.show();
  await still(700);
  const touch = finger(el.firstElementChild!);
  touch.down(700);
  await touch.move(600, 4);
  touch.up();
  expect(el.detent).toBe('full');
  await still(700);
  expect(top(el)).toBe(72);
  el.detent = 'half';
  await still(700);
  touch.down(500);
  await touch.move(620, 4);
  touch.up();
  expect(el.open).toBe(false);
  await still(400);
  expect(events.slice(-2)).toEqual(['close:swipe', 'closed:swipe']);
});

test('a touch that the system takes over is not a flick', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.show();
  await still(700);
  const touch = finger(el.firstElementChild!);
  touch.down(500);
  await touch.move(620, 4);
  touch.cancel();
  expect(el.open).toBe(true);
  await still(700);
  expect(top(el)).toBe(400);
});

test('a persistent one resists and comes back', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.persistent = true;
  el.show();
  await still(700);
  const touch = finger(part(el, '.handle'));
  touch.down(410);
  await touch.move(710);
  expect(top(el)).toBeGreaterThan(420);
  expect(top(el)).toBeLessThan(500);
  touch.up();
  await still(700);
  expect(el.open).toBe(true);
  expect(top(el)).toBe(400);
  await userEvent.keyboard('{Escape}');
  await userEvent.click(part(el, '.scrim'), { position: { x: 20, y: 20 } });
  expect(el.open).toBe(true);
  expect(getComputedStyle(part(el, '.scrim')).opacity).toBe('0.32');
});

test('a listener can refuse the swipe', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.addEventListener('close', (event) => event.preventDefault(), { once: true });
  el.show();
  await still(700);
  const touch = finger(part(el, '.handle'));
  touch.down(410);
  await touch.move(700);
  touch.up();
  expect(el.open).toBe(true);
  await still(700);
  expect(top(el)).toBe(400);
  expect(getComputedStyle(part(el, '.scrim')).opacity).toBe('0.32');
});

test('shows the bottom of its content at the same place while it grows', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.show();
  await still(700);
  part(el, '.body').scrollTop = 2000;
  const content = el.firstElementChild!;
  expect(content.getBoundingClientRect().bottom).toBeCloseTo(800, 0);
  el.detent = 'full';
  await el.updateComplete;
  const bottoms = await record(() => content.getBoundingClientRect().bottom, 700);
  for (const bottom of bottoms) expect(Math.abs(bottom - 800)).toBeLessThan(24);
  expect(content.getBoundingClientRect().bottom).toBeCloseTo(800, 0);
  expect(top(el)).toBe(72);
});

test('fills the screen as a page with a close button', async () => {
  const el = await fixture<M3eBottomSheet>(html`
    <m3e-bottom-sheet detents="half screen">
      <h2 slot="header">Guide</h2>
      ${tall}
    </m3e-bottom-sheet>
  `);
  el.show();
  await still(700);
  const radius = () => getComputedStyle(part(el, '.surface')).borderTopLeftRadius;
  await expect.element(page.getByRole('dialog', { name: 'Guide' })).toBeVisible();
  expect(page.getByRole('button', { name: 'Close' }).query()).toBe(null);
  expect(radius()).toBe('28px');
  await userEvent.click(part(el, '.handle'));
  await still(700);
  expect(top(el)).toBe(0);
  expect(radius()).toBe('0px');
  expect(box(el, '.top').height).toBe(56);
  await expectAccessible(el);
  await userEvent.click(page.getByRole('button', { name: 'Close' }));
  expect(el.open).toBe(false);
});

test('a standard one leaves the page usable and stays in its container', async () => {
  let clicks = 0;
  const root = await fixture(html`
    <div style="position:relative;height:600px;width:360px;transform:translateZ(0)">
      <button @click=${() => clicks++}>Page</button>
      <m3e-bottom-sheet
        open
        persistent
        variant="standard"
        label="Places"
        detents="peek half screen"
        detent="half"
        >${tall}</m3e-bottom-sheet
      >
    </div>
  `);
  const el = root.querySelector('m3e-bottom-sheet')!;
  await wait(50);
  const { left, bottom } = root.getBoundingClientRect();
  expect(box(el)).toMatchObject({ left, bottom, width: 360, height: 300 });
  expect(part(el, '.sheet').getAnimations({ subtree: true }).length).toBe(0);
  await userEvent.click(page.getByRole('button', { name: 'Page' }));
  expect(clicks).toBe(1);
  await userEvent.keyboard('{Escape}');
  expect(el.open).toBe(true);
  await expect.element(page.getByRole('dialog', { name: 'Places' })).toBeVisible();
  await expectAccessible(el);

  el.detent = 'screen';
  await still(700);
  await userEvent.click(page.getByRole('button', { name: 'Collapse' }));
  await still(700);
  expect(el.detent).toBe('half');
  el.detent = 'peek';
  await still(700);
  expect(box(el).height).toBe(56);
  expect(getComputedStyle(part(el, '.surface')).borderTopLeftRadius).toBe('0px');
});

test('turns around without a jump and leaves nothing behind', async () => {
  const el = await fixture<M3eBottomSheet>(sheet());
  el.show();
  await still(700);
  el.hide();
  await wait(70);
  el.show();
  const tops = await recordSmooth(() => top(el), 700, 160);
  expect(tops.at(-1)).toBeCloseTo(400, 0);
  expect(part(el, 'dialog').getAnimations({ subtree: true }).length).toBe(0);
  for (let i = 0; i < 9; i++) {
    el.open = !el.open;
    await wait(25);
  }
  await still(600);
  expect(part(el, 'dialog').checkVisibility()).toBe(false);
  expect(document.documentElement.style.overflow).toBe('');
  el.show();
  const touch = finger(part(el, '.handle'));
  await wait(100);
  touch.down(500);
  await touch.move(400, 3);
  el.remove();
  expect(document.documentElement.style.overflow).toBe('');
  document.body.append(el);
  await still(700);
  expect(top(el)).toBe(400);
  el.remove();
});

test('has its full height from the start if it is created open, and does not scroll', async () => {
  const container = await fixture(html`<div></div>`);
  container.innerHTML = `<m3e-bottom-sheet label="Share" detents="fit" open>
    <p style="margin:0">Text</p><m3e-button>Share</m3e-button>
  </m3e-bottom-sheet>`;
  const el = container.firstElementChild as M3eBottomSheet;
  await el.updateComplete;
  const heights = await record(() => box(el).height, 200);
  await still();
  expect(new Set([...heights, box(el).height]).size).toBe(1);
  // The target of the button sticks out at the end.
  const body = part(el, '.body');
  expect(body.scrollHeight).toBe(body.clientHeight);
  expect(body.hasAttribute('tabindex')).toBe(false);
});
