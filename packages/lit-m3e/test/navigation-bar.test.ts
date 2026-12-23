import { html, nothing, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/navigation-bar/navigation-bar.js';
import type { M3eNavigationBar, M3eNavigationItem } from '../src/navigation-bar/navigation-bar.js';
import { eventually, film, still } from './film.js';
import { expectAccessible, fixture, frame, settled } from './helpers.js';

const icon = html`<svg slot="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 4h16v16H4z" />
</svg>`;

const NAMES = ['Home', 'Mail', 'Chat', 'Search'];

async function bar({
  width = 400,
  variant = nothing as unknown,
  value = 'Home' as unknown,
  orientation = nothing as unknown,
  href = false,
} = {}) {
  const el = await fixture<M3eNavigationBar>(html`
    <m3e-navigation-bar
      aria-label="Main"
      value=${value}
      variant=${variant}
      orientation=${orientation}
      style="width: ${width}px"
    >
      ${NAMES.map(
        (name) => html`
          <m3e-navigation-item
            value=${href ? nothing : name}
            href=${href ? `#${name.toLowerCase()}` : nothing}
          >
            ${icon}${name}
          </m3e-navigation-item>
        `,
      )}
    </m3e-navigation-bar>
  `);
  await frame();
  await frame();
  const items = [...el.querySelectorAll<M3eNavigationItem>('m3e-navigation-item')];
  return { el, items };
}

const part = (item: Element, name: string) =>
  item.shadowRoot!.querySelector<HTMLElement>(name)!.getBoundingClientRect();
const middle = ({ left, right }: DOMRect) => (left + right) / 2;

test('sizes of the flexible bar', async () => {
  const { el, items } = await bar();
  expect(el.offsetHeight).toBe(64);
  expect(items.map((item) => item.offsetWidth)).toEqual([100, 100, 100, 100]);
  const first = items[0]!;
  const pill = part(first, '.indicator');
  expect([pill.width, pill.height]).toEqual([56, 32]);
  expect(pill.top - el.getBoundingClientRect().top).toBeCloseTo(6, 1);
  expect(part(first, '.glyph').width).toBe(24);
  expect(middle(part(first, '.glyph'))).toBeCloseTo(middle(pill), 0);
  // The label has 4px to the indicator, and is in the middle.
  expect(part(first, '.text').top - pill.bottom).toBeCloseTo(4, 0);
  expect(middle(part(first, '.text'))).toBeCloseTo(middle(pill), 0);
});

test('in a wide window the labels are beside the icons', async () => {
  const { el, items } = await bar({ width: 700 });
  expect(el.offsetHeight).toBe(64);
  const pill = part(items[0]!, '.indicator');
  expect(pill.height).toBe(40);
  const glyph = part(items[0]!, '.glyph');
  const text = part(items[0]!, '.text');
  expect(glyph.left - pill.left).toBeCloseTo(16, 0);
  expect(text.left - glyph.right).toBeCloseTo(4, 0);
  expect(pill.right - text.right).toBeCloseTo(16, 0);

  // It changes with the width, and with the choice of the page.
  el.style.width = '500px';
  await still();
  expect(part(items[0]!, '.indicator').height).toBe(32);
  el.orientation = 'horizontal';
  await still();
  expect(part(items[0]!, '.indicator').height).toBe(40);
  el.orientation = 'vertical';
  el.style.width = '700px';
  await still();
  expect(part(items[0]!, '.indicator').height).toBe(32);
});

test('beside the icon the current label has another colour than below it', async () => {
  const { el, items } = await bar();
  el.style.setProperty('--md-sys-color-secondary', 'rgb(1, 1, 1)');
  el.style.setProperty('--md-sys-color-on-secondary-container', 'rgb(2, 2, 2)');
  const color = () => getComputedStyle(items[0]!.shadowRoot!.querySelector('.text')!).color;
  await eventually(color).toBe('rgb(1, 1, 1)');
  el.orientation = 'horizontal';
  await eventually(color).toBe('rgb(2, 2, 2)');
});

test('long labels and badges in a wide bar stay inside, and do not cover each other', async () => {
  const el = await fixture<M3eNavigationBar>(html`
    <m3e-navigation-bar aria-label="Main" value="0" style="width: 620px">
      ${['Benachrichtigungen', 'Veranstaltungen', 'Freunde', 'Einstellungen', 'Mehr'].map(
        (name) =>
          html`<m3e-navigation-item badge="999+">${icon}<span>${name}</span></m3e-navigation-item>`,
      )}
    </m3e-navigation-bar>
  `);
  await frame();
  await frame();
  const items = [...el.querySelectorAll('m3e-navigation-item')];
  const box = el.getBoundingClientRect();
  const pills = items.map((item) => part(item, '.pill'));
  expect(pills[0]!.left).toBeGreaterThanOrEqual(box.left);
  expect(pills.at(-1)!.right).toBeLessThanOrEqual(box.right);
  items.forEach((item, i) => {
    const label = item.querySelector('span')!.getBoundingClientRect();
    const badge = [...item.shadowRoot!.querySelectorAll('m3e-badge')]
      .find((each) => each.checkVisibility({ visibilityProperty: true }))!
      .shadowRoot!.querySelector('.badge')!
      .getBoundingClientRect();
    expect(badge.width).toBeGreaterThan(20);
    expect(badge.right).toBeLessThanOrEqual(label.left + 0.5);
    if (i) expect(pills[i]!.left).toBeGreaterThanOrEqual(pills[i - 1]!.right - 0.01);
  });
});

test('the baseline bar', async () => {
  const { el, items } = await bar({ variant: 'baseline', width: 700 });
  expect(el.offsetHeight).toBe(80);
  const pill = part(items[0]!, '.indicator');
  expect([pill.width, pill.height]).toEqual([64, 32]);
  expect(pill.top - el.getBoundingClientRect().top).toBeCloseTo(12, 1);
});

test('landmark, names and the current page', async () => {
  const { el, items } = await bar();
  expect(page.getByRole('navigation', { name: 'Main' }).element()).toBe(el);
  expect(page.getByRole('button', { name: 'Mail' }).element()).toBe(items[1]);
  const current = items.map((item) => item.getAttribute('aria-current'));
  expect(current).toEqual(['page', null, null, null]);
  await expectAccessible(el);
});

test('a badge has a name', async () => {
  const { el, items } = await bar();
  items[1]!.badge = 3;
  items[1]!.badgeLabel = '3 unread messages';
  items[2]!.badge = '';
  await settled();
  // After the label, wherever the badge is on the screen.
  const named = (name: string) => page.getByRole('button', { name, exact: true }).element();
  expect(named('Mail 3 unread messages')).toBe(items[1]);
  expect(named('Chat New notification')).toBe(items[2]);
  // A name of its own hides everything inside of it.
  items[1]!.ariaLabel = 'Work mail';
  await settled();
  expect(named('Work mail')).toBe(items[1]);
  expect(items[1]!.ariaDescription).toBe('3 unread messages');
  items[1]!.href = '#mail';
  await settled();
  expect(items[1]!.ariaDescription).toBe(null);
  expect(items[1]!.shadowRoot!.querySelector('a')!.ariaDescription).toBe('3 unread messages');
  const small = items[2]!.shadowRoot!.querySelector('m3e-badge')!;
  expect(small.shadowRoot!.querySelector<HTMLElement>('.badge')!.offsetWidth).toBe(6);
  await expectAccessible(el);
});

test('a click selects, and the page can refuse', async () => {
  const { el, items } = await bar();
  const events: string[] = [];
  for (const type of ['input', 'change']) {
    el.addEventListener(type, () => events.push(`${type} ${el.value}`));
  }
  await userEvent.click(items[1]!);
  expect(events).toEqual(['input Mail', 'change Mail']);
  expect(items.map((item) => item.selected)).toEqual([false, true, false, false]);
  // The current one again: only a click, for scrolling to the top.
  let clicks = 0;
  items[1]!.addEventListener('click', () => clicks++);
  await userEvent.click(items[1]!);
  expect(events).toHaveLength(2);
  expect(clicks).toBe(1);

  el.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(items[2]!);
  expect(el.value).toBe('Mail');
  expect(items[2]!.selected).toBe(false);
});

test('a link does not go where the page refuses to go', async () => {
  const { el, items } = await bar({ href: true, value: '#home' });
  const { hash } = location;
  el.addEventListener('change', (event) => event.preventDefault());
  items[1]!.click();
  expect(el.value).toBe('#home');
  expect(location.hash).toBe(hash);
});

test('only one item is the current page, also if several lead there', async () => {
  const el = await fixture<M3eNavigationBar>(html`
    <m3e-navigation-bar aria-label="Main" value="/a">
      ${['/a', '/b', '/a'].map((href) => html`<m3e-navigation-item href=${href}>x</m3e-navigation-item>`)}
    </m3e-navigation-bar>
  `);
  const items = [...el.querySelectorAll('m3e-navigation-item')];
  expect(items.map((item) => item.selected)).toEqual([true, false, false]);
  // The page insists on the other one.
  items[2]!.selected = true;
  await settled();
  expect(items.filter((item) => item.selected)).toHaveLength(1);
});

test('without values the current item stays the same when others come and go', async () => {
  const el = await fixture<M3eNavigationBar>(html`
    <m3e-navigation-bar aria-label="Main" value="1">
      ${NAMES.map((name) => html`<m3e-navigation-item>${name}</m3e-navigation-item>`)}
    </m3e-navigation-bar>
  `);
  const current = () => [...el.children].filter((item) => (item as M3eNavigationItem).selected);
  const [item] = current();
  expect(item!.textContent).toBe('Mail');
  el.children[0]!.remove();
  await settled();
  expect(current()).toEqual([item]);
  expect(el.value).toBe('0');
  el.prepend(document.createElement('m3e-navigation-item'));
  await settled();
  await settled();
  expect(current()).toEqual([item]);
});

test('a router can mark the current item, without events', async () => {
  const root = await fixture(html`<div></div>`);
  const paint = async (path: string) => {
    render(
      html`<m3e-navigation-bar aria-label="Main">
        ${['/', '/mail', '/chat'].map(
          (href) =>
            html`<m3e-navigation-item href=${href} .selected=${href === path}>
              ${href}
            </m3e-navigation-item>`,
        )}
      </m3e-navigation-bar>`,
      root,
    );
    await settled(root);
  };
  await paint('/mail');
  const el = root.querySelector('m3e-navigation-bar')!;
  let events = 0;
  el.addEventListener('change', () => events++);
  for (const path of ['/chat', '/', '/mail', '/elsewhere', '/']) {
    await paint(path);
    const items = [...el.querySelectorAll('m3e-navigation-item')];
    const current = items.filter((item) => item.shadowRoot!.querySelector('[aria-current]'));
    expect(current.map((item) => item.href)).toEqual(path === '/elsewhere' ? [] : [path]);
    expect(el.value).toBe(path === '/elsewhere' ? '' : path);
  }
  expect(events).toBe(0);
});

test('value and selected follow each other', async () => {
  const { el, items } = await bar({ value: nothing });
  expect(items.some((item) => item.selected)).toBe(false);
  items[2]!.selected = true;
  await settled();
  expect(el.value).toBe('Chat');
  el.value = 'Mail';
  await settled();
  expect(items.map((item) => item.selected)).toEqual([false, true, false, false]);
  items[1]!.selected = false;
  await settled();
  expect(el.value).toBe('');
});

test('every item is a stop, and Space or Enter presses it', async () => {
  const { el, items } = await bar();
  await userEvent.tab();
  expect(document.activeElement).toBe(items[0]);
  await userEvent.tab();
  expect(document.activeElement).toBe(items[1]);
  await userEvent.keyboard(' ');
  expect(el.value).toBe('Mail');
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  expect(el.value).toBe('Chat');
});

test('links', async () => {
  const { el, items } = await bar({ href: true, value: '#home' });
  const link = (i: number) => items[i]!.shadowRoot!.querySelector('a')!;
  expect(items[0]!.selected).toBe(true);
  expect(link(0).getAttribute('aria-current')).toBe('page');
  expect(items[0]!.hasAttribute('role')).toBe(false);
  expect(page.getByRole('link', { name: 'Mail' }).element()).toBe(link(1));
  await expectAccessible(el);

  // Names and the tab index are for the link inside.
  const name = document.createElement('p');
  name.id = 'elsewhere';
  el.before(name);
  items[3]!.setAttribute('aria-labelledby', name.id);
  items[3]!.setAttribute('aria-describedby', name.id);
  items[3]!.setAttribute('tabindex', '-1');
  await settled();
  expect(link(3).ariaLabelledByElements).toEqual([name]);
  expect(link(3).ariaDescribedByElements).toEqual([name]);
  expect(link(3).getAttribute('tabindex')).toBe('-1');
  expect(items[3]!.hasAttribute('tabindex')).toBe(false);

  // A router takes the click over.
  const seen: string[] = [];
  el.addEventListener('click', (event) => {
    const target = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
    seen.push(target!.hash);
    event.preventDefault();
  });
  items[1]!.focus();
  expect(items[1]!.shadowRoot!.activeElement).toBe(link(1));
  await userEvent.keyboard(' ');
  expect(seen).toEqual(['#mail']);
  expect(el.value).toBe('#mail');
  // In another tab: this page stays where it is.
  link(2).dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, ctrlKey: true }),
  );
  expect(seen).toHaveLength(2);
  expect(el.value).toBe('#mail');
});

test('the indicator grows from the middle, and can turn around', async () => {
  const { items } = await bar();
  const width = (i: number) => part(items[i]!, '.indicator').width;
  items[1]!.click();
  await settled();
  const middles: number[] = [];
  const widths = film(() => {
    middles.push(middle(part(items[1]!, '.indicator')));
    return width(1);
  }, [0, 30, 60]);
  expect(widths[0]).toBe(0);
  expect(widths[2]).toBeGreaterThan(widths[1]!);
  for (const x of middles) expect(x).toBeCloseTo(middles[0]!, 0);
  const before = width(1);
  items[0]!.click();
  await settled();
  expect(Math.abs(width(1) - before)).toBeLessThan(25);
  await still();
  expect(width(0)).toBe(56);
  expect(width(1)).toBe(0);
  expect(items[1]!.shadowRoot!.querySelector('.indicator')!.getAnimations()).toHaveLength(0);
});

test('hides while the page scrolls down', async () => {
  const root = await fixture(html`
    <div style="height: 300px; width: 400px; overflow: auto">
      <div style="height: 2000px">Content</div>
      <m3e-navigation-bar scroll-behavior="hide" aria-label="Main">
        ${NAMES.map((name) => html`<m3e-navigation-item>${icon}${name}</m3e-navigation-item>`)}
      </m3e-navigation-bar>
    </div>
  `);
  await frame();
  const el = root.querySelector('m3e-navigation-bar')!;
  const top = () => el.getBoundingClientRect().top - root.getBoundingClientRect().top;
  expect(top()).toBe(236);
  expect(root.scrollHeight).toBe(2064);
  const arrives = (at: number) => eventually(top).toBeCloseTo(at, 0);
  root.scrollTop = 200;
  await arrives(300);
  root.scrollTop = 120;
  await arrives(236);
  root.scrollTop = 400;
  await arrives(300);
  // Someone who uses the keyboard has to see it.
  el.querySelector('m3e-navigation-item')!.focus({ preventScroll: true });
  await arrives(236);
});

test('items can come later, and the bar can leave in the middle of a motion', async () => {
  const { el, items } = await bar();
  const item = document.createElement('m3e-navigation-item');
  item.value = 'More';
  item.textContent = 'More';
  el.append(item);
  await settled();
  await frame();
  expect(item.offsetWidth).toBe(80);
  item.click();
  expect(el.value).toBe('More');
  el.orientation = 'horizontal';
  await settled();
  await frame();
  const parent = el.parentElement!;
  el.remove();
  parent.append(el);
  await still();
  expect(part(items[0]!, '.pill').height).toBe(40);
  expect(items[0]!.shadowRoot!.querySelectorAll('.ghost')).toHaveLength(0);
  expect(items[0]!.shadowRoot!.querySelector<HTMLElement>('.shape')!.style.inset).toBe('');
});
