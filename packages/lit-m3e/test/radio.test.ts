import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/radio/radio.js';
import type { M3eRadio, M3eRadioGroup } from '../src/radio/radio.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { rest } from './selection-helpers.js';

const checked = (root: ParentNode) =>
  [...root.querySelectorAll('m3e-radio')].filter((radio) => radio.checked).map((r) => r.value);

const stops = (root: ParentNode) =>
  [...root.querySelectorAll('m3e-radio[tabindex="0"]')].map((r) => (r as M3eRadio).value);

const group = () =>
  fixture<M3eRadioGroup>(html`
    <m3e-radio-group name="ship-to" value="home" aria-label="Ship to">
      <label><m3e-radio value="home"></m3e-radio> Home</label>
      <label><m3e-radio value="office"></m3e-radio> Office</label>
      <label><m3e-radio value="locker" disabled></m3e-radio> Locker</label>
      <label><m3e-radio value="pickup"></m3e-radio> Pick-up</label>
    </m3e-radio-group>
  `);

test('a group has one choice, one tab stop and names', async () => {
  const el = await group();
  expect(checked(el)).toEqual(['home']);
  expect(stops(el)).toEqual(['home']);
  const office = page.getByRole('radio', { name: 'Office' }).element() as M3eRadio;
  expect(page.getByRole('radiogroup', { name: 'Ship to' }).element()).toBe(el);
  await userEvent.click(office);
  expect(checked(el)).toEqual(['office']);
  expect(el.value).toBe('office');
  await settled();
  expect(stops(el)).toEqual(['office']);
  expect(office.getAttribute('aria-checked')).toBe('true');
  expect([office.getAttribute('aria-posinset'), office.getAttribute('aria-setsize')]).toEqual([
    '2',
    '4',
  ]);
  await expectAccessible(el);
});

test('arrow keys move the choice, skip disabled ones and wrap', async () => {
  const el = await group();
  const events: string[] = [];
  el.addEventListener('change', (e) => events.push((e.target as M3eRadio).value));
  await userEvent.tab();
  expect(document.activeElement).toBe(el.radios[0]);
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(el.radios[3]);
  expect(checked(el)).toEqual(['pickup']);
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{ArrowUp}');
  expect(checked(el)).toEqual(['pickup']);
  expect(events).toEqual(['office', 'pickup', 'home', 'pickup']);
  el.style.direction = 'rtl';
  await userEvent.keyboard('{ArrowRight}');
  expect(checked(el)).toEqual(['office']);
  // A radio button that is on stays on.
  await userEvent.keyboard(' ');
  await userEvent.click(el.radios[1]!);
  expect(checked(el)).toEqual(['office']);
  expect(events).toHaveLength(5);
});

test('without a choice, tab enters at the first and backwards at the last', async () => {
  const root = await fixture(html`
    <div>
      <button>Before</button>
      <m3e-radio-group aria-label="Size">
        <m3e-radio value="s" aria-label="Small"></m3e-radio>
        <m3e-radio value="m" aria-label="Medium"></m3e-radio>
        <m3e-radio value="l" aria-label="Large"></m3e-radio>
      </m3e-radio-group>
      <button>After</button>
    </div>
  `);
  const [before, after] = root.querySelectorAll('button');
  const [small, , large] = root.querySelectorAll('m3e-radio');
  before!.focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(small);
  await userEvent.tab();
  expect(document.activeElement).toBe(after);
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(large);
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(before);
  await userEvent.tab();
  await userEvent.keyboard(' ');
  expect(checked(root)).toEqual(['s']);
});

test('radio buttons with the same name belong together, per form', async () => {
  const root = await fixture(html`
    <div>
      <form>
        <m3e-radio name="tone" value="a" checked aria-label="A"></m3e-radio>
        <m3e-radio name="tone" value="b" aria-label="B"></m3e-radio>
        <m3e-radio name="other" value="c" checked aria-label="C"></m3e-radio>
      </form>
      <m3e-radio name="tone" value="d" checked aria-label="D"></m3e-radio>
    </div>
  `);
  const form = root.querySelector('form')!;
  const [a, b, c, d] = root.querySelectorAll('m3e-radio');
  expect(checked(root)).toEqual(['a', 'c', 'd']);
  b!.checked = true;
  expect(checked(root)).toEqual(['b', 'c', 'd']);
  expect(new URLSearchParams(new FormData(form) as never).toString()).toBe('tone=b&other=c');
  c!.name = 'tone';
  expect(checked(root)).toEqual(['c', 'd']);
  form.append(d!);
  await settled();
  expect(checked(form)).toEqual(['d']);
  a!.remove();
  await settled();
  expect(stops(form)).toEqual(['d']);
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-radio-group name="size" required aria-label="Size">
        <m3e-radio value="s" aria-label="Small"></m3e-radio>
        <m3e-radio value="m" aria-label="Medium"></m3e-radio>
      </m3e-radio-group>
    </form>
  `);
  const el = form.querySelector('m3e-radio-group')!;
  const data = () => [...new FormData(form)].map(([k, v]) => `${k}=${v}`).join('&');
  await settled();
  expect(form.checkValidity()).toBe(false);
  expect(el.checkValidity()).toBe(false);
  expect(el.getAttribute('aria-required')).toBe('true');
  el.value = 'm';
  await settled();
  expect(data()).toBe('size=m');
  expect(form.checkValidity()).toBe(true);
  el.disabled = true;
  await settled();
  expect(data()).toBe('');
  await userEvent.click(el.radios[0]!, { force: true });
  expect(el.value).toBe('m');
  el.disabled = false;
  await settled();
  form.reset();
  await settled();
  expect(el.value).toBe('');
  expect(checked(el)).toEqual([]);
  expect(form.checkValidity()).toBe(false);
});

test('the value of a group waits for the radio button that belongs to it', async () => {
  const form = await fixture<HTMLFormElement>(html`<form></form>`);
  const show = async (value: unknown, values: string[]) => {
    render(
      html`<m3e-radio-group name="g" .value=${value} aria-label="Group">
        ${values.map((v) => html`<m3e-radio value=${v} aria-label=${v}></m3e-radio>`)}
      </m3e-radio-group>`,
      form,
    );
    await settled();
    return [form.querySelector('m3e-radio-group')!.value, ...checked(form)];
  };
  expect(await show('c', ['a', 'b'])).toEqual(['c']);
  expect(await show('c', ['a', 'b', 'c'])).toEqual(['c', 'c']);
  // Lit reuses the elements by place, so that the chosen one gets another value.
  expect(await show('c', ['c', 'a', 'b'])).toEqual(['c', 'c']);
  expect(await show('c', ['x', 'y', 'c', 'z'])).toEqual(['c', 'c']);
  expect(await show('d', ['a', 'd'])).toEqual(['d', 'd']);
  expect(await show(1, ['1', '2'])).toEqual(['1', '1']);
});

test('the form knows the choice at once', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-radio-group name="g" value="a" aria-label="Group">
        <m3e-radio value="a" aria-label="A"></m3e-radio>
        <m3e-radio value="b" aria-label="B"></m3e-radio>
      </m3e-radio-group>
    </form>
  `);
  await settled();
  const el = form.querySelector('m3e-radio-group')!;
  const data = () => new FormData(form).get('g');
  el.value = 'b';
  expect(data()).toBe('b');
  el.radios[0]!.checked = true;
  expect([data(), el.value]).toEqual(['a', 'a']);
  el.radios[0]!.checked = false;
  expect([data(), el.value]).toEqual([null, '']);
  el.radios[1]!.checked = true;
  el.radios[1]!.disabled = true;
  expect(data()).toBe(null);
});

test('cancelling `change` keeps the previous choice', async () => {
  const el = await group();
  el.addEventListener('change', (e) => e.preventDefault());
  await userEvent.click(el.radios[1]!);
  await settled();
  expect(el.value).toBe('home');
  expect(checked(el)).toEqual(['home']);
});

test('the dot grows, and goes at once', async () => {
  const el = await group();
  const scale = (i: number) =>
    Number(getComputedStyle(el.radios[i]!.shadowRoot!.querySelector('.dot')!).scale);
  el.value = 'office';
  await settled();
  expect(scale(0)).toBe(0);
  expect(scale(1)).toBeLessThan(0.5);
  await expect.poll(() => scale(1)).toBeGreaterThan(0);
  for (const value of ['home', 'office', 'home', 'pickup', 'office']) {
    el.value = value;
    await wait(30);
  }
  await rest(600);
  expect([scale(0), scale(1), scale(3)]).toEqual([0, 1, 0]);
  el.value = 'home';
  await frame();
  el.radios[0]!.remove();
  await wait(50);
  expect(el.radios).toHaveLength(3);
});
