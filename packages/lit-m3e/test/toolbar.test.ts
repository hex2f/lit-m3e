import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/button/button.js';
import '../src/button-group/button-group.js';
import '../src/divider/divider.js';
import '../src/fab/fab.js';
import '../src/icon-button/icon-button.js';
import '../src/toolbar/toolbar.js';
import type { M3eToolbar } from '../src/toolbar/toolbar.js';
import type { M3eMenu } from '../src/menu/menu.js';
import { film, still } from './film.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';

const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const box = (el: Element) => el.getBoundingClientRect();
const press = (keys: string) => userEvent.keyboard(keys);
const frames = async (count = 3) => {
  for (let i = 0; i < count; i++) await frame();
};
const picture = html`<svg viewBox="0 0 24 24"></svg>`;
const action = (label: string, onClick?: () => void) =>
  html`<m3e-icon-button variant="standard" aria-label=${label} @click=${onClick ?? nothing}
    >${picture}</m3e-icon-button
  >`;
const fab = html`<m3e-fab slot="fab" aria-label="New"
  ><svg slot="icon" viewBox="0 0 24 24"></svg
></m3e-fab>`;

async function make(template: unknown, style = 'width:600px') {
  const root = await fixture(html`<div style=${style}>${template}</div>`);
  await frames();
  await settled(root);
  return root.querySelector<M3eToolbar>('m3e-toolbar')!;
}

/** The largest change from one picture to the next. */
const jump = (path: number[]) =>
  Math.max(...path.slice(1).map((value, i) => Math.abs(value - path[i]!)));
const times = (to: number) => Array.from({ length: to / 10 + 1 }, (_, i) => i * 10);

const surface = (el: Element) => part(el, '.surface');
const centre = (el: Element) => (box(el).left + box(el).right) / 2;
const hidden = (el: Element) =>
  [...el.querySelectorAll('[data-overflow]')].map(nameOf).filter(Boolean); // Without the lines.
const nameOf = (el: Element) => el.getAttribute('aria-label') ?? el.textContent!.trim();
const focused = () => {
  let active = document.activeElement;
  while (active && !active.getAttribute('aria-label') && active.shadowRoot?.activeElement)
    active = active.shadowRoot.activeElement;
  if (active?.localName === 'm3e-toolbar') active = active.shadowRoot!.activeElement;
  return active ? nameOf(active) : '';
};

// Measures -------------------------------------------------------------------------------------

test('a floating toolbar has the measures of the kit', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Document"
      >${action('Share')} ${action('Comment')} ${action('Download')}</m3e-toolbar
    >`,
  );
  expect(box(el)).toMatchObject({ width: 168, height: 64 });
  expect(box(surface(el)).toJSON()).toEqual(box(el).toJSON());
  expect([...el.children].map((child) => centre(child) - box(el).left)).toEqual([32, 84, 136]);
  expect(getComputedStyle(surface(el)).boxShadow).not.toBe('none');
  el.flat = true;
  await settled();
  expect(getComputedStyle(surface(el)).boxShadow).toBe('none');
  await expectAccessible(el);
});

test('a vertical toolbar has the same measures from top to bottom', async () => {
  const el = await make(
    html`<m3e-toolbar vertical aria-label="Document"
      >${action('Share')} ${action('Comment')} ${action('Download')}</m3e-toolbar
    >`,
  );
  expect(box(el)).toMatchObject({ width: 64, height: 168 });
  expect(el.getAttribute('aria-orientation')).toBe('vertical');
  await expectAccessible(el);
});

test('a docked toolbar spreads its actions on phones and keeps them together on larger ones', async () => {
  const items = html`${action('Share')} ${action('Comment')} ${action('Download')}`;
  const small = await make(
    html`<m3e-toolbar variant="docked" aria-label="Document">${items}</m3e-toolbar>`,
    'width:412px',
  );
  expect(box(small)).toMatchObject({ width: 412, height: 64 });
  expect([...small.children].map((child) => centre(child) - box(small).left)).toEqual([
    40, 206, 372,
  ]);
  const wide = await make(
    html`<m3e-toolbar variant="docked" aria-label="Document">${items}</m3e-toolbar>`,
    'width:900px',
  );
  // 32px between cells of 48px.
  expect([...wide.children].map((child) => centre(child) - box(wide).left)).toEqual([
    370, 450, 530,
  ]);
  expect(getComputedStyle(surface(wide)).boxShadow).toBe('none');
  expect(getComputedStyle(surface(wide)).borderRadius).toBe('0px');
});

test('a docked toolbar can have actions at its edges and one in the middle', async () => {
  const el = await make(
    html`<m3e-toolbar variant="docked" aria-label="Browser">
      <m3e-icon-button slot="leading" aria-label="Back">${picture}</m3e-icon-button>
      <m3e-icon-button slot="leading" aria-label="Forward">${picture}</m3e-icon-button>
      <m3e-icon-button aria-label="Add">${picture}</m3e-icon-button>
      <m3e-icon-button slot="trailing" aria-label="More">${picture}</m3e-icon-button>
    </m3e-toolbar>`,
    'width:700px',
  );
  const at = [...el.children].map((child) => centre(child) - box(el).left);
  // The same 32px between two of them as in the middle.
  expect(at).toEqual([40, 120, 350, 660]);
});

test('colours follow the colour style, also for selected buttons', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Style">
      <m3e-icon-button variant="tonal" toggle selected aria-label="Bold"
        >${picture}</m3e-icon-button
      >
      <m3e-icon-button variant="tonal" toggle aria-label="Italic">${picture}</m3e-icon-button>
    </m3e-toolbar>`,
  );
  const [bold, italic] = [...el.children].map((child) => part(child, '.surface'));
  const role = (name: string) => {
    const probe = document.createElement('i');
    probe.style.color = `var(--md-sys-color-${name})`;
    el.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  };
  const style = document.createElement('style');
  style.textContent = `:root { --md-sys-color-secondary-container: rgb(1, 2, 3);
    --md-sys-color-surface-container: rgb(4, 5, 6); --md-sys-color-primary-container: rgb(7, 8, 9);
    --md-sys-color-on-primary-container: rgb(10, 11, 12); }`;
  document.head.append(style);
  await wait(300);
  expect(getComputedStyle(bold!).backgroundColor).toBe(role('secondary-container'));
  expect(getComputedStyle(italic!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  expect(getComputedStyle(surface(el)).backgroundColor).toBe(role('surface-container'));
  el.color = 'vibrant';
  await wait(400);
  expect(getComputedStyle(bold!).backgroundColor).toBe(role('surface-container'));
  expect(getComputedStyle(italic!).color).toBe(role('on-primary-container'));
  expect(getComputedStyle(surface(el)).backgroundColor).toBe(role('primary-container'));
  style.remove();
});

test('toggle buttons in a group look like those beside it', async () => {
  const toggles = (selected: boolean) =>
    html`<m3e-icon-button toggle variant="tonal" ?selected=${selected} aria-label="A"
        >${picture}</m3e-icon-button
      ><m3e-button toggle variant="tonal" ?selected=${selected}>B</m3e-button>`;
  for (const color of ['standard', 'vibrant'] as const) {
    for (const selected of [false, true]) {
      const el = await make(
        html`<m3e-toolbar color=${color} aria-label="Style"
          >${toggles(selected)}<m3e-button-group selection="multiple" aria-label="Group"
            >${toggles(selected)}</m3e-button-group
          ></m3e-toolbar
        >`,
      );
      await still();
      const look = (button: Element) => {
        const style = getComputedStyle(part(button, '.surface'));
        return [style.backgroundColor, style.color];
      };
      for (const tag of ['m3e-icon-button', 'm3e-button']) {
        const [alone, grouped] = [...el.querySelectorAll(tag)].map(look);
        expect(grouped).toEqual(alone);
      }
    }
  }
});

test('a FAB is 8px beside it', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Note">${action('Draw')} ${action('Record')} ${fab}</m3e-toolbar>`,
  );
  const button = el.querySelector('m3e-fab')!;
  expect(box(button)).toMatchObject({ width: 56, height: 56 });
  expect(box(button).left - box(surface(el)).right).toBe(8);
  expect(box(button).top - box(surface(el)).top).toBe(4);
  expect(box(el).width).toBe(116 + 8 + 56);
  await expectAccessible(el);
});

// Keyboard -------------------------------------------------------------------------------------

test('it is one tab stop, and the arrow keys go through all controls', async () => {
  const el = await make(
    html`<button>Before</button>
      <m3e-toolbar aria-label="Format">
        ${action('Undo')}
        <m3e-icon-button disabled aria-label="Redo">${picture}</m3e-icon-button>
        <m3e-divider vertical></m3e-divider>
        <m3e-button-group selection="single" aria-label="Align">
          <m3e-icon-button aria-label="Left" selected>${picture}</m3e-icon-button>
          <m3e-icon-button aria-label="Right">${picture}</m3e-icon-button>
        </m3e-button-group>
        ${fab}
      </m3e-toolbar>
      <button>After</button>`,
  );
  await expect.element(page.getByRole('toolbar', { name: 'Format' })).toBeVisible();
  el.parentElement!.querySelector('button')!.focus();
  await userEvent.tab();
  expect(focused()).toBe('Undo');
  await press('{ArrowRight}');
  expect(focused()).toBe('Left');
  await press('{ArrowRight}');
  expect(focused()).toBe('Right');
  await press('{ArrowRight}');
  expect(focused()).toBe('New');
  await press('{ArrowRight}');
  expect(focused()).toBe('Undo');
  await press('{End}');
  expect(focused()).toBe('New');
  await press('{ArrowLeft}');
  expect(focused()).toBe('Right');
  await press(' '); // Selecting it makes the group think about its tab stop again.
  await frames();
  await userEvent.tab();
  expect(focused()).toBe('After');
  await userEvent.tab({ shift: true });
  expect(focused()).toBe('Right');
  await press('{Home}');
  await userEvent.tab({ shift: true });
  expect(focused()).toBe('Before');
  await expectAccessible(el);
});

test('the arrow keys follow the direction and the orientation', async () => {
  const items = html`${action('One')} ${action('Two')}`;
  const rtl = await make(
    html`<div dir="rtl"><m3e-toolbar aria-label="A">${items}</m3e-toolbar></div>`,
  );
  (rtl.firstElementChild as HTMLElement).focus();
  await press('{ArrowLeft}');
  expect(focused()).toBe('Two');
  await press('{ArrowDown}');
  expect(focused()).toBe('Two');
  const vertical = await make(html`<m3e-toolbar vertical aria-label="B">${items}</m3e-toolbar>`);
  (vertical.firstElementChild as HTMLElement).focus();
  await press('{ArrowDown}');
  expect(focused()).toBe('Two');
  await press('{ArrowLeft}');
  expect(focused()).toBe('Two');
});

test('a text field keeps its arrow keys until the cursor is at the end', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Reply">
      ${action('Emoji')}<input aria-label="Reply" value="ab" />${action('Send')}
    </m3e-toolbar>`,
  );
  const field = el.querySelector('input')!;
  field.focus();
  field.setSelectionRange(0, 0);
  await press('{ArrowRight}');
  await press('{ArrowRight}');
  expect(focused()).toBe('Reply');
  expect(field.selectionStart).toBe(2);
  await press('{Home}');
  expect(focused()).toBe('Reply');
  field.setSelectionRange(2, 2);
  await press('{ArrowRight}');
  expect(focused()).toBe('Send');
  await press('{ArrowLeft}');
  field.setSelectionRange(0, 0);
  await press('{ArrowLeft}');
  expect(focused()).toBe('Emoji');
});

// Overflow -------------------------------------------------------------------------------------

async function makeWide(width: number, clicks: string[] = []) {
  const click = (name: string) => () => clicks.push(name);
  const el = await make(
    html`<m3e-toolbar aria-label="Format">
      ${action('Undo', click('Undo'))} ${action('Redo', click('Redo'))}
      <m3e-divider vertical></m3e-divider>
      <m3e-icon-button variant="tonal" toggle selected aria-label="Bold"
        >${picture}</m3e-icon-button
      >
      <m3e-icon-button variant="tonal" toggle aria-label="Italic">${picture}</m3e-icon-button>
      ${action('Link', click('Link'))}
      <m3e-button variant="text" @click=${click('Send')}
        ><svg slot="icon" viewBox="0 0 24 24"></svg>Send</m3e-button
      >
    </m3e-toolbar>`,
    `width:${width}px`,
  );
  const resize = async (to: number) => {
    el.parentElement!.style.width = `${to}px`;
    await frames();
    await settled(el.parentElement!);
  };
  return { el, clicks, resize };
}

test('what has no room is in a menu', async () => {
  const { el, clicks, resize } = await makeWide(600);
  expect(hidden(el)).toEqual([]);
  const whole = el.offsetWidth;
  await resize(whole - 1);
  expect(hidden(el)).toEqual(['Send']);
  await resize(230);
  // The line before them goes, too: it would be the last thing in front of the menu.
  expect(hidden(el)).toEqual(['Bold', 'Italic', 'Link', 'Send']);
  await expect.poll(() => box(surface(el)).width).toBeCloseTo(168, 0);
  expect(box(surface(el)).right).toBeLessThanOrEqual(box(el.parentElement!).right);
  const more = page.getByRole('button', { name: 'More' });
  await expect.poll(() => centre(more.element()) - box(el).left).toBeCloseTo(136, 0);
  await expectAccessible(el);

  const openMenu = async () => {
    const menu = part(el, 'm3e-menu');
    const opened = new Promise((resolve) =>
      menu.addEventListener('opened', resolve, { once: true }),
    );
    await userEvent.click(more);
    await opened;
  };
  await openMenu();
  await expect.element(page.getByRole('menuitemcheckbox', { name: 'Bold' })).toBeChecked();
  await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'Italic' }));
  const italic = el.querySelector<HTMLElement & { selected: boolean }>('[aria-label=Italic]')!;
  await expect.poll(() => italic.selected).toBe(true);
  await press('{Escape}');
  await expect.poll(() => part(el, 'm3e-menu').matches(':state(shown)')).toBe(false);
  await openMenu();
  await expect.element(page.getByRole('menuitemcheckbox', { name: 'Italic' })).toBeChecked();
  await userEvent.click(page.getByRole('menuitem', { name: 'Send' }));
  expect(clicks).toEqual(['Send']);
  await expect.poll(() => focused()).toBe('More');

  await resize(600);
  expect(hidden(el)).toEqual([]);
  expect(el.offsetWidth).toBe(whole);
  await expect.poll(() => box(surface(el)).width).toBeCloseTo(whole, 0);
  await expect.poll(() => part(el, '.clip').classList.contains('cut')).toBe(false);
});

test('the focus goes to the menu button when its control leaves', async () => {
  const { el, resize } = await makeWide(600);
  el.querySelector<HTMLElement>('[aria-label=Link]')!.focus();
  await resize(230);
  expect(focused()).toBe('More');
  await press('{ArrowLeft}');
  expect(focused()).toBe('Redo');
});

test('the menu is next to the container, and keeps the toolbar where it is', async () => {
  const { el, to } = await makeScroller(
    { scrollBehavior: 'hide', color: 'vibrant', style: 'max-inline-size: 180px' },
    ['A', 'B', 'C', 'D', 'E'].map((name) => action(name)),
  );
  const more = part(el, '.more');
  const color = () => getComputedStyle(part(more, '.surface')).backgroundColor;
  const rest = color();
  await userEvent.click(more);
  await still();
  const menu = part(el, 'm3e-menu') as M3eMenu;
  expect(menu.color).toBe('standard');
  // On either side, wherever there is room.
  const [bar, popup] = [box(surface(el)), box(part(menu, '.popup'))];
  expect(Math.max(bar.top - popup.bottom, popup.top - bar.bottom)).toBeCloseTo(4, 0);
  expect(color()).not.toBe(rest); // The button looks selected.
  await to(200);
  expect(el.matches(':state(away)')).toBe(false);
  // There is room for everything again, so that the menu goes.
  el.style.maxInlineSize = 'none';
  await expect.poll(() => el.shadowRoot!.querySelector('m3e-menu')).toBe(null);
  expect(focused()).toBe('E');
});

test('the key action is the last one to go into the menu', async () => {
  const { el, resize } = await makeWide(600);
  el.querySelector('[aria-label=Link]')!.id = 'link';
  el.keyAction = 'link';
  await resize(230);
  expect(hidden(el)).not.toContain('Link');
  const link = el.querySelector('[aria-label=Link]')!;
  expect(box(link).right).toBeLessThan(box(part(el, '.more')).left);
  await resize(80);
  expect(hidden(el)).toContain('Link');
});

test.each(['floating', 'docked'] as const)(
  'in a %s toolbar a text field gives way before the actions',
  async (variant) => {
    const el = await make(
      html`<m3e-toolbar variant=${variant} aria-label="Answer"
        >${action('Emoji')}<input aria-label="Reply" />${action('Voice')}<m3e-icon-button
          aria-label="Send"
          >${picture}</m3e-icon-button
        ></m3e-toolbar
      >`,
      'width:500px',
    );
    const field = el.querySelector('input')!;
    const wide = box(field).width;
    const resize = async (width: number) => {
      el.parentElement!.style.width = `${width}px`;
      await frames();
      await still();
      expect(el.parentElement!.scrollWidth).toBe(width);
      return box(field).width;
    };
    expect(await resize(320)).toBeLessThan(wide);
    expect(hidden(el)).toEqual([]);
    expect(await resize(240)).toBeGreaterThanOrEqual(96);
    expect(hidden(el)).toEqual(['Emoji', 'Voice']);
    expect(box(part(el, '.more')).right).toBeLessThan(box(el).right);
    expect(await resize(500)).toBe(wide);
    expect(hidden(el)).toEqual([]);
  },
);

test.each([
  ['a grid', 'display:grid;inline-size:200px'],
  ['a row', 'display:flex;inline-size:200px'],
  ['a block', 'inline-size:200px'],
])('it gives way in %s, and what is in the menu takes no room', async (_, style) => {
  const root = await fixture(
    html`<div style="overflow:auto">
      <div style=${style}>
        <m3e-toolbar aria-label="Document"
          >${['A', 'B', 'C', 'D', 'E', 'F'].map((name) => action(name))}</m3e-toolbar
        >
      </div>
    </div>`,
  );
  const el = root.querySelector<M3eToolbar>('m3e-toolbar')!;
  await expect.poll(() => hidden(el)).toEqual(['C', 'D', 'E', 'F']);
  expect(box(el).width).toBeLessThanOrEqual(200);
  root.style.inlineSize = '200px';
  expect(root.scrollWidth).toBe(200);
});

test('a docked toolbar and a vertical one have a menu, too', async () => {
  const items = ['A', 'B', 'C', 'D', 'E'].map((name) => action(name));
  const docked = await make(
    html`<m3e-toolbar variant="docked" aria-label="Docked">${items}</m3e-toolbar>`,
    'width:200px',
  );
  expect(hidden(docked)).toEqual(['C', 'D', 'E']);
  expect(box(surface(docked)).width).toBe(200);
  docked.parentElement!.style.width = '300px';
  await frames();
  expect(hidden(docked)).toEqual([]);
  const sides = await make(
    html`<m3e-toolbar variant="docked" aria-label="Sides"
      >${items}<m3e-icon-button slot="trailing" aria-label="F"
        >${picture}</m3e-icon-button
      ></m3e-toolbar
    >`,
    'width:250px',
  );
  expect(hidden(sides)).toEqual(['C', 'D', 'E']);
  expect(box(part(sides, '.more')).top).toBe(box(sides.children[0]!).top);
  expect(box(sides).right - box(part(sides, '.more')).right).toBeCloseTo(20, 0);
  const vertical = await make(
    html`<m3e-toolbar vertical aria-label="Vertical">${items}</m3e-toolbar>`,
    'height:200px',
  );
  expect(hidden(vertical)).toEqual(['C', 'D', 'E']);
  expect(box(surface(vertical)).height).toBeLessThanOrEqual(200);
  await expectAccessible(vertical);
});

test('controls can come, go and change at any time', async () => {
  const { el, resize } = await makeWide(600);
  el.querySelector('m3e-button')!.remove();
  await frames();
  const without = el.offsetWidth;
  el.insertAdjacentHTML('beforeend', '<m3e-button variant="text">Send now</m3e-button>');
  await frames();
  expect(el.offsetWidth).toBeGreaterThan(without);
  await resize(without + 10);
  expect(hidden(el)).toContain('Send now');
  el.querySelector('m3e-button')!.hidden = true;
  await frames();
  expect(hidden(el)).not.toContain('Link');
});

test('the container follows its room without a jump', async () => {
  const { el } = await makeWide(420);
  const holder = el.parentElement!;
  const width = () => box(surface(el)).width;
  const before = width();
  // The room gets smaller by 1px. Nothing has to leave, so nothing moves.
  const free = holder.offsetWidth - before;
  expect(free).toBeGreaterThanOrEqual(0);
  holder.style.width = `${holder.offsetWidth - Math.min(1, free)}px`;
  const quiet = await record(width, 80);
  expect(Math.max(...quiet) - Math.min(...quiet)).toBeLessThan(1.01);

  // When something has to leave, the end of the container starts from where it was.
  const right = () => box(surface(el)).right;
  let left = 0;
  for (let room = holder.offsetWidth; room > 220; room -= 10) {
    const [place, count] = [right(), hidden(el).length];
    holder.style.width = `${room}px`;
    await expect.poll(() => part(el, '.bar').offsetWidth).toBeLessThanOrEqual(room);
    await frame();
    await settled(holder);
    if (hidden(el).length > count) {
      left++;
      expect(Math.abs(film(right, [0])[0]! - place)).toBeLessThan(11);
    }
    await still();
  }
  expect(left).toBeGreaterThan(2);
  expect(right() - box(part(el, '.more')).right).toBeCloseTo(12, 0);
});

// Collapse and leave ---------------------------------------------------------------------------

const browser = html`${action('Back')} ${action('Forward')}
  <m3e-icon-button width="wide" aria-label="Add">${picture}</m3e-icon-button>
  ${action('Tabs')} ${action('Menu')}`;

test('it collapses around its most important action and opens again', async () => {
  const el = await make(html`<m3e-toolbar aria-label="Browser">${browser}</m3e-toolbar>`);
  const whole = box(surface(el)).toJSON();
  const add = el.querySelector('[aria-label=Add]')!;
  const place = box(add).left;
  el.collapsed = true;
  await expect.poll(() => box(surface(el)).width).toBeCloseTo(box(add).width + 24, 0);
  expect(centre(surface(el))).toBeCloseTo(centre(add), 0);
  expect(box(add).left).toBe(place);
  expect(el.offsetWidth).toBe(whole.width); // The layout around it stays.
  expect(el.matches(':state(collapsed)')).toBe(true);
  // What is cut off cannot be hit.
  const back = box(el.querySelector('[aria-label=Back]')!);
  expect(el.contains(document.elementFromPoint(back.left + 5, back.top + 5))).toBe(false);
  el.collapsed = false;
  await expect.poll(() => box(surface(el)).width).toBeCloseTo(whole.width, 0);
  await expect.poll(() => part(el, '.clip').classList.contains('cut')).toBe(false);
});

test('the keyboard focus opens a collapsed one for a while', async () => {
  const el = await make(
    html`<button>Before</button><m3e-toolbar collapsed aria-label="Browser">${browser}</m3e-toolbar
      ><button>After</button>`,
  );
  expect(el.matches(':state(collapsed)')).toBe(true);
  el.parentElement!.querySelector('button')!.focus();
  await userEvent.tab();
  await settled();
  expect(focused()).toBe('Back');
  expect(el.matches(':state(collapsed)')).toBe(false);
  await press('{ArrowRight}');
  await settled();
  expect(el.matches(':state(collapsed)')).toBe(false);
  await userEvent.tab();
  await settled();
  expect(focused()).toBe('After');
  expect(el.matches(':state(collapsed)')).toBe(true);
  // A click on the button that is left changes nothing.
  await wait(300);
  await userEvent.click(page.getByRole('button', { name: 'Add' }));
  await settled();
  expect(el.matches(':state(collapsed)')).toBe(true);
});

test('without a filled button the one in the middle is left, or the chosen one', async () => {
  const el = await make(
    html`<m3e-toolbar collapsed aria-label="A"
      >${action('One')} ${action('Two')} ${action('Three')}</m3e-toolbar
    >`,
  );
  const [, two, three] = [...el.children];
  expect(centre(surface(el))).toBeCloseTo(centre(two!), 0);
  expect(box(surface(el)).width).toBeCloseTo(64, 0);
  three!.id = 'three';
  el.keyAction = 'three';
  await expect.poll(() => centre(surface(el))).toBeCloseTo(centre(three!), 0);
});

test('with a FAB the toolbar goes behind it and the FAB grows', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Note">${action('Draw')} ${action('Record')} ${fab}</m3e-toolbar>`,
  );
  const button = el.querySelector('m3e-fab')!;
  const { right, top } = box(button);
  el.collapsed = true;
  await expect.poll(() => box(button).width).toBeCloseTo(80, 0);
  expect(box(button).height).toBeCloseTo(80, 0);
  expect(box(button).right).toBeCloseTo(right, 0);
  expect(box(button).top).toBeCloseTo(top - 12, 0);
  await expect.poll(() => getComputedStyle(part(el, '.bar')).opacity).toBe('0');
  el.collapsed = false;
  await expect.poll(() => box(button).width).toBeCloseTo(56, 0);
  await expect.poll(() => getComputedStyle(part(el, '.bar')).opacity).toBe('1');
});

test('collapsing turns around without a jump', async () => {
  const el = await make(html`<m3e-toolbar aria-label="Browser">${browser}</m3e-toolbar>`);
  const width = () => box(surface(el)).width;
  const whole = width();
  el.collapsed = true;
  await settled();
  const there = film(width, times(60));
  expect(there.at(-1)).toBeLessThan(whole - 60);
  el.collapsed = false;
  await settled();
  const back = film(width, times(400));
  expect(jump([whole, ...there, ...back])).toBeLessThan(40);
  expect(back.at(-1)).toBeCloseTo(whole, 0);
  await still();
  expect(width()).toBeCloseTo(whole, 0);
});

test('exited takes it away and out of reach', async () => {
  const el = await make(
    html`<m3e-toolbar aria-label="Browser">${browser}</m3e-toolbar><button>After</button>`,
  );
  const top = box(surface(el)).top;
  el.exited = true;
  await expect.poll(() => box(surface(el)).top).toBeGreaterThan(top + 64);
  await expect
    .poll(() => el.querySelector('m3e-icon-button')!.checkVisibility({ visibilityProperty: true }))
    .toBe(false);
  (document.activeElement as HTMLElement | null)?.blur();
  el.exited = false;
  await expect.poll(() => box(surface(el)).top).toBeCloseTo(top, 0);
  await userEvent.click(page.getByRole('button', { name: 'Back' }));
});

async function makeScroller(
  { style, ...attributes }: Omit<Partial<M3eToolbar>, 'style'> & { style?: string },
  content: unknown = browser,
) {
  const root = await fixture(
    html`<div
      style="position:relative;transform:translateZ(0);width:400px;height:300px;overflow:clip"
    >
      <div id="scroller" style="height:100%;overflow:auto"><div style="height:2000px"></div></div>
      <m3e-toolbar position="bottom" scroll-target="scroller" aria-label="Browser"
        >${content}</m3e-toolbar
      >
    </div>`,
  );
  const el = root.querySelector('m3e-toolbar')!;
  Object.assign(el, attributes);
  if (style) el.style.cssText = style;
  await settled(root);
  await frames();
  const scroller = root.querySelector('#scroller')!;
  const to = async (top: number) => {
    scroller.scrollTop = top;
    await frames(4);
  };
  return { root, el, to };
}

test('it is placed at the edge with the distance of the guidelines', async () => {
  const { root, el } = await makeScroller({});
  const outer = box(root);
  expect(outer.bottom - box(surface(el)).bottom).toBeCloseTo(16, 0);
  expect(centre(surface(el))).toBeCloseTo(centre(root), 0);
  el.position = 'bottom-end';
  await settled();
  expect(outer.right - box(surface(el)).right).toBeCloseTo(16, 0);
  el.position = 'end';
  el.vertical = true;
  await settled();
  await frames();
  expect(outer.right - box(surface(el)).right).toBeCloseTo(24, 0);
  expect(box(surface(el)).top - outer.top).toBeGreaterThanOrEqual(23.5);
  // It is too long for the window here, too, and stays at the edge.
  for (const position of ['bottom-end', 'bottom-start', 'top-end'] as const) {
    el.position = position;
    await settled();
    await still();
    const { top, bottom } = box(surface(el));
    const [near, far] = [top - outer.top, outer.bottom - bottom];
    expect(position === 'top-end' ? near : far).toBeCloseTo(24, 0);
    expect(position === 'top-end' ? far : near).toBeGreaterThanOrEqual(23.5);
  }
  el.vertical = false;
  el.position = 'start';
  await settled();
  await still();
  expect(box(surface(el)).left - outer.left).toBeCloseTo(16, 0);
  expect(box(surface(el)).top + 32).toBeCloseTo((outer.top + outer.bottom) / 2, 0);
  el.position = 'bottom';
  el.variant = 'docked';
  await settled();
  await frames();
  expect(box(el)).toMatchObject({ width: 400, height: 64 });
  expect(box(el).bottom).toBeCloseTo(outer.bottom, 0);
});

test.each(['floating', 'docked'] as const)(
  'a %s toolbar leaves on the way down',
  async (variant) => {
    const { root, el, to } = await makeScroller({ variant, scrollBehavior: 'hide' });
    const edge = box(root).bottom;
    const top = () => box(part(el, '.bar')).top;
    await to(8);
    expect(el.matches(':state(away)')).toBe(false); // Too little to mean it.
    await to(100);
    expect(el.matches(':state(away)')).toBe(true);
    await expect.poll(top).toBeGreaterThanOrEqual(edge - 0.5);
    await to(95);
    expect(el.matches(':state(away)')).toBe(true);
    await to(70);
    expect(el.matches(':state(away)')).toBe(false);
    await expect.poll(top).toBeLessThan(edge - 60);
    await to(300);
    await to(0);
    expect(el.matches(':state(away)')).toBe(false);
  },
);

test('the keyboard brings it back, and keeps it while it is used', async () => {
  const { el, to } = await makeScroller({ scrollBehavior: 'hide' });
  await to(100);
  expect(el.matches(':state(away)')).toBe(true);
  await userEvent.tab();
  if (!el.contains(document.activeElement)) await userEvent.tab(); // Scrollers can be tab stops.
  expect(focused()).toBe('Back');
  expect(el.matches(':state(away)')).toBe(false);
  await to(200);
  expect(el.matches(':state(away)')).toBe(false);
  (document.activeElement as HTMLElement).blur();
  await to(300);
  expect(el.matches(':state(away)')).toBe(true);
});

test('it collapses on the way down, and the focus opens it', async () => {
  const { el, to } = await makeScroller({ scrollBehavior: 'collapse' });
  await to(100);
  expect(el.matches(':state(collapsed)')).toBe(true);
  expect(el.matches(':state(away)')).toBe(false);
  await userEvent.tab();
  if (!el.contains(document.activeElement)) await userEvent.tab();
  expect(el.matches(':state(collapsed)')).toBe(false);
});

test('leaving turns around without a jump', async () => {
  const { el } = await makeScroller({});
  const top = () => box(surface(el)).top;
  const rest = top();
  el.exited = true;
  await settled();
  const there = film(top, times(60));
  expect(there.at(-1)).toBeGreaterThan(rest + 40);
  el.exited = false;
  await settled();
  const back = film(top, times(500));
  expect(jump([rest, ...there, ...back])).toBeLessThan(30);
  await still();
  expect(top()).toBeCloseTo(rest, 0);
});

test('one that is removed while it is used collapses again', async () => {
  const el = await make(
    html`<button>Before</button><m3e-toolbar collapsed aria-label="A">${browser}</m3e-toolbar>`,
  );
  const parent = el.parentElement!;
  parent.querySelector('button')!.focus();
  await userEvent.tab();
  await settled();
  expect(el.matches(':state(collapsed)')).toBe(false);
  el.remove();
  parent.append(el);
  await settled();
  expect(el.matches(':state(collapsed)')).toBe(true);
});

test('it can be removed and put back at any time', async () => {
  const { root, el, to } = await makeScroller({ scrollBehavior: 'hide' });
  await to(100);
  el.remove();
  await to(200);
  root.append(el);
  await frames();
  expect(el.matches(':state(away)')).toBe(false);
  await to(300);
  expect(el.matches(':state(away)')).toBe(true);
  el.scrollBehavior = 'stay';
  await settled();
  expect(el.matches(':state(away)')).toBe(false);
});
