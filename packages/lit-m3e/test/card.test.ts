import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/card/card.js';
import type { M3eCard } from '../src/card/card.js';
import { deepActiveElement } from '../src/core/focus.js';
import '../src/icon-button/icon-button.js';
import { autoLayout } from '../src/motion/motion.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { film } from './film.js';

beforeEach(() => {
  // Events made by a script have no pointer that could be captured.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

/** Move the mouse away. WebKit only notices it on another element. */
async function leave() {
  const corner = document.createElement('div');
  corner.style.cssText = 'position:fixed;right:0;bottom:0;width:8px;height:8px';
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
}

const surface = (card: Element) => card.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const action = (card: Element) => card.shadowRoot!.querySelector<HTMLElement>('.action')!;
const style = (card: Element, pseudo?: string) => getComputedStyle(surface(card), pseudo);
const icon = html`<svg viewBox="0 0 24 24" width="24" height="24"></svg>`;

const pointer = (target: Element, type: string, x: number, y: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      isPrimary: true,
      button: 0,
      pointerId: 77, // Not the one of the real mouse, which is somewhere, too.
      pointerType: 'mouse',
      clientX: x,
      clientY: y,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

async function dragBy(target: Element, dx: number, { steps = 6, stop = true } = {}) {
  const box = target.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  pointer(target, 'pointerdown', x, y);
  for (let i = 1; i <= steps; i++) {
    await frame();
    pointer(target, 'pointermove', x + (dx * i) / steps, y);
  }
  if (stop) await wait(100); // So that the speed does not decide.
  pointer(target, 'pointerup', x + dx, y);
}

test('is only a container by default', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card
      ><p>Soup</p>
      <m3e-button>Cook</m3e-button></m3e-card
    >`,
  );
  expect(el.hasAttribute('role')).toBe(false);
  expect(el.hasAttribute('tabindex')).toBe(false);
  const click = vi.fn();
  el.addEventListener('click', click);
  await page.getByRole('button', { name: 'Cook' }).click();
  expect(click).toHaveBeenCalledOnce();
  // It does not react to the pointer.
  await userEvent.hover(el);
  await wait(300);
  expect(style(el, '::before').opacity).toBe('0');
  expect(getComputedStyle(el).cursor).toBe('auto');
  await userEvent.keyboard('{Tab}');
  expect(deepActiveElement()?.localName).not.toBe('m3e-card');
  await expectAccessible(el);
});

test('has the containers and elevations of the tokens', async () => {
  const el = await fixture<M3eCard>(html`<m3e-card interactive>Soup</m3e-card>`);
  const rest = style(el).boxShadow;
  expect(rest).not.toBe('none');
  expect(style(el).borderRadius).toBe('12px');
  await userEvent.hover(el);
  await expect.poll(() => style(el, '::before').opacity).toBe('0.08');
  await expect.poll(() => style(el).boxShadow).not.toBe(rest);
  await leave();
  await expect.poll(() => style(el).boxShadow).toBe(rest);
  const colors = new Set<string>();
  for (const variant of ['elevated', 'filled', 'outlined'] as const) {
    el.variant = variant;
    await el.updateComplete;
    await wait(300);
    colors.add(style(el).backgroundColor);
  }
  expect(colors.size).toBe(3);
  const outline = el.shadowRoot!.querySelector('.outline')!;
  expect(getComputedStyle(outline).borderTopWidth).toBe('1px');
  el.dragged = true;
  await el.updateComplete;
  await expect.poll(() => style(el, '::before').opacity).toBe('0.16');
});

test('is a button as a whole', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card interactive
      ><h3>Soup</h3>
      <p>25 minutes</p></m3e-card
    >`,
  );
  const button = page.getByRole('button', { name: 'Soup 25 minutes' });
  await expect.element(button).toBeVisible();
  const click = vi.fn();
  el.addEventListener('click', click);
  await button.click();
  el.focus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  el.click();
  expect(click).toHaveBeenCalledTimes(4);
  el.disabled = true;
  await el.updateComplete;
  el.click();
  expect(click).toHaveBeenCalledTimes(4);
  await expect.element(button).toHaveAttribute('aria-disabled', 'true');
  expect(el.hasAttribute('tabindex')).toBe(false);
  await expectAccessible(el);
});

test('is a link as a whole', async () => {
  const el = await fixture<M3eCard>(html`<m3e-card href="#soup"><h3>Soup</h3></m3e-card>`);
  await expect.element(page.getByRole('link', { name: 'Soup' })).toBeVisible();
  el.focus();
  expect(deepActiveElement()?.localName).toBe('a');
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => location.hash).toBe('#soup');
  history.replaceState(null, '', location.pathname + location.search);
  await expectAccessible(el);
});

test('keeps its action apart from the controls in it', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card interactive>
      <h3>Soup</h3>
      <div>
        <p>25 minutes</p>
        <m3e-icon-button toggle aria-label="Favourite">${icon}</m3e-icon-button>
      </div>
    </m3e-card>`,
  );
  // No button in a button: the action is next to the content.
  expect(el.hasAttribute('role')).toBe(false);
  await expectAccessible(el);
  const own = page.getByRole('button', { name: 'Soup', exact: true });
  await expect.element(own).toBeInTheDocument();
  const clicks: string[] = [];
  el.addEventListener('click', ({ target }) =>
    clicks.push((target as Element).closest('m3e-icon-button, m3e-card')!.localName),
  );

  // A click on the text is one for the card, and counts once.
  await userEvent.click(el.querySelector('p')!);
  expect(clicks).toEqual(['m3e-card']);
  const favourite = el.querySelector('m3e-icon-button')!;
  await userEvent.click(favourite);
  expect(clicks).toEqual(['m3e-card', 'm3e-icon-button']);
  expect(favourite.selected).toBe(true);

  el.focus();
  expect(deepActiveElement()).toBe(action(el));
  await userEvent.keyboard('{Enter}');
  expect(clicks.at(-1)).toBe('m3e-card');
  await userEvent.keyboard('{Tab}');
  expect(deepActiveElement()).toBe(favourite);

  // Without the control it is a plain button again.
  favourite.remove();
  await settled();
  await wait(0);
  await settled();
  await expect.element(el).toHaveAttribute('role', 'button');
  el.querySelector('div')!.append(favourite);
  await wait(0);
  await settled();
  expect(el.hasAttribute('role')).toBe(false);
});

test('forwards a click on the text to its link', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card href="#bread"
      ><p>Bread</p>
      <m3e-button>Bake</m3e-button></m3e-card
    >`,
  );
  // Where a pointer has not moved over it before, such as for a touch.
  el.querySelector('p')!.click();
  await expect.poll(() => location.hash).toBe('#bread');
  history.replaceState(null, '', location.pathname + location.search);
  await userEvent.click(el, { position: { x: 20, y: 20 } });
  await expect.poll(() => location.hash).toBe('#bread');
  history.replaceState(null, '', location.pathname + location.search);
  await userEvent.click(el.querySelector('m3e-button')!);
  await wait(50);
  expect(location.hash).toBe('');
});

test('is a real link also around the controls in it', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card href="#bread"
      ><p>Bread</p>
      <m3e-button>Bake</m3e-button><button>Cut</button></m3e-card
    >`,
  );
  // What the browser finds at a point gets the middle click, the menu and the drag.
  const under = async (target: Element) => {
    const { left, top, width, height } = target.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    const card = el.getBoundingClientRect();
    await userEvent.hover(el, { position: { x: x - card.left, y: y - card.top } });
    const found = document.elementFromPoint(x, y)!;
    return found === el ? el.shadowRoot!.elementFromPoint(x, y) : found;
  };
  const text = el.querySelector('p')!;
  expect(await under(text)).toBe(action(el));
  for (const control of el.querySelectorAll('m3e-button, button')) {
    // It is only in front where the pointer is.
    const { left, top } = control.getBoundingClientRect();
    expect(document.elementFromPoint(left + 9, top + 9)).toBe(control);
    expect(await under(control)).toBe(control);
  }
  expect(await under(text)).toBe(action(el));
  await leave();
  await expect.poll(() => action(el).classList.contains('raised')).toBe(false);
});

test('can be named', async () => {
  const el = await fixture<M3eCard>(
    html`<m3e-card interactive aria-label="Open the recipe"
      ><p>Soup</p>
      <m3e-button>Cook</m3e-button></m3e-card
    >`,
  );
  await expect.element(page.getByRole('button', { name: 'Open the recipe' })).toBeInTheDocument();
  await expectAccessible(el);
});

const swipeable = () =>
  fixture<M3eCard>(
    html`<m3e-card style="width:240px">
      <p style="height:80px">Quiet Harbour</p>
      <m3e-icon-button slot="swipe-action" toggle aria-label="Favourite">${icon}</m3e-icon-button>
    </m3e-card>`,
  );
const offset = (card: Element) =>
  surface(card).getBoundingClientRect().left - card.getBoundingClientRect().left;

test('uncovers its action with a swipe', async () => {
  const el = await swipeable();
  const favourite = el.querySelector('m3e-icon-button')!;
  const strip = el.shadowRoot!.querySelector<HTMLElement>('.swipe')!;
  expect(strip.inert).toBe(true);
  const reveal = vi.fn();
  el.addEventListener('reveal', reveal);
  await dragBy(el, 60);
  await expect.poll(() => el.revealed).toBe(true);
  await expect.poll(() => offset(el)).toBe(80);
  expect(reveal).toHaveBeenCalledOnce();
  expect(strip.inert).toBe(false);
  await userEvent.click(favourite);
  expect(favourite.selected).toBe(true);
  expect(el.revealed).toBe(true);
  await expectAccessible(el);

  favourite.focus();
  await userEvent.keyboard('{Escape}');
  expect(el.revealed).toBe(false);
  await expect.poll(() => offset(el)).toBe(0);
  await expect.poll(() => el.matches(':state(swiped)')).toBe(false);
});

test('swipes the other way in a right-to-left layout', async () => {
  const el = await swipeable();
  el.dir = 'rtl';
  await dragBy(el, 60);
  expect(el.revealed).toBe(false);
  await dragBy(el, -60);
  expect(el.revealed).toBe(true);
  await expect.poll(() => offset(el)).toBe(-80);
});

test('runs its action with a long swipe, and comes back', async () => {
  const el = await swipeable();
  const favourite = el.querySelector('m3e-icon-button')!;
  const click = vi.fn();
  favourite.addEventListener('click', click);
  await dragBy(el, 180);
  await expect.poll(() => click).toHaveBeenCalledOnce();
  await expect.poll(() => offset(el), { timeout: 3000 }).toBe(0);
  expect(favourite.selected).toBe(true);
  expect(el.revealed).toBe(false);
});

test('leaves sideways moves of a finger to the swipe only when there is one', async () => {
  const el = await swipeable();
  expect(getComputedStyle(el).touchAction).toBe('pan-y pinch-zoom');
  el.querySelector('m3e-icon-button')!.remove();
  await expect.poll(() => getComputedStyle(el).touchAction).toBe('auto');
});

test('does not run an action that is disabled', async () => {
  const set = await fixture(
    html`<fieldset disabled>
      <m3e-card style="width:240px">
        <p style="height:80px">Quiet Harbour</p>
        <m3e-icon-button slot="swipe-action" aria-label="Favourite">${icon}</m3e-icon-button>
      </m3e-card>
    </fieldset>`,
  );
  const el = set.querySelector('m3e-card')!;
  const click = vi.fn();
  el.querySelector('m3e-icon-button')!.addEventListener('click', click);
  await dragBy(el, 180);
  await expect.poll(() => offset(el), { timeout: 3000 }).toBe(0);
  expect(click).not.toHaveBeenCalled();
});

test('moves without jumps when a swipe is caught', async () => {
  const el = await swipeable();
  await dragBy(el, 60, { stop: false });
  const before = offset(el);
  el.revealed = false;
  await el.updateComplete;
  const way = film(() => offset(el), [0, 40, 80, 120, 160, 200, 250, 300, 400]);
  expect(Math.abs(way[0]! - before)).toBeLessThan(45);
  // It never swings over the edge, where a gap would show on the other side.
  for (const at of way.slice(1)) expect(at).toBeGreaterThan(-0.5);
  await expect.poll(() => offset(el)).toBe(0);
});

test('can leave the page in the middle of a swipe', async () => {
  const el = await swipeable();
  const parent = el.parentElement!;
  await dragBy(el, 60, { stop: false });
  el.remove();
  await wait(50);
  parent.append(el);
  await settled();
  expect(offset(el)).toBe(el.revealed ? 80 : 0);
  // A card without the action cannot be swiped.
  el.querySelector('m3e-icon-button')!.remove();
  await settled();
  await wait(0);
  await settled();
  await dragBy(el, 60);
  expect(offset(el)).toBe(0);
});

test('grows, and pushes the next card down smoothly', async () => {
  const stack = await fixture(
    html`<div style="display:flex;flex-direction:column;gap:8px;width:240px">
      <m3e-card><p class="more" hidden style="height:100px;margin:0">More</p></m3e-card>
      <m3e-card>Next</m3e-card>
    </div>`,
  );
  const stop = autoLayout(stack);
  await frame();
  await frame();
  const [first, next] = [...stack.children] as M3eCard[];
  const top = () => next!.getBoundingClientRect().top;
  const before = top();
  first!.querySelector<HTMLElement>('.more')!.hidden = false;
  await expect.poll(() => next!.getAnimations().length).toBeGreaterThan(0);
  // Looked at with a stopped clock, so that a slow machine does not matter.
  const way = film(() => top() - before, [0, 30, 60, 90, 120]);
  expect(way[0]).toBeCloseTo(0, 0);
  expect(way).toEqual([...way].sort((a, b) => a - b));
  expect(way[1]).toBeGreaterThan(0);
  expect(way[1]).toBeLessThan(60);
  await expect.poll(top).toBeCloseTo(before + 100, 0);
  stop();
});
