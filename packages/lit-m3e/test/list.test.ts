import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, expect, onTestFinished, test, vi } from 'vitest';
import '../src/checkbox/checkbox.js';
import '../src/divider/divider.js';
import '../src/icon-button/icon-button.js';
import '../src/list/list.js';
import type { M3eList, M3eListItem, ReorderEvent } from '../src/list/list.js';
import { autoLayout } from '../src/motion/motion.js';
import '../src/radio/radio.js';
import { deepActiveElement } from '../src/core/focus.js';
import { film } from './film.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';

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

const containerOf = (item: Element) => item.shadowRoot!.querySelector<HTMLElement>('.container')!;
const action = (item: Element) => item.shadowRoot!.querySelector<HTMLElement>('.action')!;
const handle = (item: Element) => item.shadowRoot!.querySelector<HTMLElement>('.handle')!;
const radii = (item: Element) => {
  const { borderTopLeftRadius, borderBottomLeftRadius } = getComputedStyle(containerOf(item));
  return [
    Math.round(parseFloat(borderTopLeftRadius)),
    Math.round(parseFloat(borderBottomLeftRadius)),
  ];
};
const labels = (list: M3eList) => list.items.map((item) => item.label);
const live = (item: Element) => item.shadowRoot!.querySelector('[aria-live]')!.textContent;
const top = (el: Element) => el.getBoundingClientRect().top;

const animations = (root: Document | ShadowRoot = document): Animation[] => [
  ...root.getAnimations().filter(({ playState }) => playState === 'running'),
  ...[...root.querySelectorAll('*')].flatMap((el) =>
    el.shadowRoot ? animations(el.shadowRoot) : [],
  ),
];

/** Wait until nothing moves any more. */
const rest = async () => {
  await wait(120); // A press is held until it was visible.
  await settled();
  // One motion can start another, such as when an item moves under the mouse.
  for (let running = animations(); running.length; running = animations()) {
    await Promise.all(running.map((animation) => animation.finished.catch(() => {})));
    await settled();
  }
};

const pointer = (target: Element, type: string, x: number, y: number, pointerType = 'mouse') =>
  target.dispatchEvent(
    new PointerEvent(type, {
      isPrimary: true,
      button: 0,
      pointerId: 77, // Not the one of the real mouse, which is somewhere, too.
      pointerType,
      clientX: x,
      clientY: y,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

/** A drag over several frames, so that it has a speed. */
async function dragBy(target: Element, dx: number, dy: number, { steps = 6, release = true } = {}) {
  const box = target.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  pointer(target, 'pointerdown', x, y);
  for (let i = 1; i <= steps; i++) {
    await frame();
    pointer(target, 'pointermove', x + (dx * i) / steps, y + (dy * i) / steps);
  }
  if (release) {
    await wait(100); // A stop, so that the speed does not decide.
    pointer(target, 'pointerup', x + dx, y + dy);
  }
}

const simple = () => html`
  <m3e-list variant="segmented" aria-label="Folders" style="width:300px">
    <m3e-list-item interactive>Inbox</m3e-list-item>
    <m3e-list-item interactive>Drafts</m3e-list-item>
    <m3e-list-item interactive>Sent</m3e-list-item>
    <m3e-list-item interactive>Bin</m3e-list-item>
  </m3e-list>
`;

test('has the sizes of the measurements', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list variant="segmented" style="width:280px">
      <m3e-list-item trailing-text="1">One</m3e-list-item>
      <m3e-list-item supporting-text="Two">One</m3e-list-item>
      <m3e-list-item supporting-text="Three" overline="Zero">One</m3e-list-item>
      <m3e-list-item
        ><m3e-checkbox slot="trailing" aria-label="x"></m3e-checkbox>Check</m3e-list-item
      >
      <m3e-list-item
        >Button<m3e-icon-button slot="trailing" width="narrow" aria-label="x"
          ><svg></svg></m3e-icon-button
      ></m3e-list-item>
      <m3e-list-item><img slot="leading" alt="" />Image</m3e-list-item>
    </m3e-list>
  `);
  await frame();
  await frame();
  const { items } = list;
  expect(items.map((item) => item.offsetHeight)).toEqual([52, 64, 80, 68, 52, 76]);
  expect(items[1]!.offsetTop - items[0]!.offsetTop).toBe(54);
  expect(radii(items[0]!)).toEqual([16, 4]);
  expect(radii(items[1]!)).toEqual([4, 4]);
  expect(radii(items[5]!)).toEqual([4, 16]);
  expect(items.map((item) => item.matches(':state(top)'))).toEqual([
    false,
    false,
    true,
    false,
    false,
    false,
  ]);
  // The targets of both controls end 16px before the edge.
  const right = list.getBoundingClientRect().right;
  const middle = (el: Element) => {
    const box = el.getBoundingClientRect();
    return right - box.left - box.width / 2;
  };
  expect(middle(list.querySelector('m3e-checkbox')!)).toBeCloseTo(40, 0);
  expect(middle(list.querySelector('m3e-icon-button')!)).toBeCloseTo(40, 0);
  await expectAccessible(list);
});

test('counts lines and not pixels, for people with large text', async () => {
  document.documentElement.style.fontSize = '32px';
  onTestFinished(() => void document.documentElement.style.removeProperty('font-size'));
  const list = await fixture<M3eList>(html`
    <m3e-list style="width:600px">
      <m3e-list-item supporting-text="2 km">Beach</m3e-list-item>
      <m3e-list-item overline="Near" supporting-text="2 km">Beach</m3e-list-item>
    </m3e-list>
  `);
  const [two, three] = list.items;
  await vi.waitFor(() => expect(three!.matches(':state(top)')).toBe(true));
  expect(two!.matches(':state(top)')).toBe(false);
});

test('items without an action are plain list items', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list><m3e-list-item supporting-text="2 km">Beach</m3e-list-item></m3e-list>
  `);
  expect(page.getByRole('list').elements()).toEqual([list]);
  expect(page.getByRole('listitem').elements()).toEqual(list.items);
  expect(page.getByRole('button').elements()).toEqual([]);
  expect(list.items[0]!.focusTargets).toEqual([]);
  await expectAccessible(list);
});

test('an interactive item is one button, by mouse and by keys', async () => {
  const click = vi.fn();
  const list = await fixture<M3eList>(html`
    <m3e-list aria-label="Settings">
      <m3e-list-item interactive supporting-text="Wi-Fi" trailing-text="On" @click=${click}
        >Network</m3e-list-item
      >
      <m3e-list-item interactive disabled @click=${click}>Phone</m3e-list-item>
      <m3e-list-item href="#there" @click=${click}>Help</m3e-list-item>
    </m3e-list>
  `);
  await userEvent.click(page.getByRole('button', { name: 'Network Wi-Fi On' }));
  expect(click).toHaveBeenCalledTimes(1);
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  expect(click).toHaveBeenCalledTimes(3);
  list.items[0]!.click();
  expect(click).toHaveBeenCalledTimes(4);
  list.items[1]!.click();
  await userEvent.click(list.items[1]!, { force: true });
  expect(click).toHaveBeenCalledTimes(4);
  // The disabled one is skipped.
  list.items[0]!.focus();
  await userEvent.keyboard('{ArrowDown}');
  const link = page.getByRole('link', { name: 'Help' }).element();
  expect(deepActiveElement()).toBe(link);
  await userEvent.click(link);
  expect(click).toHaveBeenCalledTimes(5);
  expect(location.hash).toBe('#there');
  history.replaceState(null, '', location.pathname + location.search);
  await expectAccessible(list);
});

test('is one tab stop, and the arrow keys go through all actions and wrap', async () => {
  const save = vi.fn();
  const open = vi.fn();
  const container = await fixture(html`
    <div>
      <m3e-list aria-label="Recordings">
        ${['Strangers', 'Tides'].map(
          (name) => html`
            <m3e-list-item interactive @click=${open}
              >${name}
              <m3e-icon-button
                slot="trailing"
                aria-label="Save ${name}"
                @click=${(e: Event) => (e.stopPropagation(), save())}
              ></m3e-icon-button>
              <m3e-icon-button
                slot="trailing"
                aria-label="More for ${name}"
                disabled
              ></m3e-icon-button>
            </m3e-list-item>
          `,
        )}
      </m3e-list>
      <button>After</button>
    </div>
  `);
  const list = container.querySelector('m3e-list')!;
  const after = container.querySelector('button')!;
  const [first, second] = list.items;
  const [saveFirst, , saveSecond] = list.querySelectorAll('m3e-icon-button');
  after.focus();
  await userEvent.tab({ shift: true });
  expect(deepActiveElement()).toBe(action(first!));
  expect(page.getByRole('button', { name: 'Strangers', exact: true }).element()).toBe(
    action(first!),
  );
  await userEvent.keyboard('{ArrowRight}');
  expect(deepActiveElement()).toBe(saveFirst);
  await userEvent.keyboard('{Enter}');
  expect(save).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();
  await userEvent.keyboard('{ArrowDown}');
  expect(deepActiveElement()).toBe(action(second!));
  await userEvent.keyboard('{End}');
  expect(deepActiveElement()).toBe(saveSecond);
  await userEvent.keyboard('{ArrowDown}');
  expect(deepActiveElement()).toBe(action(first!));
  await userEvent.keyboard('{ArrowUp}');
  expect(deepActiveElement()).toBe(saveSecond);
  await userEvent.keyboard('s');
  expect(deepActiveElement()).toBe(action(first!));
  await userEvent.tab();
  expect(document.activeElement).toBe(after);
  // The action of the item ends before the buttons.
  const end = action(first!).getBoundingClientRect().right;
  expect(end).toBeLessThan(saveFirst!.getBoundingClientRect().left);
  await expectAccessible(list);
});

test('a text field in an item is a tab stop of its own', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list>
      <m3e-list-item>Name<input slot="trailing" aria-label="Name" /></m3e-list-item>
      <m3e-list-item interactive>Next</m3e-list-item>
    </m3e-list>
  `);
  const input = list.querySelector('input')!;
  input.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(input);
  await userEvent.tab();
  expect(deepActiveElement()).toBe(action(list.items[1]!));
});

test('the corners spring on hover, press and focus', async () => {
  const list = await fixture<M3eList>(simple());
  const item = list.items[1]!;
  const box = containerOf(item);
  list.style.pointerEvents = 'none'; // Only the events from here count, not the real mouse.
  box.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  await settled();
  const [first, later] = film(() => parseFloat(getComputedStyle(box).borderTopLeftRadius), [0, 30]);
  expect(first).toBeCloseTo(4, 0);
  expect(later).toBeGreaterThan(4.5);
  expect(later).toBeLessThan(11.9);
  await rest();
  expect(radii(item)).toEqual([12, 12]);
  expect(getComputedStyle(box, '::before').opacity).toBe('0.08');
  pointer(action(item), 'pointerdown', 20, 80);
  await rest();
  expect(radii(item)).toEqual([16, 16]);
  pointer(action(item), 'pointerup', 20, 80);
  await wait(200);
  box.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  await rest();
  expect(radii(item)).toEqual([4, 4]);
  list.items[0]!.focus();
  await userEvent.keyboard('{ArrowDown}');
  await rest();
  expect(radii(item)).toEqual([16, 16]);
  expect(getComputedStyle(box).outlineWidth).toBe('3px');
  expect(getComputedStyle(box).outlineOffset).toBe('-3px');
  await userEvent.keyboard('{ArrowDown}');
  await rest();
  expect(radii(item)).toEqual([4, 4]);
  // A touch does not hover.
  box.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
  await rest();
  expect(radii(item)).toEqual([4, 4]);
});

test('single selection is a listbox', async () => {
  const events: string[] = [];
  const list = await fixture<M3eList>(html`
    <m3e-list
      selection="single"
      aria-label="Ringtone"
      @input=${(e: Event) => events.push(`input ${(e.target as M3eListItem).value}`)}
      @change=${(e: Event) => events.push(`change ${(e.target as M3eListItem).value}`)}
    >
      <m3e-list-item value="a"><m3e-radio slot="leading"></m3e-radio>Aurora</m3e-list-item>
      <m3e-list-item value="b" selected
        ><m3e-radio slot="leading"></m3e-radio>Harbour</m3e-list-item
      >
      <m3e-list-item value="c"><m3e-radio slot="leading"></m3e-radio>Rainfall</m3e-list-item>
      <m3e-list-item value="d" disabled><m3e-radio slot="leading"></m3e-radio>Silent</m3e-list-item>
    </m3e-list>
  `);
  const [a, b, c, d] = list.items as [M3eListItem, M3eListItem, M3eListItem, M3eListItem];
  expect(page.getByRole('listbox', { name: 'Ringtone' }).elements()).toEqual([list]);
  expect(page.getByRole('option', { name: 'Harbour', selected: true }).elements()).toEqual([b]);
  await expectAccessible(list);
  // Tab goes to the selected one.
  await userEvent.tab();
  expect(document.activeElement).toBe(b);
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(c);
  expect(list.selectedItems).toEqual([b]);
  await userEvent.keyboard(' ');
  expect(list.selectedItems).toEqual([c]);
  expect(events).toEqual(['input c', 'change c']);
  await userEvent.click(a.querySelector('m3e-radio')!, { force: true });
  expect(list.selectedItems).toEqual([a]);
  await settled();
  expect([...list.querySelectorAll('m3e-radio')].map((radio) => radio.checked)).toEqual([
    true,
    false,
    false,
    false,
  ]);
  expect(a.getAttribute('aria-selected')).toBe('true');
  // Again does nothing, and neither does a disabled one.
  await userEvent.keyboard('{Enter}');
  await userEvent.click(d, { force: true });
  expect(events.length).toBe(4);
  list.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(c);
  expect(list.selectedItems).toEqual([a]);
  await expectAccessible(list);
});

test('several items can be selected', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list variant="segmented" selection="multiple" aria-label="Toppings">
      <m3e-list-item>Hummus<m3e-checkbox slot="trailing"></m3e-checkbox></m3e-list-item>
      <m3e-list-item>Feta<m3e-checkbox slot="trailing"></m3e-checkbox></m3e-list-item>
    </m3e-list>
  `);
  expect(list.getAttribute('aria-multiselectable')).toBe('true');
  const [first, second] = list.items;
  await userEvent.click(first!);
  await userEvent.click(second!);
  expect(list.selectedItems).toEqual([first, second]);
  await rest();
  expect(radii(first!)).toEqual([16, 16]);
  expect(first!.querySelector('m3e-checkbox')!.checked).toBe(true);
  await userEvent.keyboard('{Enter}');
  expect(list.selectedItems).toEqual([first]);
  second!.disabled = true;
  await settled();
  expect(second!.hasAttribute('tabindex')).toBe(false);
  second!.disabled = false;
  await settled();
  await frame();
  expect(second!.hasAttribute('tabindex')).toBe(true);
  await expectAccessible(list);
  // Back to a list without selection.
  list.selection = 'none';
  await settled();
  expect(first!.getAttribute('role')).toBe('listitem');
  expect(first!.hasAttribute('tabindex')).toBe(false);
  expect(first!.querySelector('m3e-checkbox')!.inert).toBe(false);
});

const nested = (selection = 'none') => html`
  <div style="width:300px">
    <m3e-list variant="segmented" selection=${selection} aria-label="Places">
      <m3e-list-item id="home">
        Home
        <m3e-list-item slot="items" interactive>Kitchen</m3e-list-item>
        <m3e-list-item slot="items" interactive>Garden</m3e-list-item>
      </m3e-list-item>
      <m3e-list-item id="cabin" interactive>Cabin</m3e-list-item>
    </m3e-list>
    <p>Below</p>
  </div>
`;

test('expands and collapses, and the rest glides along', async () => {
  const container = await fixture(nested());
  const list = container.querySelector('m3e-list')!;
  const [home, kitchen, garden, cabin] = list.items as M3eListItem[] as [
    M3eListItem,
    M3eListItem,
    M3eListItem,
    M3eListItem,
  ];
  const below = container.querySelector('p')!;
  const toggle = vi.fn();
  list.addEventListener('toggle', toggle);
  const button = page.getByRole('button', { name: 'Home' });
  expect(button.element().getAttribute('aria-expanded')).toBe('false');
  expect(home.items).toEqual([kitchen, garden]);
  const start = top(cabin);
  const belowStart = top(below);
  await userEvent.click(button);
  expect(home.open).toBe(true);
  expect(toggle).toHaveBeenCalledTimes(1);
  await settled();
  const distance = 2 * 54;
  const way = film(() => [top(cabin) - start, top(below) - belowStart], [0, 40, 80, 120]);
  expect(way[0]![0]).toBeCloseTo(0, 0);
  expect(way[1]![0]).toBeGreaterThan(5);
  expect(way[1]![0]).toBeLessThan(way[2]![0]!);
  expect(way[2]![0]).toBeLessThan(distance);
  // The text below stays right behind the last item, all the way.
  for (const [item, text] of way) expect(text).toBeCloseTo(item!, 0);
  await leave();
  await rest();
  expect(top(cabin) - start).toBe(distance);
  expect(top(below) - belowStart).toBe(distance);
  expect(radii(home)).toEqual([16, 4]);
  expect(radii(garden)).toEqual([4, 16]);
  await expectAccessible(list);
  await userEvent.keyboard('{ArrowDown}');
  expect(deepActiveElement()).toBe(action(kitchen));

  // Turn around in the middle, several times.
  for (const open of [false, true, false, true, false]) {
    const [before] = film(() => top(cabin), [60]);
    home.open = open;
    await settled();
    const [now] = film(() => top(cabin), [0]);
    expect(now).toBeCloseTo(before!, 0);
  }
  // The focus was on an item that is gone.
  expect(deepActiveElement()).toBe(action(home));
  await rest();
  expect(top(cabin)).toBe(start);
  expect(top(below)).toBe(belowStart);
  expect(kitchen.getClientRects().length).toBe(0);
  expect(home.shadowRoot!.querySelector('.nested')!.className.trim()).toBe('nested');
  expect(action(kitchen).checkVisibility()).toBe(false);

  list.addEventListener('toggle', (event) => event.preventDefault());
  await userEvent.keyboard('{Enter}');
  expect(home.open).toBe(false);
  await expectAccessible(list);
});

test('expanding works together with autoLayout', async () => {
  const container = await fixture(nested());
  const list = container.querySelector('m3e-list')!;
  const stop = autoLayout(list);
  await frame();
  await frame();
  const [home, , , cabin] = list.items;
  const start = top(cabin!);
  home!.open = true;
  await settled();
  const way = film(() => top(cabin!) - start, [0, 50, 100, 150, 200, 300, 400]);
  expect(way[0]).toBeCloseTo(0, 0);
  expect(way[1]).toBeLessThan(80);
  expect(Math.max(...way)).toBeLessThan(120);
  await rest();
  expect(top(cabin!) - start).toBe(108);
  stop();
});

test('an item with an action of its own has a button for the items inside', async () => {
  const click = vi.fn();
  const list = await fixture<M3eList>(html`
    <m3e-list aria-label="Documents">
      <m3e-list-item interactive @click=${click}>
        Taxes<m3e-list-item slot="items">Receipts</m3e-list-item>
      </m3e-list-item>
    </m3e-list>
  `);
  const item = list.items[0]!;
  await userEvent.click(page.getByRole('button', { name: 'Show items of Taxes' }));
  expect(item.open).toBe(true);
  expect(click).not.toHaveBeenCalled();
  await userEvent.click(page.getByRole('button', { name: 'Taxes', exact: true }));
  expect(click).toHaveBeenCalledTimes(1);
  expect(item.open).toBe(true);
  await expectAccessible(list);
});

test('a selection with items inside is a tree', async () => {
  const container = await fixture(nested('multiple'));
  const list = container.querySelector('m3e-list')!;
  const [home, kitchen, garden, cabin] = list.items;
  expect(page.getByRole('tree').elements()).toEqual([list]);
  const header = page.getByRole('treeitem', { name: 'Home', exact: true }).element();
  expect(header.getAttribute('aria-expanded')).toBe('false');
  expect(header.hasAttribute('aria-selected')).toBe(false);
  await userEvent.tab();
  expect(deepActiveElement()).toBe(header);
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(cabin);
  await userEvent.keyboard('{ArrowUp}{ArrowRight}');
  expect(home!.open).toBe(true);
  await settled();
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(kitchen);
  await userEvent.keyboard('{ArrowDown} ');
  expect(list.selectedItems).toEqual([garden]);
  await expectAccessible(list);
  await userEvent.keyboard('{ArrowLeft}');
  expect(deepActiveElement()).toBe(header);
  await userEvent.keyboard('{ArrowLeft}');
  expect(home!.open).toBe(false);
  await userEvent.keyboard('{Enter}');
  expect(home!.open).toBe(true);
  await userEvent.keyboard(' ');
  expect(home!.open).toBe(false);
  await userEvent.click(page.getByRole('treeitem', { name: 'Home' }));
  expect(home!.open).toBe(true);
});

const tasks = () => html`
  <m3e-list variant="segmented" reorderable aria-label="Tasks" style="width:300px">
    <m3e-list-item>Ferns</m3e-list-item>
    <m3e-list-item>Ferry</m3e-list-item>
    <m3e-list-item>Plumber</m3e-list-item>
    <m3e-list-item>Drill</m3e-list-item>
  </m3e-list>
`;

test('the buttons of an item know its new label', async () => {
  const list = await fixture<M3eList>(tasks());
  const [ferns] = list.items;
  (ferns!.firstChild as Text).data = 'Palms';
  await expect.poll(() => handle(ferns!).getAttribute('aria-label')).toBe('Reorder Palms');
  ferns!.replaceChildren('Ivy');
  await expect.poll(() => handle(ferns!).getAttribute('aria-label')).toBe('Reorder Ivy');
});

test('moves an item by its handle', async () => {
  const list = await fixture<M3eList>(tasks());
  const moves: number[][] = [];
  list.addEventListener('reorder', ({ from, to }) => moves.push([from, to]));
  const [ferns, ferry, plumber] = list.items;
  const start = top(ferns!);
  await dragBy(handle(ferns!), 6, 115, { release: false });
  expect(ferns!.matches(':state(dragged)')).toBe(true);
  expect(top(ferns!) - start).toBeCloseTo(115, 0);
  await wait(400);
  // The others made room. The list itself has not changed.
  expect(top(ferry!)).toBeCloseTo(start, 0);
  expect(top(plumber!)).toBeCloseTo(start + 54, 0);
  expect(labels(list)).toEqual(['Ferns', 'Ferry', 'Plumber', 'Drill']);
  expect(moves).toEqual([]);
  pointer(handle(ferns!), 'pointerup', 0, 0);
  await Promise.resolve();
  await settled();
  const seen = await record(() => top(ferns!) - start, 60);
  expect(Math.abs(seen[0]! - 115)).toBeLessThan(30);
  expect(moves).toEqual([[0, 2]]);
  expect(labels(list)).toEqual(['Ferry', 'Plumber', 'Ferns', 'Drill']);
  await rest();
  await expect.poll(() => ferns!.matches(':state(settling)')).toBe(false);
  expect(list.items.map((item) => top(item) - start)).toEqual([0, 54, 108, 162]);
  for (const item of list.items) {
    expect(item.style.translate).toBe('');
    expect(item.matches(':state(dragged)') || item.matches(':state(settling)')).toBe(false);
  }
  expect(radii(ferry!)).toEqual([16, 4]);
  expect(radii(ferns!)).toEqual([4, 4]);
  await expectAccessible(list);
});

test('a drag that is given up changes nothing', async () => {
  const list = await fixture<M3eList>(tasks());
  const reorder = vi.fn();
  list.addEventListener('reorder', reorder);
  const item = list.items[3]!;
  const start = list.items.map(top);
  await dragBy(handle(item), 0, -120, { release: false });
  item.focus();
  handle(item).focus();
  await userEvent.keyboard('{Escape}');
  pointer(handle(item), 'pointerup', 0, 0);
  await rest();
  expect(reorder).not.toHaveBeenCalled();
  expect(list.items.map(top)).toEqual(start);
  // A list that goes away in the middle.
  await dragBy(handle(item), 0, -120, { release: false });
  const parent = list.parentElement!;
  list.remove();
  parent.append(list);
  await rest();
  expect(list.items.map((i) => i.style.translate)).toEqual(['', '', '', '']);
});

test('moves an item by keyboard', async () => {
  const list = await fixture<M3eList>(tasks());
  const item = list.items[0]!;
  await userEvent.click(page.getByRole('button', { name: 'Reorder Ferns' }));
  await userEvent.keyboard(' ');
  expect(item.matches(':state(dragged)')).toBe(true);
  await userEvent.keyboard('{ArrowDown}{ArrowDown}');
  expect(live(item)).toBe('3 of 4');
  await userEvent.keyboard('{Escape}');
  expect(labels(list)[0]).toBe('Ferns');
  await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
  await settled();
  expect(labels(list)).toEqual(['Ferry', 'Ferns', 'Plumber', 'Drill']);
  await wait(50);
  expect(deepActiveElement()).toBe(handle(item));
  await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
  await settled();
  expect(labels(list)).toEqual(['Ferry', 'Plumber', 'Ferns', 'Drill']);
  await wait(50);
  expect(deepActiveElement()).toBe(handle(item));
  await rest();
});

/** A list whose order comes from an app, which renders in its own way and time. */
async function rendered(
  names: string[],
  { later = (draw: () => void) => draw(), keyed = true, refuse = false } = {},
) {
  let order = names;
  const container = await fixture(html`<div></div>`);
  const { repeat } = await import('lit/directives/repeat.js');
  const item = (name: string) =>
    html`<m3e-list-item interactive supporting-text=${name.length > 5 ? 'Two lines' : ''}
      >${name}</m3e-list-item
    >`;
  const move = (event: ReorderEvent) => {
    event.preventDefault();
    if (refuse) return;
    order = order.toSpliced(event.from, 1).toSpliced(event.to, 0, order[event.from]!);
    later(show);
  };
  const show = () =>
    render(
      html`<m3e-list variant="segmented" reorderable style="width:300px" @reorder=${move}
        >${keyed ? repeat(order, (name) => name, item) : order.map(item)}</m3e-list
      >`,
      container,
    );
  show();
  await settled(container);
  return container.querySelector('m3e-list')!;
}

for (const [name, later] of [
  ['at once', (draw: () => void) => draw()],
  ['in the next frame', (draw: () => void) => requestAnimationFrame(draw)],
  ['much later', (draw: () => void) => setTimeout(draw, 250)],
] as const) {
  test(`nothing goes back to its old place when an app renders ${name}`, async () => {
    const list = await rendered(['Ferns', 'Plumber', 'Drill', 'Ferry'], { later });
    const [ferns, plumber, drill, ferry] = list.items as M3eListItem[];
    const start = top(ferns!);
    const seen: number[][] = [];
    await dragBy(handle(ferns!), 0, 125, { release: false });
    await rest();
    pointer(handle(ferns!), 'pointerup', 0, 0);
    for (const end = performance.now() + 700; performance.now() < end;) {
      await frame();
      seen.push([ferns!, plumber!, drill!, ferry!].map((item) => top(item) - start));
    }
    // 52px for the ones with one line, and 64px for the other.
    expect(labels(list)).toEqual(['Plumber', 'Drill', 'Ferns', 'Ferry']);
    for (const tops of seen) {
      expect(tops[0]).toBeGreaterThan(115);
      [0, 66, 174].forEach((place, i) => expect(tops[i + 1]).toBeCloseTo(place, 0));
    }
    await rest();
    expect(top(ferns!) - start).toBeCloseTo(120, 0);
  });
}

test('an app can keep the order, or write the new one into the same elements', async () => {
  await leave();
  const kept = await rendered(['Ferns', 'Ferry', 'Drill'], { refuse: true });
  const start = kept.items.map(top);
  await dragBy(handle(kept.items[0]!), 0, 60);
  await expect.poll(() => kept.items[1]!.style.translate, { timeout: 2000 }).toBe('');
  await rest();
  expect(kept.items.map(top)).toEqual(start);
  expect(radii(kept.items[0]!)).toEqual([16, 4]);
  kept.remove();

  const later = (draw: () => void) => void setTimeout(draw, 30);
  const list = await rendered(['Ferns', 'Ferry', 'Drill'], { keyed: false, later });
  const [first, second] = list.items;
  first!.focus();
  const at = top(first!);
  await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
  await expect.poll(() => labels(list)).toEqual(['Ferry', 'Ferns', 'Drill']);
  await frame();
  // The texts are where they belong. Nothing has to move.
  expect(list.items.map((item) => top(item) - at)).toEqual([0, 54, 108]);
  expect(document.activeElement).toBe(second);
});

test('moves are announced, also where the items are options', async () => {
  const list = await fixture<M3eList>(tasks());
  list.selection = 'single';
  await settled(list);
  await rest();
  const item = list.items[0]!;
  item.focus();
  await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
  expect(live(item)).toBe('2 of 4');
  await rest();
  expect(labels(list).slice(0, 2)).toEqual(['Ferry', 'Ferns']);
  await expectAccessible(list);
});

/** Twenty items in a box that shows five of them. */
const scroller = (self = false) => html`
  <div style=${self ? '' : 'height:270px;overflow:auto'}>
    <m3e-list
      variant="segmented"
      reorderable
      aria-label="Tasks"
      style=${`width:300px;${self ? 'height:270px;overflow:auto' : ''}`}
    >
      ${Array.from({ length: 20 }, (_, i) => html`<m3e-list-item interactive>${i}</m3e-list-item>`)}
    </m3e-list>
  </div>
`;

for (const self of [false, true]) {
  test(`scrolls by itself and stays there after the drop (${self ? 'the list' : 'around it'})`, async () => {
    const container = await fixture(scroller(self));
    const list = container.querySelector('m3e-list')!;
    const box = self ? list : container;
    const item = list.items[1]!;
    const grip = handle(item);
    // With the focus, as after a press by a real pointer.
    grip.focus();
    await dragBy(grip, 0, 170, { release: false });
    await expect.poll(() => box.scrollTop, { timeout: 5000 }).toBeGreaterThan(250);
    const { left, bottom } = box.getBoundingClientRect();
    pointer(grip, 'pointermove', left + 280, bottom - 130);
    await frame();
    await rest();
    const place = box.scrollTop;
    const shown = top(item);
    pointer(grip, 'pointerup', left + 280, bottom - 130);
    await rest();
    expect(box.scrollTop).toBe(place);
    // It lands where it was let go.
    expect(Math.abs(top(item) - shown)).toBeLessThan(30);
    expect(list.items.indexOf(item)).toBeGreaterThan(5);
    expect(deepActiveElement()).toBe(grip);
  });
}

test('an item that is moved by keyboard stays in view', async () => {
  const container = await fixture(scroller());
  const list = container.querySelector('m3e-list')!;
  const inView = (item: Element) => {
    const [outer, inner] = [container, item].map((el) => el.getBoundingClientRect());
    return inner!.top >= outer!.top - 1 && inner!.bottom <= outer!.bottom + 1;
  };
  const item = list.items[2]!;
  item.focus();
  await userEvent.keyboard(`{Alt>}${'{ArrowDown}'.repeat(9)}{/Alt}`);
  await rest();
  expect(list.items.indexOf(item)).toBe(11);
  expect(inView(item)).toBe(true);
  expect(document.activeElement).toBe(item);
  handle(item).focus();
  await userEvent.keyboard(` ${'{ArrowUp}'.repeat(9)}`);
  await expect.poll(() => inView(item), { timeout: 2000 }).toBe(true);
  await userEvent.keyboard(' ');
  await rest();
  expect(list.items.indexOf(item)).toBe(2);
  expect(inView(item)).toBe(true);
});

test('dividers between the items stay between them', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list reorderable aria-label="Tasks" style="width:300px">
      <m3e-list-item supporting-text="Two lines">Ferns</m3e-list-item>
      <m3e-divider></m3e-divider>
      <m3e-list-item>Ferry</m3e-list-item>
      <m3e-divider></m3e-divider>
      <m3e-list-item>Drill</m3e-list-item>
    </m3e-list>
  `);
  const start = top(list);
  const names = () => [...list.children].map((child) => child.textContent.trim() || '-');
  const [ferns, line] = list.children;
  await dragBy(handle(ferns!), 0, 110, { release: false });
  await rest();
  expect(top(line!) - start).toBeCloseTo(52, 0);
  pointer(handle(ferns!), 'pointerup', 0, 0);
  await rest();
  expect(names()).toEqual(['Ferry', '-', 'Drill', '-', 'Ferns']);
  expect([...list.children].map((child) => Math.round(top(child) - start))).toEqual([
    0, 52, 53, 105, 106,
  ]);
});

test('items can come and go while one is lifted', async () => {
  const list = await fixture<M3eList>(tasks());
  const [ferns, ferry, plumber] = list.items;
  await dragBy(handle(plumber!), 0, 20, { release: false });
  const shown = top(plumber!);
  ferns!.remove();
  await rest();
  expect(top(plumber!)).toBeCloseTo(shown, 0);
  plumber!.remove();
  await settled(list);
  expect(list.hasAttribute('data-reordering')).toBe(false);
  pointer(list, 'pointerup', 0, 0);
  await rest();
  expect(labels(list)).toEqual(['Ferry', 'Drill']);
  expect(ferry!.style.translate).toBe('');
});

test('reorders in a list with autoLayout and from right to left', async () => {
  const container = await fixture(html`<div dir="rtl">${tasks()}</div>`);
  const list = container.querySelector('m3e-list')!;
  const stop = autoLayout(list);
  const start = top(list.items[0]!);
  const item = list.items[0]!;
  expect(handle(item).getBoundingClientRect().left).toBeLessThan(
    list.getBoundingClientRect().left + 60,
  );
  await dragBy(handle(item), 0, 60);
  const way = film(() => top(item) - start, [0, 40, 80, 120, 200]);
  expect(way[0]).toBeCloseTo(60, 0);
  for (const at of way) expect(Math.abs(at - 57)).toBeLessThan(6);
  await rest();
  expect(labels(list).slice(0, 2)).toEqual(['Ferry', 'Ferns']);
  expect(list.items.map((i) => top(i) - start)).toEqual([0, 54, 108, 162]);
  stop();
});

const mail = (onArchive: (event: Event) => void, dir = 'ltr') => html`
  <m3e-list variant="segmented" aria-label="Mail" style="width:400px" dir=${dir}>
    ${['Coast', 'Sourdough'].map(
      (name) => html`
        <m3e-list-item interactive
          >${name}
          <m3e-list-item-action slot="swipe-actions" aria-label="Star"></m3e-list-item-action>
          <m3e-list-item-action slot="swipe-actions" aria-label="Snooze"></m3e-list-item-action>
          <m3e-list-item-action
            slot="swipe-actions"
            aria-label="Archive"
            @click=${onArchive}
          ></m3e-list-item-action>
        </m3e-list-item>
      `,
    )}
  </m3e-list>
`;

for (const dir of ['ltr', 'rtl']) {
  test(`a swipe reveals the actions (${dir})`, async () => {
    const click = vi.fn();
    const reveal = vi.fn();
    const archive = vi.fn();
    const list = await fixture<M3eList>(mail(archive, dir));
    list.addEventListener('click', click);
    list.addEventListener('reveal', reveal);
    const [first, second] = list.items as [M3eListItem, M3eListItem];
    const sign = dir === 'rtl' ? 1 : -1;
    expect(page.getByRole('button', { name: 'Archive' }).elements()).toEqual([]);
    const rest0 = containerOf(first).getBoundingClientRect().left;
    await dragBy(action(first), sign * 100, 0);
    expect(first.revealed).toBe(true);
    expect(reveal).toHaveBeenCalledTimes(1);
    expect(click).not.toHaveBeenCalled();
    await rest();
    // Three buttons of 48px, with 2px between everything.
    expect(containerOf(first).getBoundingClientRect().left - rest0).toBeCloseTo(sign * 150, 0);
    expect(first.swipeActions.map((el) => el.offsetWidth)).toEqual([48, 48, 48]);
    expect(first.swipeActions[0]!.offsetHeight).toBe(first.offsetHeight);
    await expectAccessible(list);
    first.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(first.swipeActions[0]);
    // Only one at a time.
    await dragBy(action(second), sign * 100, 0);
    expect([first.revealed, second.revealed]).toEqual([false, true]);
    second.focus();
    await userEvent.keyboard('{Escape}');
    expect(second.revealed).toBe(false);
    await rest();
    expect(containerOf(second).style.translate).toBe('');
    expect(second.matches(':state(swiped)')).toBe(false);
    // A small move goes back.
    await dragBy(action(first), sign * 30, 0);
    expect(first.revealed).toBe(false);
    // The wrong way does nothing.
    await dragBy(action(first), -sign * 100, 0);
    expect(first.revealed).toBe(false);
    await rest();
    expect(containerOf(first).getBoundingClientRect().left).toBeCloseTo(rest0, 0);
    expect(archive).not.toHaveBeenCalled();
  });
}

test('a full swipe runs the main action', async () => {
  const archive = vi.fn((event: Event) =>
    (event.target as Element).closest('m3e-list-item')!.remove(),
  );
  const list = await fixture<M3eList>(mail(archive));
  const [first, second] = list.items as [M3eListItem, M3eListItem];
  await dragBy(action(first), -260, 0, { release: false });
  await wait(400);
  const [star, , main] = first.swipeActions.map((el) => el.offsetWidth);
  expect(star).toBe(8);
  expect(main).toBeGreaterThan(200);
  pointer(action(first), 'pointerup', 0, 0);
  await wait(700);
  expect(archive).toHaveBeenCalledTimes(1);
  expect(list.items).toEqual([second]);
  // An action that keeps the item: it comes back.
  archive.mockImplementation(() => {});
  await dragBy(action(second), -260, 0);
  await wait(700);
  expect(archive).toHaveBeenCalledTimes(2);
  await rest();
  expect(second.revealed).toBe(false);
  expect(containerOf(second).style.translate).toBe('');
  expect(second.swipeActions.every((el) => !el.classList.contains('sliver'))).toBe(true);
});

test('leaves sideways moves of a finger to the items that can be swiped', async () => {
  const list = await fixture<M3eList>(mail(() => {}));
  const [first] = list.items as [M3eListItem];
  expect(getComputedStyle(containerOf(first)).touchAction).toBe('pan-y pinch-zoom');
  // Without the actions there is nothing to show.
  await dragBy(action(first), -100, 0);
  await rest();
  first.swipeActions.forEach((el) => el.remove());
  await settled(list);
  await rest();
  expect(containerOf(first).style.translate).toBe('');
  expect(getComputedStyle(containerOf(first)).touchAction).toBe('auto');
});

test('an app may take a moment to remove an item after a full swipe', async () => {
  const list = await fixture<M3eList>(
    mail((event) => {
      const item = (event.target as Element).closest('m3e-list-item')!;
      setTimeout(() => item.remove(), 50);
    }),
  );
  const [first] = list.items as [M3eListItem];
  const box = containerOf(first);
  await dragBy(action(first), -260, 0);
  // It never comes back into view.
  let last = 0;
  while (first.isConnected) {
    const { right } = box.getBoundingClientRect();
    expect(right).toBeLessThanOrEqual(last || right);
    last = right;
    await frame();
  }
  expect(last).toBeLessThan(0);
});

test('an open item is a group of filled shapes, also in a standard list', async () => {
  const list = await fixture<M3eList>(html`
    <m3e-list aria-label="Tasks" style="width:300px">
      <m3e-list-item>Pay invoice</m3e-list-item>
      <m3e-list-item>
        Supplies
        <m3e-list-item slot="items">Board</m3e-list-item>
        <m3e-list-item slot="items">Markers</m3e-list-item>
      </m3e-list-item>
    </m3e-list>
  `);
  const [invoice, supplies, board, markers] = list.items as M3eListItem[];
  const color = (item: Element) => getComputedStyle(containerOf(item)).backgroundColor;
  const none = 'rgba(0, 0, 0, 0)';
  expect(color(supplies!)).toBe(none);
  supplies!.open = true;
  await settled(list);
  await rest();
  expect(color(supplies!)).not.toBe(none);
  expect([board!, markers!].map(color)).toEqual([color(supplies!), color(supplies!)]);
  expect(color(invoice!)).toBe(none);
  expect([supplies!, board!, markers!].map(radii)).toEqual([
    [16, 4],
    [4, 4],
    [4, 16],
  ]);
  expect(top(board!) - containerOf(supplies!).getBoundingClientRect().bottom).toBeCloseTo(2, 0);
  supplies!.open = false;
  await settled(list);
  await rest();
  expect(color(supplies!)).toBe(none);
});

test('hidden, removed and added items keep the corners and the tab stop right', async () => {
  const list = await fixture<M3eList>(simple());
  const [inbox, drafts] = list.items;
  list.style.pointerEvents = 'none'; // The mouse may be where an item goes.
  inbox!.hidden = true;
  await frame();
  await rest();
  expect(radii(drafts!)).toEqual([16, 4]);
  expect(action(drafts!).tabIndex).toBe(0);
  inbox!.remove();
  drafts!.remove();
  await frame();
  await rest();
  expect(radii(list.items[0]!)).toEqual([16, 4]);
  expect(action(list.items[0]!).tabIndex).toBe(0);
  const added = document.createElement('m3e-list-item');
  added.textContent = 'Spam';
  added.interactive = true;
  list.append(added);
  await settled();
  await frame();
  expect(added.getAttribute('role')).toBe('listitem');
  expect(radii(added)).toEqual([4, 16]);
  await rest();
  expect(action(added).tabIndex).toBe(-1);
});

test('a fieldset turns items off', async () => {
  const fieldset = await fixture<HTMLFieldSetElement>(
    html`<fieldset disabled>${simple()}</fieldset>`,
  );
  const list = fieldset.querySelector('m3e-list')!;
  expect((action(list.items[0]!) as HTMLButtonElement).disabled).toBe(true);
  fieldset.disabled = false;
  await settled();
  await frame();
  expect((action(list.items[0]!) as HTMLButtonElement).disabled).toBe(false);
  expect(action(list.items[0]!).tabIndex).toBe(0);
});
