import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, test, vi } from 'vitest';
import '../src/divider/divider.js';
import '../src/fab/fab.js';
import '../src/navigation-rail/navigation-rail.js';
import type {
  M3eNavigationItem,
  M3eNavigationRail,
} from '../src/navigation-rail/navigation-rail.js';
import { eventually, film, still } from './film.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

beforeEach(() => {
  // Events from a test have no pointer that could be captured.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
});

const icon = html`<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 4h16v16H4z" />
</svg>`;

async function rail({
  open = false,
  variant = nothing as unknown,
  hides = false,
  dir = 'ltr',
  narrow = false,
  labels = nothing as unknown,
} = {}) {
  const root = await fixture(html`
    <div dir=${dir} style="display: flex; width: 900px; height: 700px; margin: -8px">
      <m3e-navigation-rail
        menu
        value="inbox"
        aria-label="Main"
        variant=${variant}
        labels=${labels}
        ?open=${open}
        ?hide-collapsed=${hides}
        ?narrow=${narrow}
      >
        <m3e-fab slot="fab">${icon}Compose</m3e-fab>
        <m3e-navigation-item value="inbox" badge="12">${icon}Inbox</m3e-navigation-item>
        <m3e-navigation-item value="sent">${icon}Sent</m3e-navigation-item>
        <m3e-navigation-item value="bin">${icon}Bin</m3e-navigation-item>
        <m3e-navigation-section label="Labels">
          <m3e-navigation-item value="family">${icon}Family</m3e-navigation-item>
        </m3e-navigation-section>
      </m3e-navigation-rail>
      <main style="flex: 1"><button id="page">On the page</button></main>
    </div>
  `);
  await frame();
  await frame();
  const el = root.querySelector<M3eNavigationRail>('m3e-navigation-rail')!;
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed', 'change']) {
    el.addEventListener(type, () => events.push(type));
  }
  return {
    root,
    el,
    events,
    main: root.querySelector<HTMLElement>('main')!,
    items: [...root.querySelectorAll<M3eNavigationItem>('m3e-navigation-item')],
    fab: root.querySelector('m3e-fab')!,
    section: root.querySelector<HTMLElement>('m3e-navigation-section')!,
    menu: el.shadowRoot!.querySelector<HTMLElement>('m3e-icon-button')!,
    dialog: el.shadowRoot!.querySelector('dialog')!,
    panel: el.shadowRoot!.querySelector<HTMLElement>('.panel')!,
    sheet: el.shadowRoot!.querySelector<HTMLElement>('.sheet')!,
  };
}

const part = (item: Element, name: string) =>
  item.shadowRoot!.querySelector<HTMLElement>(name)!.getBoundingClientRect();
const shown = (el: Element) => el.getClientRects().length > 0;

const touch = (target: EventTarget, type: string, x: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      isPrimary: true,
      pointerId: 5,
      pointerType: 'touch',
      clientX: x,
      clientY: 300,
    }),
  );

test('sizes while closed', async () => {
  const { el, items, menu, fab } = await rail();
  expect(el.offsetWidth).toBe(96);
  const box = el.getBoundingClientRect();
  expect(menu.getBoundingClientRect().top - box.top).toBe(44);
  expect(menu.offsetWidth).toBe(56);
  expect(menu.getBoundingClientRect().left - box.left).toBe(20);
  expect(fab.getBoundingClientRect().top - menu.getBoundingClientRect().bottom).toBeCloseTo(4, 1);
  expect(fab.offsetWidth).toBe(56);
  expect(items[0]!.offsetHeight).toBe(64);
  expect(items[0]!.offsetWidth).toBe(96);
  const pill = part(items[0]!, '.indicator');
  expect([pill.width, pill.height]).toEqual([56, 32]);
  expect(pill.left - box.left).toBe(20);
  expect(
    items[1]!.getBoundingClientRect().top - items[0]!.getBoundingClientRect().bottom,
  ).toBeCloseTo(4, 1);
});

test('sizes while open', async () => {
  const { el, items, menu, fab, section } = await rail({ open: true });
  expect(el.offsetWidth).toBeGreaterThanOrEqual(220);
  expect(el.offsetWidth).toBeLessThanOrEqual(360);
  const box = el.getBoundingClientRect();
  expect(menu.getBoundingClientRect().left - box.left).toBe(20);
  expect(fab.hasAttribute('extended')).toBe(true);
  const pill = part(items[0]!, '.indicator');
  expect(pill.height).toBe(56);
  expect(pill.left - box.left).toBe(20);
  expect(part(items[0]!, '.glyph').left - pill.left).toBe(16);
  expect(part(items[0]!, '.text').left - part(items[0]!, '.glyph').right).toBeCloseTo(8, 0);
  expect(shown(section)).toBe(true);
});

test('narrow, and without labels', async () => {
  const { el, items } = await rail({ narrow: true, labels: 'hidden' });
  expect(el.offsetWidth).toBe(80);
  const pill = part(items[0]!, '.indicator');
  expect([pill.width, pill.height]).toEqual([56, 56]);
  expect(items[0]!.offsetHeight).toBe(64);
  // The label is still the name.
  expect(page.getByRole('button', { name: /Sent/ }).element()).toBe(items[1]);
  await expectAccessible(el);
});

test('items in the center of the rail, closed and open', async () => {
  const { el, items, root, menu } = await rail();
  el.align = 'center';
  const middle = () => {
    const box = el.getBoundingClientRect();
    const [first, last] = [items[0]!, items[2]!].map((item) => item.getBoundingClientRect());
    return (first!.top + last!.bottom) / 2 - box.top - box.height / 2;
  };
  await eventually(middle).toBeCloseTo(0, 0);
  expect(menu.getBoundingClientRect().top - el.getBoundingClientRect().top).toBeCloseTo(44, 1);
  // Browsers center text for an attribute with this name.
  expect(getComputedStyle(items[0]!).textAlign).toBe('start');
  root.querySelector('m3e-navigation-section')!.remove();
  el.open = true;
  await still();
  await eventually(middle).toBeCloseTo(0, 0);
  // Without room for that they begin below the menu, and scroll.
  el.style.height = '260px';
  await still();
  expect(items[0]!.getBoundingClientRect().top).toBeGreaterThan(
    menu.getBoundingClientRect().bottom,
  );
});

test('landmark, menu button and secondary destinations', async () => {
  const { el, menu, section, items, root } = await rail();
  expect(page.getByRole('navigation', { name: 'Main' }).element()).toBe(el);
  expect(menu.getAttribute('aria-expanded')).toBe('false');
  expect(shown(section)).toBe(false);
  await expectAccessible(root);
  await userEvent.click(menu);
  await still();
  expect(menu.getAttribute('aria-expanded')).toBe('true');
  expect(shown(section)).toBe(true);
  expect(page.getByRole('group', { name: 'Labels' }).element()).toBe(section);
  expect(items[0]!.getAttribute('aria-current')).toBe('page');
  await expectAccessible(root);
});

test('it opens and closes in the page, with events', async () => {
  const { el, menu, events, main, root } = await rail();
  const edge = root.getBoundingClientRect().left;
  menu.click();
  await settled(root);
  const path = film(() => main.getBoundingClientRect().left, [0, 60]);
  await still();
  expect(events).toEqual(['open', 'opened']);
  // The page makes way smoothly.
  const end = edge + el.offsetWidth;
  expect(path[0]).toBeCloseTo(edge + 96, 0);
  expect(path[1]).toBeGreaterThan(edge + 100);
  expect(path[1]).toBeLessThan(end - 4);
  expect(main.getBoundingClientRect().left).toBeCloseTo(end, 0);
  // It stays open when a destination is chosen.
  el.querySelectorAll('m3e-navigation-item')[1]!.click();
  expect(el.open).toBe(true);
  await userEvent.click(menu);
  await still();
  expect(events).toEqual(['open', 'opened', 'change', 'close', 'closed']);
  expect(el.offsetWidth).toBe(96);
  // Focus stays on the button.
  expect(el.shadowRoot!.activeElement).toBe(menu);
});

test('the page can keep it open', async () => {
  const { el, menu } = await rail({ open: true });
  el.addEventListener('close', (event) => event.preventDefault());
  await userEvent.click(menu);
  expect(el.open).toBe(true);
});

test('items change their layout without a jump, also when interrupted', async () => {
  const { el, items, root } = await rail();
  const read = () => {
    const shape = part(items[2]!, '.shape');
    const glyph = part(items[2]!, '.glyph');
    return { width: shape.width, height: shape.height, x: glyph.left, y: glyph.top };
  };
  let before = read();
  for (const open of [true, false, true]) {
    el.open = open;
    await settled(root);
    const after = read();
    for (const key of ['width', 'height', 'x', 'y'] as const) {
      expect(Math.abs(after[key] - before[key])).toBeLessThan(30);
    }
    await wait(70);
    await frame();
    before = read();
  }
  await still();
  expect(part(items[2]!, '.shape').height).toBe(56);
  const link = items[2]!.shadowRoot!.querySelector('.link')!;
  expect(link.querySelectorAll('.ghost')).toHaveLength(0);
  expect(link.getAnimations({ subtree: true })).toHaveLength(0);
});

test('labels never wrap or shrink on the way', async () => {
  const { el, items, root } = await rail();
  for (const open of [true, false]) {
    el.open = open;
    await settled(root);
    const heights = film(() => part(items[1]!, '.text').height, [0, 40, 80, 120, 200]);
    expect(new Set(heights.map(Math.round)).size).toBe(1);
  }
});

test('keys', async () => {
  const { el, items, menu, fab } = await rail({ open: true });
  await userEvent.tab();
  expect(el.shadowRoot!.activeElement).toBe(menu);
  await userEvent.tab();
  expect(document.activeElement).toBe(fab);
  await userEvent.tab();
  expect(document.activeElement).toBe(items[0]);
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
  expect(document.activeElement).toBe(items[3]);
  // The arrow keys go through the menu and the FAB too.
  await userEvent.keyboard('{ArrowDown}');
  expect(el.shadowRoot!.activeElement).toBe(menu);
  await userEvent.keyboard('{ArrowUp}{Home}{ArrowDown}');
  expect(document.activeElement).toBe(fab);
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(el.value).toBe('sent');
  await userEvent.tab();
  expect(document.activeElement).toBe(items[2]);
});

test('modal: over the page, and closed by a choice, Escape or the scrim', async () => {
  const { el, items, events, main, dialog, menu, root, panel } = await rail({ variant: 'modal' });
  const place = main.getBoundingClientRect().left;
  const at = items[0]!.getBoundingClientRect().top;
  menu.focus();
  await userEvent.keyboard('{Enter}');
  await settled(root);
  expect(dialog.matches(':modal')).toBe(true);
  await still();
  expect(main.getBoundingClientRect().left).toBeCloseTo(place, 1);
  expect(panel.getBoundingClientRect().left).toBe(root.getBoundingClientRect().left);
  expect(items[0]!.getBoundingClientRect().top).toBeCloseTo(at, 0);
  // The focus is still on the button, which is in the dialog.
  expect(el.shadowRoot!.activeElement).toBe(menu);
  expect(page.getByRole('dialog', { name: 'Main' }).element()).toBe(dialog);
  await expectAccessible(el);

  items[1]!.click();
  expect(el.open).toBe(false);
  expect(el.value).toBe('sent');
  await settled(root);
  // The page can be used at once.
  expect(dialog.matches(':modal')).toBe(false);
  await still();
  expect(dialog.open).toBe(false);
  expect(dialog.matches(':popover-open')).toBe(false);
  expect(el.offsetWidth).toBe(96);
  expect(events).toEqual(['open', 'opened', 'change', 'close', 'closed']);

  el.show();
  await still();
  await userEvent.keyboard('{Escape}');
  await still();
  expect(el.open).toBe(false);

  el.show();
  await still();
  await userEvent.click(el.shadowRoot!.querySelector('.scrim')!, { position: { x: 700, y: 300 } });
  expect(el.open).toBe(false);
});

test('modal: the dialog has the name of the rail', async () => {
  const { el, root, dialog } = await rail({ variant: 'modal' });
  expect(dialog.ariaLabel).toBe('Main');
  const heading = document.createElement('h2');
  heading.id = 'places';
  heading.textContent = 'Places';
  root.append(heading);
  el.removeAttribute('aria-label');
  el.setAttribute('aria-labelledby', heading.id);
  el.show();
  await settled(root);
  expect(dialog.ariaLabel).toBe('Places');
});

test('modal: turned around in the middle', async () => {
  const { el, sheet, root, items, dialog } = await rail({ variant: 'modal' });
  el.show();
  await settled(root);
  await wait(80);
  for (let i = 0; i < 4; i++) {
    // Positions are only up to date in a frame.
    await frame();
    const before = [sheet, items[1]!].map((each) => each.getBoundingClientRect().left);
    el.toggle();
    await settled(root);
    const after = [sheet, items[1]!].map((each) => each.getBoundingClientRect().left);
    after.forEach((x, k) => expect(Math.abs(x - before[k]!)).toBeLessThan(90));
    await wait(70);
  }
  expect(el.open).toBe(true);
  await still();
  expect(dialog.matches(':modal')).toBe(true);
  expect(sheet.style.translate).toBe('');
  el.open = false;
  await still();
  expect(items[0]!.offsetWidth).toBe(96);
});

test('modal: a swipe to the edge closes it, in both reading directions', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const side = dir === 'rtl' ? -1 : 1;
    const { el, panel, root } = await rail({ variant: 'modal', dir });
    el.show();
    await still();
    const box = panel.getBoundingClientRect();
    const start = side > 0 ? box.right - 20 : box.left + 20;
    touch(panel, 'pointerdown', start);
    touch(window, 'pointermove', start - 20 * side);
    touch(window, 'pointermove', start - 60 * side);
    expect((panel.getBoundingClientRect().left - box.left) * side).toBeCloseTo(-60, 0);
    await wait(120);
    // Not far enough: it goes back.
    touch(window, 'pointerup', start - 60 * side);
    await still();
    expect(el.open).toBe(true);
    expect(panel.getBoundingClientRect().left).toBeCloseTo(box.left, 0);

    touch(panel, 'pointerdown', start);
    touch(window, 'pointermove', start - 20 * side);
    touch(window, 'pointermove', start - 170 * side);
    touch(window, 'pointerup', start - 170 * side);
    expect(el.open).toBe(false);
    await still();
    expect(el.offsetWidth).toBe(96);
    root.remove();
  }
});

test('hidden while closed', async () => {
  const { el, main, root, events, items } = await rail({ hides: true });
  expect(el.offsetWidth).toBe(0);
  expect(shown(items[0]!)).toBe(false);
  expect(main.getBoundingClientRect().left).toBe(root.getBoundingClientRect().left);
  root.querySelector<HTMLElement>('#page')!.focus();
  el.show();
  await still();
  expect(el.offsetWidth).toBeGreaterThanOrEqual(220);
  expect(items[0]!.getAttribute('layout')).toContain('wide');
  el.open = false;
  await still();
  expect(el.offsetWidth).toBe(0);
  expect(events).toEqual(['open', 'opened', 'close', 'closed']);
});

test('hidden and modal', async () => {
  const { el, root, main, items } = await rail({ hides: true, variant: 'modal' });
  const button = root.querySelector<HTMLElement>('#page')!;
  button.focus();
  el.show();
  await still();
  expect(main.getBoundingClientRect().left).toBe(root.getBoundingClientRect().left);
  expect(items[0]!.getBoundingClientRect().left).toBeCloseTo(0, 0);
  await userEvent.keyboard('{Escape}');
  await still();
  expect(document.activeElement).toBe(button);
  expect(shown(items[0]!)).toBe(false);
});

test('an own menu button', async () => {
  const el = await fixture<M3eNavigationRail>(html`
    <m3e-navigation-rail aria-label="Main" style="height: 400px">
      <button slot="menu">Menu</button>
      <m3e-navigation-item>${icon}Home</m3e-navigation-item>
    </m3e-navigation-rail>
  `);
  const button = el.querySelector('button')!;
  await frame();
  expect(button.getAttribute('aria-expanded')).toBe('false');
  button.click();
  await settled(el.parentElement!);
  expect(el.open).toBe(true);
  expect(button.getAttribute('aria-expanded')).toBe('true');
});

test('leaving the page in the middle of a motion', async () => {
  const { el, root, items, dialog, panel } = await rail({ variant: 'modal' });
  const parent = root.parentElement!;
  el.show();
  await settled(root);
  await wait(60);
  root.remove();
  await wait(50);
  expect(dialog.open).toBe(false);
  expect(panel.parentElement!.className).toBe('home');
  el.open = false;
  parent.append(root);
  await settled(root);
  await still();
  expect(el.offsetWidth).toBe(96);
  expect(items[0]!.offsetWidth).toBe(96);
  expect(items[0]!.shadowRoot!.querySelectorAll('.ghost')).toHaveLength(0);
});

test('the arrow of the menu button points to the rail in both reading directions', async () => {
  for (const [dir, scale, turn] of [
    ['ltr', 'none', '180deg'],
    ['rtl', '-1 1', '-180deg'],
  ] as const) {
    const { el } = await rail({ open: true, dir });
    const style = getComputedStyle(el.shadowRoot!.querySelector('.toggle')!);
    expect(style.scale).toBe(scale);
    expect(style.rotate).toBe(turn);
  }
});
