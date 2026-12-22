import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/fab-menu/fab-menu.js';
import type { M3eFabMenu } from '../src/fab-menu/fab-menu.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { rest } from './selection-helpers.js';

// The machine may be busy, and real clicks wait for frames.
vi.setConfig({ testTimeout: 60000 });

const fabOf = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.fab')!;
const boxOf = (el: Element) =>
  el.shadowRoot!.querySelector<HTMLElement>('.surface')!.getBoundingClientRect();
const items = (el: Element) => [...el.querySelectorAll('m3e-fab-menu-item')];
/** When the items start to appear. */
const delays = (el: Element) =>
  items(el).map((item) => item.getAnimations()[0]?.effect?.getTiming().delay);
const focused = () => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active!;
};
const inToggle = (el: Element) => fabOf(el).matches(':focus-within, :focus');

const icon = html`<svg slot="icon" viewBox="0 0 24 24"></svg>`;
const corner = (count = 3, size = 's') => html`
  <div style="position: fixed; inset-block-end: 24px; inset-inline-end: 24px">
    <button>Before</button>
    <m3e-fab-menu label="Create" size=${size}>
      ${icon}
      ${['Note', 'Checklist', 'Voice memo', 'Photo', 'Drawing', 'Table']
        .slice(0, count)
        .map((name) => html`<m3e-fab-menu-item>${icon}${name}</m3e-fab-menu-item>`)}
    </m3e-fab-menu>
    <button>After</button>
  </div>
`;
const menuIn = async (template = corner()) => {
  const wrapper = await fixture(template);
  return wrapper.querySelector<M3eFabMenu>('m3e-fab-menu')!;
};

test('turns into the close button in place, with the items above it', async () => {
  for (const [size, px] of [
    ['s', 56],
    ['m', 80],
    ['l', 96],
  ] as const) {
    const el = await menuIn(corner(3, size));
    const before = boxOf(fabOf(el));
    expect([before.width, before.height]).toEqual([px, px]);
    expect(el.offsetWidth).toBe(px);
    el.show();
    await settled(el);
    await rest(100);
    const close = boxOf(fabOf(el));
    expect([close.width, close.height]).toEqual([56, 56]);
    expect(close.top).toBeCloseTo(before.top, 1);
    expect(close.right).toBeCloseTo(before.right, 1);
    const boxes = items(el).map(boxOf);
    expect(boxes.map((box) => box.height)).toEqual([56, 56, 56]);
    for (const box of boxes) expect(box.right).toBeCloseTo(before.right, 1);
    expect(close.top - boxes[2]!.bottom).toBeCloseTo(8, 1);
    expect(boxes[2]!.top - boxes[1]!.bottom).toBeCloseTo(4, 1);
    // The place in the page is still taken.
    expect(el.offsetWidth).toBe(px);
    el.hide();
    await settled(el);
    await expect.poll(() => boxOf(fabOf(el)).toJSON()).toEqual(before.toJSON());
  }
});

test('stays in place in every frame, with transforms around it too', async () => {
  const wrapper = await fixture(html`
    <div style="transform: translate(-40px, -30px); position: fixed; inset: 200px">
      ${corner(4)}
    </div>
  `);
  const el = wrapper.querySelector('m3e-fab-menu')!;
  const { top, right } = boxOf(fabOf(el));
  // Observers that change sizes in a circle report it here.
  const problems = vi.fn();
  addEventListener('error', problems);
  for (const open of [true, false, true, false]) {
    el.open = open;
    await el.updateComplete;
    for (let i = 0; i < 12; i++) {
      const box = boxOf(fabOf(el));
      expect(box.top).toBeCloseTo(top, 0);
      expect(box.right).toBeCloseTo(right, 0);
      await frame();
    }
  }
  removeEventListener('error', problems);
  expect(problems).not.toHaveBeenCalled();
});

test('the items appear from the FAB on', async () => {
  const el = await menuIn(corner(5));
  el.show();
  await settled(el);
  expect(delays(el)).toEqual([140, 105, 70, 35, 0]);
  await expect
    .poll(() => items(el).map((item) => getComputedStyle(item).opacity))
    .toEqual(Array(5).fill('1'));
});

test('opens and closes with the keyboard, in the order of the screen', async () => {
  const el = await menuIn();
  const [first, second, third] = items(el);
  (el.previousElementSibling as HTMLElement).focus();
  el.focus();
  expect(inToggle(el)).toBe(true);
  await userEvent.keyboard('{Enter}');
  expect(el.open).toBe(true);
  expect(inToggle(el)).toBe(true);
  await rest(100);
  first!.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(second);
  await userEvent.keyboard('{End}');
  expect(document.activeElement).toBe(third);
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(first);
  await userEvent.keyboard('{ArrowUp}');
  expect(document.activeElement).toBe(third);
  await userEvent.keyboard('{Home}');
  expect(document.activeElement).toBe(first);
  await userEvent.keyboard('{Escape}');
  expect(el.open).toBe(false);
  expect(inToggle(el)).toBe(true);
  await userEvent.keyboard('{ArrowUp}');
  await settled(el);
  expect(el.open).toBe(true);
  expect(document.activeElement).toBe(third);
});

test('Tab goes from the FAB to the item at the top, and out of the menu', async () => {
  const el = await menuIn(corner(2));
  const [first, second] = items(el);
  (el.previousElementSibling as HTMLElement).focus();
  el.focus();
  await userEvent.keyboard(' ');
  await rest(100);
  expect(inToggle(el)).toBe(true);
  await userEvent.keyboard('{Tab}');
  expect(focused()).toBe(first);
  await userEvent.keyboard('{Tab}');
  expect(focused()).toBe(second);
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(inToggle(el)).toBe(true);
  expect(el.open).toBe(true);
  await userEvent.keyboard('{Tab}{Tab}{Tab}');
  expect(focused()).toBe(el.nextElementSibling);
  expect(el.open).toBe(false);
  // Closed, there is only the FAB.
  await rest(100);
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(inToggle(el)).toBe(true);
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(focused()).toBe(el.previousElementSibling);
});

test('a click on an item closes it', async () => {
  const el = await menuIn();
  const log: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed'])
    el.addEventListener(type, () => log.push(type));
  const click = vi.fn();
  el.addEventListener('click', (event) => click(event.target));
  await userEvent.click(fabOf(el));
  await rest(100);
  expect(log).toEqual(['open', 'opened']);
  expect(click).not.toHaveBeenCalled();
  await userEvent.click(items(el)[1]!);
  expect(click.mock.calls).toEqual([[items(el)[1]]]);
  expect(el.open).toBe(false);
  await rest(100);
  expect(log).toEqual(['open', 'opened', 'close', 'closed']);
});

test('a press outside closes it, and one between the items reaches the page', async () => {
  const el = await menuIn();
  el.show();
  await settled(el);
  await rest(100);
  const box = boxOf(items(el)[0]!);
  const hit = document.elementFromPoint(box.left - 40, box.top + 20);
  expect(el.contains(hit)).toBe(false);
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });
  expect(el.open).toBe(false);
});

test('the user cannot close it if a listener refuses', async () => {
  const el = await menuIn();
  el.addEventListener('close', (event) => event.preventDefault());
  el.show();
  await settled(el);
  await userEvent.click(fabOf(el));
  expect(el.open).toBe(true);
});

test('can turn around at any time without a jump', async () => {
  const el = await menuIn(corner(3, 'l'));
  // Items that cannot be seen may have any width.
  const read = () => [
    boxOf(fabOf(el)).width,
    ...items(el).map((item) =>
      item.checkVisibility() && Number(getComputedStyle(item).opacity) > 0.02
        ? boxOf(item).width
        : 0,
    ),
  ];
  let last: number[] = [];
  let time = Number(document.timeline.currentTime);
  for (let i = 0; i < 40; i++) {
    if (i % 4 === 0) {
      el.open = !el.open;
      await el.updateComplete;
    }
    await frame();
    const now = Number(document.timeline.currentTime);
    const next = read();
    const most = 32 * Math.max(1, (now - time) / 16.7);
    next.forEach((width, n) => {
      if (width && last[n]) expect(Math.abs(width - last[n])).toBeLessThan(most);
    });
    [last, time] = [next, now];
  }
  el.open = false;
  await settled(el);
  await rest(100);
  expect(boxOf(fabOf(el)).width).toBe(96);
  for (const item of items(el)) expect(item.checkVisibility()).toBe(false);
  el.open = true;
  await settled(el);
  await rest(100);
  for (const item of items(el)) {
    expect(getComputedStyle(item).opacity).toBe('1');
    expect(item.shadowRoot!.querySelector<HTMLElement>('.surface')!.style.inlineSize).toBe('');
  }
});

test('mirrors in a right-to-left page', async () => {
  const wrapper = await fixture(html`<div dir="rtl">${corner()}</div>`);
  const el = wrapper.querySelector('m3e-fab-menu')!;
  const { left, top } = boxOf(fabOf(el));
  el.show();
  await settled(el);
  await rest(100);
  expect(boxOf(fabOf(el)).left).toBeCloseTo(left, 1);
  expect(boxOf(fabOf(el)).top).toBeCloseTo(top, 1);
  for (const item of items(el)) expect(boxOf(item).left).toBeCloseTo(left, 1);
});

test('scrolls behind the close button if the window is too low', async () => {
  await page.viewport(400, 300);
  try {
    const el = await menuIn(corner(6));
    el.show();
    await settled(el);
    await rest(100);
    const close = boxOf(fabOf(el));
    const last = items(el).at(-1)!;
    expect(close.top - boxOf(last).bottom).toBeCloseTo(8, 1);
    expect(boxOf(items(el)[0]!).top).toBeLessThan(0);
    items(el)[0]!.focus();
    await rest(100);
    expect(boxOf(items(el)[0]!).top).toBeGreaterThanOrEqual(0);
    expect(boxOf(fabOf(el)).top).toBeCloseTo(close.top, 1);
  } finally {
    await page.viewport(1000, 800);
  }
});

test('goes where there is room if the FAB is in another corner', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const wrapper = await fixture(html`
      <div dir=${dir}>
        <div style="position: fixed; inset-block-start: 24px; inset-inline-start: 24px">
          <m3e-fab-menu size="l" label="Create">
            ${icon}
            ${['Note', 'Checklist', 'Voice memo'].map(
              (name) => html`<m3e-fab-menu-item>${icon}${name}</m3e-fab-menu-item>`,
            )}
          </m3e-fab-menu>
        </div>
      </div>
    `);
    const el = wrapper.querySelector('m3e-fab-menu')!;
    const edge = (box: DOMRect) => (dir === 'ltr' ? box.left : box.right);
    const before = boxOf(fabOf(el));
    el.show();
    await settled(el);
    expect(delays(el)).toEqual([0, 35, 70]);
    await rest(100);
    const close = boxOf(fabOf(el));
    const boxes = items(el).map(boxOf);
    expect(close.top).toBeCloseTo(before.top, 1);
    expect(boxes[0]!.top - close.bottom).toBeCloseTo(8, 1);
    expect(boxes[1]!.top - boxes[0]!.bottom).toBeCloseTo(4, 1);
    for (const box of [close, ...boxes]) expect(edge(box)).toBeCloseTo(edge(before), 1);
    el.hide();
    await settled(el);
    await expect.poll(() => boxOf(fabOf(el)).toJSON()).toEqual(before.toJSON());
  }
});

test('a label that is wider than the window wraps', async () => {
  await page.viewport(320, 600);
  try {
    const el = await menuIn();
    items(el)[1]!.lastChild!.textContent =
      'Geschwindigkeitsbegrenzung hinzufügen und veröffentlichen';
    el.show();
    await settled(el);
    await rest(100);
    const surface = items(el)[1]!.shadowRoot!.querySelector<HTMLElement>('.surface')!;
    expect(boxOf(items(el)[1]!).left).toBeGreaterThanOrEqual(0);
    expect(surface.offsetHeight).toBeGreaterThan(56);
    expect(surface.scrollWidth).toBe(surface.clientWidth);
    expect(surface.scrollHeight).toBe(surface.clientHeight);
  } finally {
    await page.viewport(1000, 800);
  }
});

test('has the roles and names of a menu', async () => {
  const el = await menuIn();
  await expectAccessible(el);
  const button = () => page.getByRole('button', { name: 'Create' });
  expect(button().elements()).toHaveLength(1);
  expect(page.getByRole('button', { name: 'Create', expanded: false }).elements()).toHaveLength(1);
  for (const item of items(el)) expect(item.checkVisibility()).toBe(false);
  el.show();
  await settled(el);
  await rest(100);
  await expectAccessible(el);
  expect(page.getByRole('button', { name: 'Create', expanded: true }).elements()).toHaveLength(1);
  expect(page.getByRole('menuitem', { name: 'Voice memo' }).elements()).toHaveLength(1);
});

test('an aria-label works like the label', async () => {
  const el = await fixture<M3eFabMenu>(html`
    <m3e-fab-menu aria-label="Create">
      ${icon}<m3e-fab-menu-item>${icon}Note</m3e-fab-menu-item>
    </m3e-fab-menu>
  `);
  expect(fabOf(el).ariaLabel).toBe('Create');
  expect(el.shadowRoot!.querySelector('[role=menu]')!.ariaLabel).toBe('Create');
});

test('can be removed while it moves', async () => {
  const el = await menuIn();
  const parent = el.parentElement!;
  el.show();
  await settled(el);
  await wait(50);
  el.remove();
  await wait(50);
  el.open = false;
  parent.append(el);
  await settled(parent);
  await rest(100);
  expect(boxOf(fabOf(el)).width).toBe(56);
  await userEvent.click(fabOf(el));
  await rest(100);
  expect(items(el).map((item) => getComputedStyle(item).opacity)).toEqual(['1', '1', '1']);
});
