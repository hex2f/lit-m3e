import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, onTestFinished, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/menu/menu.js';
import type { M3eMenu } from '../src/menu/menu.js';
import type { M3eOption, M3eSelect } from '../src/select/select.js';
import '../src/select/select.js';
import { expectAccessible, fixture, settled, wait } from './helpers.js';
import { holdAt, still } from './overlay-helpers.js';

const part = <T extends HTMLElement = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector<T>(selector)!;
const control = (el: Element) => part(el, '#control');
const menu = (el: Element) => part<M3eMenu>(el, 'm3e-menu');
const popup = (el: Element) => part(menu(el), '.popup');
const text = (el: Element) => control(el).textContent!.trim();
const active = (el: Element) => control(el).ariaActiveDescendantElement;
const box = (el: Element) => el.getBoundingClientRect();
const isOpen = (el: Element) => popup(el).matches(':popover-open');

const phone = (value = '') => html`
  <m3e-select name="phone" label="Phone type" value=${value}>
    <m3e-option value="business">Business</m3e-option>
    <m3e-option value="mobile">Mobile</m3e-option>
    <m3e-option value="home">Home</m3e-option>
  </m3e-select>
`;

const log = (el: M3eSelect) => {
  const events: string[] = [];
  for (const type of ['input', 'change'])
    el.addEventListener(type, () => events.push(`${type}:${el.values.join()}`));
  for (const type of ['open', 'opened', 'close', 'closed'])
    el.addEventListener(type, () => events.push(type));
  return events;
};

test('is a combobox with a list of options', async () => {
  const el = await fixture<M3eSelect>(phone('mobile'));
  await expectAccessible(el);
  const combobox = page.getByRole('combobox', { name: 'Phone type' });
  await expect.element(combobox).toHaveTextContent('Mobile');
  await expect.element(combobox).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(el);
  await wait(400);
  await expect.element(combobox).toHaveAttribute('aria-expanded', 'true');
  await expect.element(page.getByRole('listbox', { name: 'Phone type' })).toBeInTheDocument();
  const option = page.getByRole('option', { name: 'Mobile' });
  await expect.element(option).toHaveAttribute('aria-selected', 'true');
  expect(page.getByRole('option').all()).toHaveLength(3);
  await expectAccessible(el);
});

test('the list is below the field and as wide', async () => {
  const el = await fixture<M3eSelect>(phone());
  await userEvent.click(el);
  await wait(500);
  const field = box(part(el, '.field'));
  const list = box(popup(el));
  expect(list.width).toBeCloseTo(field.width, 1);
  expect(list.left).toBeCloseTo(field.left, 1);
  expect(list.top).toBeCloseTo(field.bottom, 1);
});

test('a click chooses, with events', async () => {
  const el = await fixture<M3eSelect>(phone());
  const events = log(el);
  expect(el.matches(':state(floating)')).toBe(false);
  await userEvent.click(el);
  expect(el.open).toBe(true);
  expect(document.activeElement).toBe(el);
  await userEvent.click(page.getByRole('option', { name: 'Home' }));
  expect(el.value).toBe('home');
  expect(el.open).toBe(false);
  await settled();
  expect(text(el)).toBe('Home');
  expect(document.activeElement).toBe(el);
  await expect.poll(() => isOpen(el)).toBe(false);
  expect(events.filter((type) => type !== 'opened')).toEqual([
    'open',
    'input:home',
    'change:home',
    'close',
    'closed',
  ]);

  // The same choice again is no change.
  await userEvent.click(el);
  await vi.waitFor(() => expect(events.at(-1)).toBe('opened'));
  await userEvent.click(page.getByRole('option', { name: 'Home' }));
  expect(events.filter((type) => type.startsWith('change'))).toHaveLength(1);
});

test('a click on the field closes the list again, and so does one outside', async () => {
  const root = await fixture(html`<div>${phone()}<button style="margin:300px">Out</button></div>`);
  const el = root.querySelector('m3e-select')!;
  await userEvent.click(el);
  await settled();
  await userEvent.click(el);
  expect(el.open).toBe(false);
  await expect.poll(() => isOpen(el)).toBe(false);
  await userEvent.click(el);
  await settled();
  await userEvent.click(root.querySelector('button')!);
  expect(el.open).toBe(false);
});

test('works with the keyboard', async () => {
  const el = await fixture<M3eSelect>(phone());
  const [business, mobile, home] = el.options;
  el.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  expect(el.open).toBe(true);
  expect(active(el)).toBe(business);
  expect(business!.matches(':state(active)')).toBe(true);
  // The focus stays in the field.
  expect(document.activeElement).toBe(el);
  await userEvent.keyboard('{ArrowDown}');
  expect(active(el)).toBe(mobile);
  expect(business!.matches(':state(active)')).toBe(false);
  await userEvent.keyboard('{End}{ArrowDown}');
  expect(active(el)).toBe(home);
  await userEvent.keyboard('{Home}{ArrowUp}');
  expect(active(el)).toBe(business);
  await userEvent.keyboard('{PageDown}');
  expect(active(el)).toBe(home);
  expect(el.value).toBe('');
  await userEvent.keyboard('{Enter}');
  expect(el.value).toBe('home');
  expect(el.open).toBe(false);
  expect(active(el)).toBe(null);

  // Escape keeps the value.
  await userEvent.keyboard(' ');
  await settled();
  expect(active(el)).toBe(home);
  await userEvent.keyboard('{ArrowUp}{Escape}');
  await expect.poll(() => el.open).toBe(false);
  expect(el.value).toBe('home');

  // Tab takes the option and goes on.
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  await userEvent.keyboard('{Home}{Tab}');
  expect(el.value).toBe('business');
  expect(el.open).toBe(false);
});

test('typing finds an option', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="State">
      <m3e-option value="ny">New York</m3e-option>
      <m3e-option value="nc">North Carolina</m3e-option>
      <m3e-option value="nd">North Dakota</m3e-option>
      <m3e-option value="wa">Washington</m3e-option>
    </m3e-select>
  `);
  const [ny, nc, nd, wa] = el.options;
  el.focus();
  await userEvent.keyboard('w');
  await settled();
  expect(el.open).toBe(true);
  expect(active(el)).toBe(wa);
  await wait(750);
  await userEvent.keyboard('north d');
  expect(active(el)).toBe(nd);
  await wait(750);
  await userEvent.keyboard('n');
  expect(active(el)).toBe(ny);
  await userEvent.keyboard('n');
  expect(active(el)).toBe(nc);
});

test('disabled options can be reached, but not chosen', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Delivery">
      <m3e-option disabled>Courier</m3e-option>
      <m3e-option>Post</m3e-option>
    </m3e-select>
  `);
  el.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  expect(active(el)).toBe(el.options[0]);
  await userEvent.keyboard('{Enter}');
  expect(el.values).toEqual([]);
  expect(el.open).toBe(true);
  el.options[0]!.click();
  expect(el.values).toEqual([]);
  // Without a value, the label counts.
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(el.value).toBe('Post');
});

test('a change can be cancelled', async () => {
  const el = await fixture<M3eSelect>(phone('home'));
  el.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(el);
  await userEvent.click(page.getByRole('option', { name: 'Mobile' }));
  expect(el.value).toBe('home');
  await settled();
  expect(text(el)).toBe('Home');
  expect(el.selectedOptions.map((option) => option.value)).toEqual(['home']);
});

test('the value and the options stay in step', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Size">
      <m3e-option value="s">Small</m3e-option>
      <m3e-option value="m" selected>Medium</m3e-option>
    </m3e-select>
  `);
  const [small, medium] = el.options;
  const events = log(el);
  expect(el.value).toBe('m');
  el.value = 's';
  await settled();
  expect([small!.selected, medium!.selected]).toEqual([true, false]);
  expect(text(el)).toBe('Small');
  medium!.selected = true;
  expect(el.value).toBe('m');
  await settled();
  expect([small!.selected, medium!.selected]).toEqual([false, true]);
  medium!.selected = false;
  expect(el.value).toBe('');
  medium!.selected = true;
  await settled();
  medium!.textContent = 'Middle';
  await wait(20);
  expect(text(el)).toBe('Middle');
  expect(events).toEqual([]);
});

test('an option without a value takes the choice back', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Size">
      <m3e-option value="">None</m3e-option>
      <m3e-option value="s">Small</m3e-option>
    </m3e-select>
  `);
  const [none, small] = el.options;
  const shown = () => part(el, '#control').textContent!.trim();
  const state = async () => {
    await settled(el);
    return [el.values, shown(), none!.selected, small!.selected];
  };
  expect(await state()).toEqual([[], '', true, false]);
  el.value = 's';
  expect(await state()).toEqual([['s'], 'Small', false, true]);
  el.open = true;
  await settled(el);
  none!.click();
  expect(await state()).toEqual([[], '', true, false]);
  small!.selected = true;
  expect(await state()).toEqual([['s'], 'Small', false, true]);
  none!.selected = true;
  expect(await state()).toEqual([[], '', true, false]);
  el.multiple = true;
  el.values = ['s'];
  el.open = true;
  await settled(el);
  none!.click();
  expect(await state()).toEqual([[], '', true, false]);
});

test('the value can be a number, or missing', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Floor">
      <m3e-option value="0">Ground</m3e-option>
      <m3e-option value="1">First</m3e-option>
    </m3e-select>
  `);
  for (const [value, shown] of [
    [0, 'Ground'],
    [undefined, ''],
    [1, 'First'],
    [null, ''],
  ] as const) {
    el.value = value as unknown as string;
    await settled(el);
    expect(text(el)).toBe(shown);
  }
});

test('options can arrive after the value', async () => {
  const el = await fixture<M3eSelect>(html`<m3e-select label="Size" value="l"></m3e-select>`);
  expect(el.value).toBe('l');
  render(
    html`<m3e-option value="s">Small</m3e-option><m3e-option value="l">Large</m3e-option>`,
    el,
  );
  await wait(20);
  expect(text(el)).toBe('Large');
  expect(el.options[1]!.selected).toBe(true);
  el.replaceChildren();
  await wait(20);
  expect(el.value).toBe('l');
  expect(text(el)).toBe('Large');
});

test('several choices keep the list open', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Toppings" multiple>
      <m3e-option>Mushrooms</m3e-option>
      <m3e-option selected>Olives</m3e-option>
      <m3e-option>Onions</m3e-option>
    </m3e-select>
  `);
  await userEvent.click(el);
  await wait(400);
  await expectAccessible(el);
  expect(menu(el).getAttribute('aria-multiselectable')).toBe('true');
  await userEvent.click(page.getByRole('option', { name: 'Mushrooms' }));
  expect(el.open).toBe(true);
  expect(el.values).toEqual(['Olives', 'Mushrooms']);
  await settled();
  expect(text(el)).toBe('Olives, Mushrooms');
  await userEvent.click(page.getByRole('option', { name: 'Olives' }));
  expect(el.values).toEqual(['Mushrooms']);
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(el.values).toEqual(['Mushrooms', 'Onions']);
  await userEvent.keyboard('{Escape}');
  await expect.poll(() => el.open).toBe(false);
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      ${phone('mobile')}
      <m3e-select name="extra" label="Extras" multiple>
        <m3e-option value="milk" selected>Oat milk</m3e-option>
        <m3e-option value="shot">Extra shot</m3e-option>
      </m3e-select>
    </form>
  `);
  const [one, more] = form.querySelectorAll('m3e-select');
  const data = () => [...new FormData(form)].map((entry) => entry.join('='));
  expect(data()).toEqual(['phone=mobile', 'extra=milk']);
  one!.value = 'home';
  more!.values = ['shot', 'milk'];
  expect(data()).toEqual(['phone=home', 'extra=shot', 'extra=milk']);
  more!.values = [];
  expect(data()).toEqual(['phone=home']);
  form.reset();
  expect(data()).toEqual(['phone=mobile', 'extra=milk']);
  more!.formStateRestoreCallback('["shot"]', 'restore');
  one!.formStateRestoreCallback('Business', 'autocomplete');
  expect(data()).toEqual(['phone=business', 'extra=shot']);
});

test('shows that a choice is missing', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-select label="Size" required>
        <m3e-option value="s">Small</m3e-option>
      </m3e-select>
      <m3e-button type="submit">Send</m3e-button>
    </form>
  `);
  let submits = 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits++;
  });
  const el = form.querySelector('m3e-select')!;
  expect(el.validity.valueMissing).toBe(true);
  await userEvent.click(form.querySelector('m3e-button')!);
  await wait(400);
  await settled();
  expect(document.activeElement).toBe(el);
  expect(el.open).toBe(false);
  expect(part(el, '#message').textContent!.trim()).toBe(el.validationMessage);
  await expectAccessible(form);
  await userEvent.keyboard('{Enter}');
  await settled();
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(el.value).toBe('s');
  expect(part(el, '#message').textContent!.trim()).toBe('');
  await userEvent.click(form.querySelector('m3e-button')!);
  await wait(20);
  expect(submits).toBe(1);
});

test('can be cleared', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Reminder" clearable value="10">
      <m3e-option value="10">10 minutes</m3e-option>
    </m3e-select>
  `);
  const events = log(el);
  el.focus();
  await wait(200);
  await expectAccessible(el);
  await userEvent.click(part(el, '.clear'));
  expect(el.value).toBe('');
  expect(el.open).toBe(false);
  expect(events).toEqual(['input:', 'change:']);
  await vi.waitFor(() => expect(getComputedStyle(part(el, '.clear')).visibility).toBe('hidden'));
});

test('disabled and read-only fields do not open', async () => {
  const root = await fixture(html`
    <div>
      <m3e-select label="A" value="x" disabled><m3e-option>x</m3e-option></m3e-select>
      <m3e-select label="B" value="x" readonly><m3e-option>x</m3e-option></m3e-select>
    </div>
  `);
  await expectAccessible(root);
  const [off, fixed] = root.querySelectorAll('m3e-select');
  part(off!, '.field').click();
  expect(off!.open).toBe(false);
  off!.focus();
  expect(document.activeElement).not.toBe(off);
  await userEvent.click(fixed!);
  await userEvent.keyboard('{ArrowDown}');
  expect(fixed!.open).toBe(false);
  expect(document.activeElement).toBe(fixed);
});

test('a long list scrolls to the choice', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Year" value="1990">
      ${Array.from({ length: 40 }, (_, i) => html`<m3e-option>${1980 + i}</m3e-option>`)}
    </m3e-select>
  `);
  await userEvent.click(el);
  await still();
  const list = box(popup(el));
  expect(list.height).toBe(292);
  const chosen = () => box(el.selectedOptions[0] as M3eOption);
  expect(chosen().top).toBeGreaterThan(list.top);
  expect(chosen().bottom).toBeLessThan(list.bottom);
  await userEvent.keyboard('{End}');
  expect(box(el.options.at(-1)!).bottom).toBeLessThanOrEqual(list.bottom);
});

test('groups have names', async () => {
  const el = await fixture<M3eSelect>(html`
    <m3e-select label="Time zone">
      <m3e-menu-group label="Europe"><m3e-option>Lisbon</m3e-option></m3e-menu-group>
      <m3e-menu-group label="Asia"><m3e-option>Seoul</m3e-option></m3e-menu-group>
    </m3e-select>
  `);
  await userEvent.click(el);
  await wait(400);
  await expectAccessible(el);
  await expect.element(page.getByRole('group', { name: 'Asia' })).toBeVisible();
  // Gaps do not fit in the list of a field.
  expect(el.querySelector('m3e-menu-group')!.matches(':state(divided)')).toBe(true);
  await userEvent.keyboard('{End}{Enter}');
  expect(el.value).toBe('Seoul');
});

test('mirrors for languages from right to left', async () => {
  document.documentElement.dir = 'rtl';
  onTestFinished(() => document.documentElement.removeAttribute('dir'));
  const el = await fixture<M3eSelect>(phone('home'));
  const field = box(part(el, '.field'));
  expect(box(part(el, '.arrow')).left - field.left).toBeCloseTo(16, 1);
  expect(field.right - box(part(el, '.label')).right).toBeCloseTo(16, 1);
  await userEvent.click(el);
  await wait(500);
  expect(box(popup(el)).right).toBeCloseTo(field.right, 1);
});

test('the list turns around in the middle of its motion', async () => {
  const el = await fixture<M3eSelect>(phone());
  const opacity = () => Number(getComputedStyle(popup(el)).opacity);
  el.open = true;
  await settled();
  holdAt(popup(el), 60);
  const before = opacity();
  expect(before).toBeLessThan(1);
  el.open = false;
  await el.updateComplete;
  await menu(el).updateComplete;
  const motions = holdAt(popup(el), 0);
  expect(Math.abs(opacity() - before)).toBeLessThan(0.1);
  for (const motion of motions) motion.play();
  el.open = true;
  await settled();
  await vi.waitFor(() => expect(popup(el).getAnimations({ subtree: true })).toEqual([]));
  expect(isOpen(el)).toBe(true);
  expect(opacity()).toBe(1);
});

test('can be removed while the list opens', async () => {
  const el = await fixture<M3eSelect>(phone());
  const parent = el.parentElement!;
  el.open = true;
  await settled();
  el.remove();
  expect(el.open).toBe(false);
  parent.append(el);
  await wait(50);
  expect(isOpen(el)).toBe(false);
  await userEvent.click(el);
  await wait(500);
  expect(isOpen(el)).toBe(true);
});
