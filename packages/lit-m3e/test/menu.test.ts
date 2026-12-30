import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, onTestFinished, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/divider/divider.js';
import { M3eMenu, type M3eMenuGroup, type M3eMenuItem } from '../src/menu/menu.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { holdAt } from './overlay-helpers.js';

const at = (x: number, y: number) => `position:fixed;left:${x}px;top:${y}px`;

async function setup(
  items = html`
    <m3e-menu-item>Reply</m3e-menu-item>
    <m3e-menu-item>Forward</m3e-menu-item>
    <m3e-menu-item disabled>Archive</m3e-menu-item>
    <m3e-menu-item>Snooze</m3e-menu-item>
  `,
  attributes: Partial<M3eMenu> = {},
  style = at(300, 200),
) {
  const root = await fixture(html`
    <div>
      <m3e-button id="anchor" style=${style}>More</m3e-button>
      <m3e-menu anchor="anchor">${items}</m3e-menu>
      <button id="after" style=${at(20, 20)}>After</button>
    </div>
  `);
  const menu = root.querySelector('m3e-menu')!;
  Object.assign(menu, attributes);
  await settled(root);
  const anchor = root.querySelector('m3e-button')!;
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed'])
    menu.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  return { root, menu, anchor, events, items: menu.items };
}

const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const popup = (menu: Element) => part(menu, '.popup');
const box = (el: Element) => el.getBoundingClientRect();
const once = (el: EventTarget, type: string) =>
  new Promise<Event>((resolve) => el.addEventListener(type, resolve, { once: true }));
/** Wait for an event that follows on an action. */
const during = async (el: EventTarget, type: string, action: () => unknown) => {
  const event = once(el, type);
  await action();
  await event;
};
const focused = () => (document.activeElement as M3eMenuItem).label;

test('opens on click next to its anchor and focuses the first item', async () => {
  const { menu, anchor, events, items } = await setup();
  await expectAccessible(menu.parentElement!);
  const opened = once(menu, 'opened');
  await userEvent.click(anchor);
  expect(menu.open).toBe(true);
  expect(document.activeElement).toBe(items[0]);
  expect(anchor.getAttribute('aria-haspopup')).toBe('menu');
  expect(anchor.getAttribute('aria-expanded')).toBe('true');
  await opened;
  await expectAccessible(menu.parentElement!);
  expect(box(popup(menu)).top).toBeCloseTo(box(anchor).bottom, 0);
  expect(box(popup(menu)).left).toBeCloseTo(box(anchor).left, 0);
  await expect.element(page.getByRole('menu', { name: 'More' })).toBeVisible();
  await expect.element(page.getByRole('menuitem', { name: 'Forward' })).toBeVisible();
  expect(events).toEqual(['open:', 'opened:']);
});

test('has the measures of the specification', async () => {
  const { menu, items } = await setup();
  menu.show();
  await once(menu, 'opened');
  const surface = box(part(items[0]!, '.surface'));
  const outer = box(popup(menu));
  expect(surface.height).toBe(44);
  expect(surface.left - outer.left).toBe(4);
  expect(surface.top - outer.top).toBe(4);
  expect(box(part(items[1]!, '.surface')).top - surface.bottom).toBe(4);
  expect(outer.width).toBeGreaterThanOrEqual(112);
  expect(getComputedStyle(part(items[0]!, '.surface')).borderRadius).toBe('12px 12px 4px 4px');
  expect(getComputedStyle(part(items[1]!, '.surface')).borderRadius).toBe('4px');
  expect(getComputedStyle(part(items[3]!, '.surface')).borderRadius).toBe('4px 4px 12px 12px');
});

test('moves the focus with the keyboard', async () => {
  const { menu, anchor } = await setup();
  anchor.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  expect(menu.open).toBe(true);
  expect(focused()).toBe('Reply');
  await userEvent.keyboard('{ArrowDown}');
  expect(focused()).toBe('Forward');
  // A disabled item takes the focus, so that people learn that the action exists.
  await userEvent.keyboard('{ArrowDown}');
  expect(focused()).toBe('Archive');
  await userEvent.keyboard('{End}');
  expect(focused()).toBe('Snooze');
  await userEvent.keyboard('{ArrowDown}');
  expect(focused()).toBe('Reply');
  await userEvent.keyboard('f');
  expect(focused()).toBe('Forward');
  await userEvent.keyboard('{Escape}');
  await settled();
  expect(menu.open).toBe(false);
  expect(document.activeElement).toBe(anchor);
  await userEvent.keyboard('{ArrowUp}');
  await settled();
  expect(focused()).toBe('Snooze');
});

test('Tab closes the menu and goes on after the anchor', async () => {
  const { root, menu, anchor } = await setup();
  await userEvent.click(anchor);
  await userEvent.keyboard('{Tab}');
  await settled();
  expect(menu.open).toBe(false);
  expect(root.contains(document.activeElement)).toBe(true);
  expect(menu.contains(document.activeElement)).toBe(false);
});

test('a click on an item closes the menu, unless it is cancelled', async () => {
  const { menu, anchor, events, items } = await setup();
  const clicks: string[] = [];
  menu.addEventListener('click', (e) => clicks.push((e.target as M3eMenuItem).label));
  await userEvent.click(anchor);
  await during(menu, 'closed', () => userEvent.click(items[1]!));
  expect(clicks).toEqual(['Forward']);
  expect(events.slice(-2)).toEqual(['close:action', 'closed:action']);
  expect(document.activeElement).toBe(anchor);

  document.addEventListener('click', (e) => e.preventDefault(), { once: true });
  menu.show();
  await once(menu, 'opened');
  items[1]!.click();
  await wait(50);
  expect(menu.open).toBe(true);
  // Nothing happens on a disabled item.
  await userEvent.click(items[2]!, { force: true });
  await wait(50);
  expect(menu.open).toBe(true);
  expect(clicks).toEqual(['Forward', 'Forward']);
});

test('activates items with Enter and Space', async () => {
  const { menu, anchor, items } = await setup();
  let clicks = 0;
  items[0]!.addEventListener('click', () => clicks++);
  for (const key of ['{Enter}', ' ']) {
    anchor.focus();
    await userEvent.keyboard('{ArrowDown}');
    await settled();
    await during(menu, 'closed', () => userEvent.keyboard(key));
  }
  expect(clicks).toBe(2);
});

test('a press outside closes it, and a listener can refuse', async () => {
  const { root, menu, anchor, events } = await setup();
  await userEvent.click(anchor);
  menu.addEventListener('close', (e) => e.preventDefault(), { once: true });
  await userEvent.click(root.querySelector('#after')!);
  expect(menu.open).toBe(true);
  await userEvent.click(root.querySelector('#after')!);
  expect(menu.open).toBe(false);
  expect(events.filter((e) => e.startsWith('close:'))).toEqual(['close:outside', 'close:outside']);
});

test('single selection', async () => {
  const { menu, items } = await setup(
    html`
      <m3e-menu-item value="name" selected>Name</m3e-menu-item>
      <m3e-menu-item value="date">Date</m3e-menu-item>
      <m3e-menu-item value="size">Size</m3e-menu-item>
    `,
    { selection: 'single' },
  );
  expect(items.map((item) => item.role ?? item.getAttribute('role'))).toEqual([
    'menuitemradio',
    'menuitemradio',
    'menuitemradio',
  ]);
  const log: string[] = [];
  for (const type of ['input', 'change'])
    menu.addEventListener(type, (e) => log.push(`${type}:${(e.target as M3eMenuItem).value}`));
  menu.show();
  await once(menu, 'opened');
  await expectAccessible(menu);
  expect(document.activeElement).toBe(items[0]);
  await during(menu, 'closed', () => userEvent.click(items[1]!));
  expect(menu.selectedItems).toEqual([items[1]]);
  expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([
    'false',
    'true',
    'false',
  ]);
  expect(log).toEqual(['input:date', 'change:date']);

  // A second click on it changes nothing.
  menu.show();
  await once(menu, 'opened');
  expect(document.activeElement).toBe(items[0]);
  await during(menu, 'closed', () => items[1]!.click());
  expect(log).toHaveLength(2);

  // Cancelling keeps the choice.
  menu.addEventListener('change', (e) => e.preventDefault(), { once: true });
  menu.show();
  await settled();
  items[2]!.click();
  await wait(20);
  expect(menu.selectedItems).toEqual([items[1]]);
});

test('multiple selection stays open', async () => {
  const { menu, items } = await setup(
    html`<m3e-menu-item selected>Owner</m3e-menu-item><m3e-menu-item>Size</m3e-menu-item>`,
    { selection: 'multiple' },
  );
  menu.show();
  await once(menu, 'opened');
  await expectAccessible(menu);
  const text = part(items[1]!, '.text');
  const before = box(text).left;
  await userEvent.click(items[1]!);
  await wait(20);
  await userEvent.click(items[0]!);
  await wait(600);
  expect(menu.open).toBe(true);
  expect(menu.selectedItems).toEqual([items[1]]);
  expect(items[1]!.getAttribute('role')).toBe('menuitemcheckbox');
  // The check pushes the label.
  expect(box(text).left - before).toBeCloseTo(28, 1);
  expect(getComputedStyle(part(items[1]!, '.surface')).borderRadius).toBe('12px');
});

test('groups have gaps, their own selection and turn to lines when the menu scrolls', async () => {
  const { menu, root } = await setup(html`
    <m3e-menu-group label="Layout" selection="single">
      <m3e-menu-item selected>List</m3e-menu-item>
      <m3e-menu-item>Grid</m3e-menu-item>
    </m3e-menu-group>
    <m3e-menu-group label="Panels" selection="multiple">
      <m3e-menu-item selected>Details</m3e-menu-item>
      <m3e-menu-item>Preview</m3e-menu-item>
    </m3e-menu-group>
  `);
  const [first, second] = root.querySelectorAll<M3eMenuGroup>('m3e-menu-group');
  menu.show();
  await once(menu, 'opened');
  await expectAccessible(menu);
  await expect.element(page.getByRole('group', { name: 'Panels' })).toBeVisible();
  expect(box(second!).top - box(first!).bottom).toBe(2);
  expect(part(menu, '.track').hidden).toBe(true);

  const [list, grid, details, preview] = menu.items;
  preview!.click();
  await wait(20);
  expect(menu.selectedItems).toEqual([list, details, preview]);
  await during(menu, 'closed', () => grid!.click());
  expect(menu.selectedItems).toEqual([grid, details, preview]);

  menu.style.setProperty('--m3e-menu-max-height', '150px');
  menu.show();
  await once(menu, 'opened');
  expect(box(popup(menu)).height).toBe(150);
  expect(box(second!).top).toBe(box(first!).bottom);
  expect(box(part(second!, '.divider')).height).toBe(1);
  expect(part(menu, '.track').hidden).toBe(false);
  await userEvent.keyboard('{End}');
  await wait(50);
  expect(part(menu, '.content').scrollTop).toBeGreaterThan(50);
  expect(box(preview!).bottom).toBeLessThanOrEqual(box(popup(menu)).bottom);
});

test('items outside of the groups get a container too, with a line before the group', async () => {
  const { menu, items, root } = await setup(html`
    <m3e-menu-item>Open</m3e-menu-item>
    <m3e-menu-group>
      <m3e-menu-item>Copy</m3e-menu-item>
    </m3e-menu-group>
  `);
  menu.show();
  await once(menu, 'opened');
  const container = part(menu, '.container');
  expect(getComputedStyle(container, '::before').content).not.toBe('none');
  expect(box(container).top).toBeLessThanOrEqual(box(items[0]!).top);
  expect(box(part(root.querySelector('m3e-menu-group')!, '.divider')).height).toBe(1);
});

const nested = html`
  <m3e-menu-item>
    Text style
    <m3e-menu slot="submenu" id="style">
      <m3e-menu-item>Bold</m3e-menu-item>
      <m3e-menu-item>
        More
        <m3e-menu slot="submenu" id="deep"><m3e-menu-item>Small caps</m3e-menu-item></m3e-menu>
      </m3e-menu-item>
    </m3e-menu>
  </m3e-menu-item>
  <m3e-menu-item>Clear</m3e-menu-item>
  <m3e-menu-item>Paste</m3e-menu-item>
`;

test('submenus with the keyboard', async () => {
  const { root, menu, anchor } = await setup(nested);
  const style = root.querySelector<M3eMenu>('#style')!;
  const deep = root.querySelector<M3eMenu>('#deep')!;
  anchor.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  expect(focused()).toBe('Text style');
  expect(document.activeElement!.getAttribute('aria-haspopup')).toBe('menu');
  await userEvent.keyboard('{ArrowRight}');
  await settled();
  expect(style.open).toBe(true);
  expect(focused()).toBe('Bold');
  expect(menu.items[0]!.getAttribute('aria-expanded')).toBe('true');
  await expectAccessible(menu);
  // Items of the menu around it do not move along.
  await userEvent.keyboard('{ArrowDown}{Enter}');
  await settled();
  expect(focused()).toBe('Small caps');
  expect([menu, style, deep].map((one) => one.matches(':state(inactive)'))).toEqual([
    true,
    true,
    false,
  ]);
  await userEvent.keyboard('{ArrowLeft}');
  await settled();
  expect(deep.open).toBe(false);
  expect(focused()).toBe('More');
  await userEvent.keyboard('{Escape}');
  await settled();
  expect(style.open).toBe(false);
  expect(menu.open).toBe(true);
  expect(focused()).toBe('Text style');
  expect(menu.matches(':state(inactive)')).toBe(false);

  // A choice closes everything.
  await userEvent.keyboard('{ArrowRight}');
  await settled();
  await during(menu, 'closed', () => userEvent.keyboard('{Enter}'));
  expect(style.open).toBe(false);
  expect(document.activeElement).toBe(anchor);
});

test('submenus open beside the item, in the reading direction', async () => {
  const { root, menu } = await setup(nested);
  const style = root.querySelector<M3eMenu>('#style')!;
  menu.show();
  await once(menu, 'opened');
  await during(style, 'opened', () => style.anchorElement!.click());
  expect(box(popup(style)).left).toBeCloseTo(box(popup(menu)).right - 4, 0);
  expect(box(popup(style)).top).toBeCloseTo(box(style.anchorElement!).top, 0);
  menu.hide();
  await once(menu, 'closed');
  expect(style.open).toBe(false);

  // On the whole page: Firefox misplaces popups where only a part of it goes the other way.
  document.documentElement.dir = 'rtl';
  onTestFinished(() => document.documentElement.removeAttribute('dir'));
  menu.show();
  await once(menu, 'opened');
  await userEvent.keyboard('{ArrowRight}');
  expect(style.open).toBe(false);
  await during(style, 'opened', () => userEvent.keyboard('{ArrowLeft}'));
  expect(box(popup(style)).right).toBeCloseTo(box(popup(menu)).left + 4, 0);
  await userEvent.keyboard('{ArrowRight}');
  await settled();
  expect(style.open).toBe(false);
});

const hover = (target: Element, x: number, y: number, pointerType = 'mouse') =>
  target.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      composed: true,
      clientX: x,
      clientY: y,
      pointerType,
    }),
  );

test('hovering opens a submenu, and the way into it crosses other items', async () => {
  const { root, menu } = await setup(nested);
  const style = root.querySelector<M3eMenu>('#style')!;
  menu.show();
  await once(menu, 'opened');
  const [first, second] = menu.items;
  const start = box(first!);
  hover(first!, start.left + 40, start.top + 20);
  await wait(100);
  expect(style.open).toBe(false);
  await wait(200);
  expect(style.open).toBe(true);
  // The focus stays on the item, for the keyboard to go on from there.
  expect(document.activeElement).toBe(first);
  await wait(300);

  // Towards the submenu, over the second item.
  hover(first!, start.left + 60, start.bottom - 4);
  hover(second!, start.right - 20, start.bottom + 6);
  await wait(250);
  expect(style.open).toBe(true);
  expect(document.activeElement).toBe(first);
  hover(style.items[0]!, box(style.items[0]!).left + 10, box(style.items[0]!).top + 10);
  await wait(350);
  expect(style.open).toBe(true);
  expect(document.activeElement).toBe(style.items[0]);

  // Back, straight to another item.
  hover(second!, start.left + 10, start.bottom + 20);
  await wait(300);
  expect(style.open).toBe(false);
  expect(document.activeElement).toBe(second);
});

test('a finger opens and closes submenus, and takes the focus along', async () => {
  const { root, menu } = await setup(nested);
  const style = root.querySelector<M3eMenu>('#style')!;
  menu.show();
  await once(menu, 'opened');
  const more = style.items[1]!;
  const tap = (item: Element) =>
    item.dispatchEvent(
      new PointerEvent('click', { bubbles: true, composed: true, detail: 1, pointerType: 'touch' }),
    );
  tap(menu.items[0]!);
  await once(style, 'opened');
  tap(more);
  expect(root.querySelector<M3eMenu>('#deep')!.open).toBe(true);
  expect(document.activeElement).toBe(more);
  tap(menu.items[0]!);
  expect(style.open).toBe(false);
  expect(menu.open).toBe(true);
  expect(document.activeElement).toBe(menu.items[0]);
});

test('opens at the pointer as a context menu', async () => {
  const root = await fixture(html`
    <div style="transform:translate(30px,40px)">
      <div id="area" style="width:300px;height:200px">Area</div>
      <m3e-menu anchor="area" context>
        <m3e-menu-item>Copy</m3e-menu-item>
        <m3e-menu-item>Paste</m3e-menu-item>
      </m3e-menu>
    </div>
  `);
  const menu = root.querySelector('m3e-menu')!;
  const area = root.querySelector('#area')!;
  await userEvent.click(area);
  expect(menu.open).toBe(false);
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: 120,
    clientY: 90,
  });
  area.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  await once(menu, 'opened');
  expect(box(popup(menu)).left).toBeCloseTo(120, 0);
  expect(box(popup(menu)).top).toBeCloseTo(90, 0);
  await expect.element(page.getByRole('menu', { name: 'Menu' })).toBeVisible();
  expect(document.activeElement).toBe(menu.items[0]);

  // Near the corner of the window it opens to the other side.
  menu.hide();
  await once(menu, 'closed');
  menu.showAt(innerWidth - 10, innerHeight - 10);
  await once(menu, 'opened');
  expect(box(popup(menu)).right).toBeCloseTo(innerWidth - 10, 0);
  expect(box(popup(menu)).bottom).toBeCloseTo(innerHeight - 10, 0);
});

test('a menu that is too long for its place never covers the anchor', async () => {
  const many = html`${Array.from({ length: 40 }, () => html`<m3e-menu-item>Item</m3e-menu-item>`)}`;
  for (const [x, y] of [
    [4, 100],
    [innerWidth - 120, 100],
    [innerWidth - 120, innerHeight - 100],
  ] as const) {
    const { root, menu, anchor } = await setup(many, {}, at(x, y));
    menu.show();
    await once(menu, 'opened');
    const own = box(popup(menu));
    const other = box(anchor);
    expect(own.top >= other.bottom || own.bottom <= other.top).toBe(true);
    expect(own.top).toBeGreaterThanOrEqual(8);
    expect(own.bottom).toBeLessThanOrEqual(innerHeight - 8);
    expect(own.right).toBeLessThanOrEqual(innerWidth);
    expect(own.height).toBeGreaterThan(innerHeight / 2 - 60);
    root.remove();
  }
});

test('stays above the keyboard of a phone', async () => {
  const { menu, anchor } = await setup(undefined, {}, at(40, innerHeight / 2));
  menu.show();
  await once(menu, 'opened');
  expect(box(popup(menu)).top).toBeGreaterThanOrEqual(box(anchor).bottom);
  const height = vi.spyOn(visualViewport!, 'height', 'get');
  onTestFinished(() => height.mockRestore());
  height.mockReturnValue(box(anchor).bottom + 20);
  visualViewport!.dispatchEvent(new Event('resize'));
  await frame();
  expect(box(popup(menu)).bottom).toBeLessThanOrEqual(box(anchor).top);
});

test('opens upwards when there is no room below', async () => {
  const { menu, anchor } = await setup(undefined, {}, at(300, innerHeight - 60));
  menu.show();
  await once(menu, 'opened');
  expect(box(popup(menu)).bottom).toBeCloseTo(box(anchor).top, 0);
});

const height = (menu: Element) => {
  const style = getComputedStyle(part(menu, '.container'), '::before');
  return parseFloat(style.height);
};

test('grows from the anchor and turns around without a jump', async () => {
  const { menu } = await setup();
  menu.show();
  await settled();
  const full = part(menu, '.container').offsetHeight;
  holdAt(popup(menu), 0);
  expect(height(menu)).toBeLessThan(full * 0.7);
  holdAt(popup(menu), 60);
  let before = height(menu);
  menu.hide();
  await menu.updateComplete;
  holdAt(popup(menu), 0);
  expect(Math.abs(height(menu) - before)).toBeLessThan(full * 0.05);
  holdAt(popup(menu), 40);
  before = height(menu);
  menu.show();
  await menu.updateComplete;
  const motions = holdAt(popup(menu), 0);
  expect(Math.abs(height(menu) - before)).toBeLessThan(full * 0.05);
  for (const motion of motions) motion.play();
  await once(menu, 'opened');
  await frame();
  expect(height(menu)).toBe(full);
  expect(popup(menu).getAnimations({ subtree: true })).toEqual([]);
  for (const item of menu.items) expect(item.getAnimations()).toEqual([]);
  expect(popup(menu).inert).toBe(false);
});

test('can be removed in the middle of the motion', async () => {
  const { menu, root } = await setup();
  menu.show();
  await settled();
  await wait(50);
  menu.remove();
  await wait(50);
  root.append(menu);
  await settled();
  expect(menu.open).toBe(true);
  await wait(700);
  expect(height(menu)).toBe(part(menu, '.container').offsetHeight);
});

test('items can be links', async () => {
  const { menu, items } = await setup(html`<m3e-menu-item href="#there">Help</m3e-menu-item>`);
  menu.show();
  await once(menu, 'opened');
  await expectAccessible(menu);
  expect(items[0]!.getAttribute('role')).toBe('menuitem');
  expect(part(items[0]!, 'a').getAttribute('href')).toBe('#there');
  await during(menu, 'closed', () => userEvent.keyboard('{Enter}'));
  expect(location.hash).toBe('#there');
  history.replaceState(null, '', location.pathname + location.search);
  menu.show();
  await once(menu, 'opened');
  await during(menu, 'closed', () => userEvent.click(items[0]!));
  expect(location.hash).toBe('#there');
  history.replaceState(null, '', location.pathname + location.search);
});

test('gives the focus to the anchor when an item asks for it after closing', async () => {
  const { anchor, items } = await setup();
  await userEvent.click(anchor);
  await userEvent.keyboard('{Escape}');
  await settled();
  (document.activeElement as HTMLElement).blur();
  items[0]!.focus();
  expect(document.activeElement).toBe(anchor);
});

test('is instant when asked', async () => {
  const { menu } = await setup(undefined, { instant: true });
  menu.show();
  await settled();
  expect(getComputedStyle(popup(menu)).opacity).toBe('1');
  expect(height(menu)).toBe(part(menu, '.container').offsetHeight);
  menu.hide();
  await settled();
  await wait(0);
  expect(popup(menu).matches(':popover-open')).toBe(false);
});

test('does not take the focus when it is open from the start', async () => {
  const input = await fixture(html`<input />`);
  input.focus();
  const menu = await fixture<M3eMenu>(html`
    <m3e-menu open><m3e-menu-item>Copy</m3e-menu-item></m3e-menu>
  `);
  expect(popup(menu).matches(':popover-open')).toBe(true);
  if (!navigator.userActivation?.isActive) expect(document.activeElement).toBe(input);
});

test('gets items later', async () => {
  const { menu } = await setup(html``, { selection: 'multiple' });
  const item = document.createElement('m3e-menu-item');
  item.textContent = 'New';
  menu.append(item);
  await settled();
  expect(item.getAttribute('role')).toBe('menuitemcheckbox');
  menu.selection = 'none';
  await settled();
  expect(item.getAttribute('role')).toBe('menuitem');
  expect(item.hasAttribute('aria-checked')).toBe(false);
});

test('keys and the right mouse button open it from outside of its shadow root', async () => {
  const root = await fixture(
    html`<div>
      <m3e-button>More</m3e-button>
      <div></div>
    </div>`,
  );
  const [anchor, host] = root.children as unknown as [HTMLElement, HTMLElement];
  const menu = document.createElement('m3e-menu') as M3eMenu;
  menu.innerHTML = '<m3e-menu-item>Copy</m3e-menu-item>';
  host.attachShadow({ mode: 'open' }).append(menu);
  menu.anchorElement = anchor;
  await menu.updateComplete;
  anchor.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(menu.open).toBe(true);
  menu.open = false;
  menu.context = true;
  await menu.updateComplete;
  await userEvent.click(anchor, { button: 'right' });
  expect(menu.open).toBe(true);
});
