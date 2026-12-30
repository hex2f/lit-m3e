import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/divider/divider.js';
import '../src/navigation-drawer/navigation-drawer.js';
import type {
  M3eNavigationDrawer,
  M3eNavigationItem,
} from '../src/navigation-drawer/navigation-drawer.js';
import { film, still } from './film.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

const icon = html`<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 4h16v16H4z" />
</svg>`;

async function drawer({ open = false, variant = nothing as unknown, dir = 'ltr' } = {}) {
  const root = await fixture(html`
    <div dir=${dir} style="display: flex; width: 900px; height: 700px; margin: -8px">
      <m3e-navigation-drawer value="inbox" aria-label="Main" variant=${variant} ?open=${open}>
        <m3e-navigation-section label="Mail">
          <m3e-navigation-item value="inbox" badge="24">${icon}Inbox</m3e-navigation-item>
          <m3e-navigation-item value="sent">${icon}Sent</m3e-navigation-item>
        </m3e-navigation-section>
        <m3e-divider></m3e-divider>
        <m3e-navigation-section label="Labels">
          <m3e-navigation-item value="family">Family</m3e-navigation-item>
        </m3e-navigation-section>
      </m3e-navigation-drawer>
      <main style="flex: 1"><button id="page">Menu</button></main>
    </div>
  `);
  await frame();
  const el = root.querySelector<M3eNavigationDrawer>('m3e-navigation-drawer')!;
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed']) {
    el.addEventListener(type, () => events.push(type));
  }
  return {
    root,
    el,
    events,
    main: root.querySelector<HTMLElement>('main')!,
    button: root.querySelector<HTMLElement>('#page')!,
    items: [...root.querySelectorAll<M3eNavigationItem>('m3e-navigation-item')],
    panel: el.shadowRoot!.querySelector<HTMLElement>('.panel')!,
    dialog: el.shadowRoot!.querySelector('dialog')!,
  };
}

const part = (item: Element, name: string) =>
  item.shadowRoot!.querySelector<HTMLElement>(name)!.getBoundingClientRect();

test('sizes', async () => {
  const { el, items } = await drawer({ open: true });
  expect(el.offsetWidth).toBe(360);
  const left = el.getBoundingClientRect().left;
  const pill = part(items[0]!, '.indicator');
  expect([pill.width, pill.height]).toEqual([336, 56]);
  expect(pill.left - left).toBe(12);
  expect(part(items[0]!, '.glyph').left - left).toBe(28);
  expect(part(items[0]!, '.text').left - part(items[0]!, '.glyph').right).toBe(12);
  // The badge is text, 24px from the end of the indicator.
  expect(pill.right - part(items[0]!, '.count').right).toBeCloseTo(24, 0);
  expect(items[1]!.getBoundingClientRect().top).toBe(items[0]!.getBoundingClientRect().bottom);
});

test('landmark, groups and names', async () => {
  const { el, items, root } = await drawer({ open: true });
  expect(page.getByRole('navigation', { name: 'Main' }).element()).toBe(el);
  expect(page.getByRole('group').elements()).toHaveLength(2);
  expect(page.getByRole('button', { name: /^Inbox\s*24$/ }).element()).toBe(items[0]);
  expect(items[0]!.getAttribute('aria-current')).toBe('page');
  items[0]!.badgeLabel = '24 unread messages';
  await settled(root);
  const name = 'Inbox 24 unread messages';
  expect(page.getByRole('button', { name, exact: true }).element()).toBe(items[0]);
  await expectAccessible(root);
});

test('standard: the page makes room', async () => {
  const { el, main, root, events, items } = await drawer();
  const left = root.getBoundingClientRect().left;
  expect(main.getBoundingClientRect().left).toBeCloseTo(left, 1);
  expect(items[0]!.getClientRects()).toHaveLength(0);
  el.show();
  await settled(root);
  const path = film(() => main.getBoundingClientRect().left - left, [0, 60]);
  expect(path[0]).toBeCloseTo(0, 0);
  expect(path[1]).toBeGreaterThan(20);
  expect(path[1]).toBeLessThan(340);
  await still();
  expect(main.getBoundingClientRect().left - left).toBe(360);
  items[1]!.click();
  expect(el.open).toBe(true);
  el.open = false;
  await still();
  expect(main.getBoundingClientRect().left).toBeCloseTo(left, 1);
  expect(events).toEqual(['open', 'opened', 'close', 'closed']);
});

test('modal: takes the focus and gives it back', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const { el, main, root, button, items, panel, dialog } = await drawer({
      variant: 'modal',
      dir,
    });
    const place = main.getBoundingClientRect().left;
    button.focus();
    el.show();
    await still();
    expect(dialog.matches(':modal')).toBe(true);
    expect(main.getBoundingClientRect().left).toBeCloseTo(place, 1);
    const box = panel.getBoundingClientRect();
    expect(dir === 'rtl' ? innerWidth - box.right : box.left).toBeCloseTo(0, 0);
    expect(el.contains(document.activeElement)).toBe(true);
    if (dir === 'ltr') await expectAccessible(el);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(items[2]);
    await userEvent.keyboard('{Enter}');
    expect(el.value).toBe('family');
    expect(el.open).toBe(false);
    await still();
    expect(document.activeElement).toBe(button);
    expect(dialog.open).toBe(false);
    root.remove();
  }
});

test('modal: turned around in the middle, without a jump', async () => {
  const { el, panel, root, items } = await drawer({ variant: 'modal' });
  el.show();
  await settled(root);
  await wait(90);
  for (let i = 0; i < 4; i++) {
    // Positions are only up to date in a frame.
    await frame();
    const before = panel.getBoundingClientRect().left;
    el.open = !el.open;
    await settled(root);
    expect(Math.abs(panel.getBoundingClientRect().left - before)).toBeLessThan(120);
    await wait(70);
  }
  await still();
  expect(panel.getBoundingClientRect().left).toBeCloseTo(0, 0);
  for (const item of items) {
    const label = item.shadowRoot!.querySelector('.label')!;
    expect(getComputedStyle(label).opacity).toBe('1');
  }
});

test('leaving the page in the middle of a motion', async () => {
  const { el, root, panel } = await drawer({ variant: 'modal' });
  const parent = root.parentElement!;
  el.show();
  await settled(root);
  await wait(60);
  root.remove();
  await wait(50);
  expect(panel.parentElement!.className).toBe('home');
  parent.append(root);
  await settled(root);
  await still();
  // It is still open, so it is there again.
  expect(el.open).toBe(true);
  expect(panel.getBoundingClientRect().width).toBeCloseTo(360, 1);
});
