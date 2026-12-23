import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/menu/menu.js';
import type { M3eMenu } from '../src/menu/menu.js';
import '../src/split-button/split-button.js';
import type { M3eSplitButton } from '../src/split-button/split-button.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { rest } from './selection-helpers.js';

// The machine may be busy, and real clicks wait for frames.
vi.setConfig({ testTimeout: 60000 });

const half = (el: Element, name: 'leading' | 'trailing') =>
  el.shadowRoot!.querySelector<HTMLElement>(`.${name}`)!;
const surfaceOf = (el: Element, name: 'leading' | 'trailing') =>
  half(el, name).shadowRoot!.querySelector<HTMLElement>('.surface')!;
const corners = (el: Element) => {
  const s = getComputedStyle(el);
  return [
    s.borderTopLeftRadius,
    s.borderTopRightRadius,
    s.borderBottomRightRadius,
    s.borderBottomLeftRadius,
  ].map(parseFloat);
};

const watch = (menu = true) => html`
  <m3e-split-button menu-label="More watch options">
    <svg slot="icon" viewBox="0 0 24 24"></svg>
    Watch later
    ${
      menu
        ? html`<m3e-menu slot="menu" aria-label="Watch options">
            <m3e-menu-item>Download</m3e-menu-item>
            <m3e-menu-item>Share</m3e-menu-item>
          </m3e-menu>`
        : nothing
    }
  </m3e-split-button>
`;

test('has the measurements of each size', async () => {
  const el = await fixture<M3eSplitButton>(watch(false));
  for (const [size, height, width, inner, icon, start, end] of [
    ['xs', 32, 48, 4, 22, 12, 10],
    ['s', 40, 48, 4, 22, 16, 12],
    ['m', 56, 56, 4, 26, 24, 24],
    ['l', 96, 96, 8, 38, 48, 48],
    ['xl', 136, 136, 12, 50, 64, 64],
  ] as const) {
    el.size = size;
    await settled(el);
    const leading = surfaceOf(el, 'leading');
    const trailing = surfaceOf(el, 'trailing');
    // The corners move there.
    await expect.poll(() => corners(leading)).toEqual([height / 2, inner, inner, height / 2]);
    await expect.poll(() => corners(trailing)).toEqual([inner, height / 2, height / 2, inner]);
    const a = leading.getBoundingClientRect();
    const b = trailing.getBoundingClientRect();
    expect(b.height).toBe(height);
    expect(b.width).toBeCloseTo(width, 1);
    expect(b.left - a.right).toBeCloseTo(2, 1);
    expect(getComputedStyle(leading).paddingLeft).toBe(`${start}px`);
    expect(getComputedStyle(leading).paddingRight).toBe(`${end}px`);
    expect(el.shadowRoot!.querySelector('.chevron svg')!.getBoundingClientRect().width).toBeCloseTo(
      icon,
      1,
    );
  }
});

test('the trailing button opens the menu and becomes round', async () => {
  const el = await fixture<M3eSplitButton>(watch());
  const menu = el.querySelector<M3eMenu>('m3e-menu')!;
  const click = vi.fn();
  el.addEventListener('click', click);
  await userEvent.click(half(el, 'trailing'));
  await settled(el);
  expect(menu.open).toBe(true);
  expect(el.open).toBe(true);
  expect(half(el, 'trailing').getAttribute('aria-expanded')).toBe('true');
  await expect.poll(() => corners(surfaceOf(el, 'trailing'))).toEqual([20, 20, 20, 20]);
  const chevron = getComputedStyle(el.shadowRoot!.querySelector('.chevron')!);
  await expect.poll(() => [chevron.rotate, chevron.translate]).toEqual(['180deg', '0px']);
  // On the start edge of the trailing button, 4px below it.
  const popup = menu.shadowRoot!.querySelector('.popup')!.getBoundingClientRect();
  const button = half(el, 'trailing').getBoundingClientRect();
  expect(popup.left).toBeCloseTo(button.left, 0);
  expect(popup.top - button.bottom).toBeCloseTo(4, 0);

  await userEvent.click(half(el, 'trailing'));
  await settled(el);
  expect(menu.open).toBe(false);
  expect(el.open).toBe(false);
  expect(click).not.toHaveBeenCalled();
});

test('follows a menu that closes on its own', async () => {
  const el = await fixture<M3eSplitButton>(watch());
  const menu = el.querySelector<M3eMenu>('m3e-menu')!;
  half(el, 'trailing').focus();
  await userEvent.keyboard('{Enter}');
  await settled(el);
  await rest(100);
  expect(el.open).toBe(true);
  // A listener can keep it open.
  menu.addEventListener('close', (event) => event.preventDefault(), { once: true });
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  await settled(el);
  expect(el.open).toBe(true);
  menu.addEventListener('close', (event) => event.preventDefault(), { once: true });
  half(el, 'trailing').click();
  await settled(el);
  expect([el.open, menu.open]).toEqual([true, true]);
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  await settled(el);
  await frame();
  expect(el.open).toBe(false);
  expect(half(el, 'trailing').getAttribute('aria-expanded')).toBe('false');
});

test('opens and closes the menu by property', async () => {
  const el = await fixture<M3eSplitButton>(watch());
  const menu = el.querySelector<M3eMenu>('m3e-menu')!;
  el.open = true;
  await settled(el);
  expect(menu.open).toBe(true);
  el.open = false;
  await settled(el);
  expect(menu.open).toBe(false);
});

test('fires events when there is no menu', async () => {
  const el = await fixture<M3eSplitButton>(watch(false));
  const events: string[] = [];
  el.addEventListener('open', () => events.push(`open ${el.open}`));
  el.addEventListener('close', () => events.push('close'));
  half(el, 'trailing').click();
  expect(events).toEqual(['open true']);
  el.addEventListener('close', (event) => event.preventDefault(), { once: true });
  half(el, 'trailing').click();
  expect(el.open).toBe(true);
  half(el, 'trailing').click();
  expect(el.open).toBe(false);
  expect(events).toEqual(['open true', 'close', 'close']);
});

test('the leading button is the click, and submits', async () => {
  const submit = vi.fn((event: SubmitEvent) => {
    event.preventDefault();
    return new FormData(event.target as HTMLFormElement).get('action');
  });
  const form = await fixture(html`
    <form @submit=${submit}>
      <m3e-split-button type="submit" name="action" value="send">Send</m3e-split-button>
    </form>
  `);
  const el = form.querySelector('m3e-split-button')!;
  const click = vi.fn();
  el.addEventListener('click', click);
  await userEvent.click(half(el, 'leading'));
  await wait(20);
  expect(click).toHaveBeenCalledTimes(1);
  expect(submit).toHaveReturnedWith('send');
  half(el, 'trailing').click();
  await wait(20);
  expect(submit).toHaveBeenCalledTimes(1);
  el.disabled = true;
  await settled(form);
  el.click();
  half(el, 'trailing').click();
  await wait(20);
  expect(click).toHaveBeenCalledTimes(1);
  expect(el.open).toBe(true);
});

test('two tab stops, leading first', async () => {
  const wrapper = await fixture(html`<div><button>Before</button>${watch()}</div>`);
  const el = wrapper.querySelector('m3e-split-button')!;
  wrapper.querySelector('button')!.focus();
  await userEvent.keyboard('{Tab}');
  expect(el.shadowRoot!.activeElement).toBe(half(el, 'leading'));
  await userEvent.keyboard('{Tab}');
  expect(el.shadowRoot!.activeElement).toBe(half(el, 'trailing'));
  await userEvent.keyboard(' ');
  await settled(el);
  expect(el.open).toBe(true);
  el.open = false;
  await settled(el);
});

test('only the half under the pointer changes its corners', async () => {
  const el = await fixture<M3eSplitButton>(watch(false));
  await userEvent.hover(half(el, 'leading'));
  await expect.poll(() => corners(surfaceOf(el, 'leading'))).toEqual([20, 12, 12, 20]);
  expect(corners(surfaceOf(el, 'trailing'))).toEqual([4, 20, 20, 4]);
  await userEvent.unhover(half(el, 'leading'));
});

test('is mirrored in a right-to-left page', async () => {
  const el = await fixture(html`<div dir="rtl">${watch(false)}</div>`);
  const split = el.querySelector('m3e-split-button')!;
  expect(corners(surfaceOf(split, 'leading'))).toEqual([4, 20, 20, 4]);
  split.open = true;
  await settled(el);
  const chevron = getComputedStyle(split.shadowRoot!.querySelector('.chevron')!);
  await expect.poll(() => chevron.rotate).toBe('-180deg');
});

test('the chevron goes to the centre with a press', async () => {
  for (const [dir, offset] of [
    ['ltr', '-1px'],
    ['rtl', '1px'],
  ] as const) {
    const wrapper = await fixture(html`<div dir=${dir}>${watch(false)}</div>`);
    const el = wrapper.querySelector('m3e-split-button')!;
    const chevron = getComputedStyle(el.shadowRoot!.querySelector('.chevron')!);
    expect(chevron.translate).toBe(offset);
    const press = (type: string) =>
      surfaceOf(el, 'trailing').dispatchEvent(
        new PointerEvent(type, { bubbles: true, composed: true, pointerId: 1, isPrimary: true }),
      );
    press('pointerdown');
    await expect.poll(() => chevron.translate).toBe('0px');
    expect(chevron.rotate).toBe('0deg');
    press('pointercancel');
    await expect.poll(() => chevron.translate).toBe(offset);
  }
});

test('a label that is wider than the room wraps, and the other half stays whole', async () => {
  const wrapper = await fixture(html`
    <div style="inline-size: 200px">
      <m3e-split-button>Watch all of the episodes later</m3e-split-button>
    </div>
  `);
  const el = wrapper.querySelector('m3e-split-button')!;
  expect(el.offsetWidth).toBe(200);
  expect(half(el, 'trailing').offsetWidth).toBe(48);
  expect(half(el, 'leading').offsetHeight).toBe(52);
  wrapper.style.inlineSize = '400px';
  await expect.poll(() => el.offsetHeight).toBe(40);
});

test('opening and closing in quick succession ends clean', async () => {
  const el = await fixture<M3eSplitButton>(watch());
  for (let i = 0; i < 9; i++) {
    el.open = !el.open;
    await wait(20);
  }
  el.open = false;
  await settled(el);
  await expect.poll(() => corners(surfaceOf(el, 'trailing'))).toEqual([4, 20, 20, 4]);
  await expect
    .poll(() => el.querySelector('m3e-menu')!.shadowRoot!.querySelector(':popover-open'))
    .toBe(null);
  el.open = true;
  await wait(50);
  el.remove();
});

test('the main action has the name of the element, however it is given', async () => {
  const wrapper = await fixture(html`
    <div>
      <span id="there">Later</span><label for="split">Watch</label>
      <m3e-split-button id="split" aria-label="Save"></m3e-split-button>
    </div>
  `);
  const el = wrapper.querySelector('m3e-split-button')!;
  const leading = half(el, 'leading');
  expect(leading.ariaLabel).toBe('Save');
  expect(leading.ariaLabelledByElements).toEqual([wrapper.querySelector('label')]);
  el.setAttribute('aria-labelledby', 'there');
  await settled(wrapper);
  expect(leading.ariaLabelledByElements).toEqual([wrapper.querySelector('span')]);
});

test('names both buttons', async () => {
  const el = await fixture<M3eSplitButton>(watch());
  await expectAccessible(el);
  expect(page.getByRole('button', { name: 'Watch later' }).elements()).toHaveLength(1);
  expect(
    page.getByRole('button', { name: 'More watch options', expanded: false }).elements(),
  ).toHaveLength(1);
  expect(half(el, 'trailing').getAttribute('aria-haspopup')).toBe('menu');
});
