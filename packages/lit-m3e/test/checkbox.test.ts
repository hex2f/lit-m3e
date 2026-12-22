import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/checkbox/checkbox.js';
import '../src/radio/radio.js';
import '../src/slider/slider.js';
import '../src/switch/switch.js';
import type { M3eCheckbox } from '../src/checkbox/checkbox.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { rest, watch } from './selection-helpers.js';

const mark = (el: M3eCheckbox) => el.shadowRoot!.querySelector<HTMLElement>('.mark')!;

/** Height of the visible mark, from its clip path. */
const markHeight = (el: M3eCheckbox) => {
  const numbers = getComputedStyle(mark(el))
    .clipPath.match(/-?[\d.]+(?=px)/g)!
    .map(Number);
  const ys = numbers.filter((_, i) => i % 2 === 1);
  return Math.max(...ys) - Math.min(...ys);
};

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['input', 'change', 'click']) {
    el.addEventListener(type, () => events.push(`${type}:${(el as M3eCheckbox).checked}`));
  }
  return events;
};

test('toggles by click and by space, with the events of a native checkbox', async () => {
  const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
  const events = log(el);
  await userEvent.click(el);
  expect(el.checked).toBe(true);
  expect(events).toEqual(['input:true', 'change:true', 'click:true']);
  await settled();
  expect(el.getAttribute('aria-checked')).toBe('true');
  await userEvent.keyboard(' ');
  expect(el.checked).toBe(false);
  await userEvent.keyboard('{Enter}');
  expect(el.checked).toBe(false);
  await settled();
  expect(el.getAttribute('aria-checked')).toBe('false');
  await expectAccessible(el);
});

test('sets no events off when a script changes it', async () => {
  const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
  const events = log(el);
  el.checked = true;
  await settled();
  expect(events).toEqual([]);
});

test('cancelling `change` keeps the state', async () => {
  const el = await fixture<M3eCheckbox>(
    html`<m3e-checkbox indeterminate aria-label="Olives"></m3e-checkbox>`,
  );
  el.addEventListener('change', (e) => e.preventDefault());
  await userEvent.click(el);
  expect(el.checked).toBe(false);
  expect(el.indeterminate).toBe(true);
});

test('a click on an indeterminate checkbox checks it', async () => {
  const el = await fixture<M3eCheckbox>(
    html`<m3e-checkbox indeterminate aria-label="Additions"></m3e-checkbox>`,
  );
  expect(el.getAttribute('aria-checked')).toBe('mixed');
  await userEvent.click(el);
  await settled();
  expect(el.checked).toBe(true);
  expect(el.indeterminate).toBe(false);
  expect(el.getAttribute('aria-checked')).toBe('true');
});

test('a label names it and passes clicks on', async () => {
  const root = await fixture(
    html`<div>
      <label id="a"><m3e-checkbox></m3e-checkbox> Pickles</label>
      <label id="b" for="tomato">Tomato</label><m3e-checkbox id="tomato"></m3e-checkbox>
    </div>`,
  );
  const [pickles, tomato] = root.querySelectorAll('m3e-checkbox');
  expect(page.getByRole('checkbox', { name: 'Pickles' }).element()).toBe(pickles);
  expect(page.getByRole('checkbox', { name: 'Tomato' }).element()).toBe(tomato);
  const box = root.querySelector('#a')!.getBoundingClientRect();
  await userEvent.click(root.querySelector('#a')!, {
    position: { x: box.width - 5, y: box.height / 2 },
  });
  expect(pickles!.checked).toBe(true);
  await userEvent.click(root.querySelector('#b')!);
  expect(tomato!.checked).toBe(true);
  await userEvent.click(pickles!);
  expect(pickles!.checked).toBe(false);
  pickles!.click();
  pickles!.click();
  pickles!.click();
  expect(pickles!.checked).toBe(true);
  await expectAccessible(root);
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-checkbox name="topping" value="olives" checked aria-label="Olives"></m3e-checkbox>
      <m3e-checkbox name="topping" value="basil" aria-label="Basil"></m3e-checkbox>
      <m3e-checkbox name="terms" required aria-label="Terms"></m3e-checkbox>
    </form>
  `);
  const [olives, basil, terms] = form.querySelectorAll('m3e-checkbox');
  const data = () => [...new FormData(form)].map(([k, v]) => `${k}=${v}`).join('&');
  expect(data()).toBe('topping=olives');
  expect(form.checkValidity()).toBe(false);
  expect(terms!.validity.valueMissing).toBe(true);
  expect(terms!.validationMessage).not.toBe('');
  terms!.checked = true;
  basil!.checked = true;
  expect(form.checkValidity()).toBe(true);
  expect(data()).toBe('topping=olives&topping=basil&terms=on');
  form.reset();
  expect(data()).toBe('topping=olives');
  expect(olives!.checked).toBe(true);
  basil!.formStateRestoreCallback('off indeterminate');
  expect(basil!.checked).toBe(false);
  expect(basil!.indeterminate).toBe(true);
  form.reset();
  expect(basil!.indeterminate).toBe(false);
});

test('does nothing while disabled', async () => {
  const root = await fixture(
    html`<div>
      <m3e-checkbox disabled aria-label="Olives"></m3e-checkbox>
      <fieldset disabled><m3e-checkbox aria-label="Basil"></m3e-checkbox></fieldset>
    </div>`,
  );
  for (const el of root.querySelectorAll('m3e-checkbox')) {
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(el.getAttribute('aria-disabled')).toBe('true');
    el.click();
    await userEvent.click(el, { force: true });
    expect(el.checked).toBe(false);
  }
  root.querySelector('m3e-checkbox')!.disabled = false;
  await settled();
  expect(root.querySelector('m3e-checkbox')!.getAttribute('tabindex')).toBe('0');
});

test('has a 48px target around a 40px state layer', async () => {
  const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
  const { width, height } = el.getBoundingClientRect();
  expect([width, height]).toEqual([40, 40]);
  el.style.cssText = 'margin: 20px';
  const moved = el.getBoundingClientRect();
  expect(document.elementFromPoint(moved.left - 3, moved.top - 3)).toBe(el);
});

test('the mark starts small, and reverses without a jump', async () => {
  const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
  el.checked = true;
  await el.updateComplete;
  expect(markHeight(el)).toBeLessThan(4);
  const mask = watch(() => markHeight(el));
  const reading = record(mask.read, 700);
  for (const state of [false, true, false, true]) {
    await wait(50);
    el.checked = state;
  }
  await reading;
  expect(mask.jump()).toBeLessThan(4);
  await rest(400);
  expect(mark(el).getAnimations()).toEqual([]);
  expect(markHeight(el)).toBeCloseTo(9.4, 1);
  expect(getComputedStyle(mark(el)).opacity).toBe('1');
});

test('turns from a check mark into a dash', async () => {
  const el = await fixture<M3eCheckbox>(
    html`<m3e-checkbox checked aria-label="Additions"></m3e-checkbox>`,
  );
  el.checked = false;
  el.indeterminate = true;
  await el.updateComplete;
  expect(markHeight(el)).toBeGreaterThan(8);
  await rest(600);
  expect(markHeight(el)).toBeCloseTo(2, 1);
  expect(getComputedStyle(mark(el)).opacity).toBe('1');
});

test('a mark that goes thins out before the box fades', async () => {
  for (const state of ['checked', 'indeterminate'] as const) {
    const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
    const box = el.shadowRoot!.querySelector('.box')!;
    el[state] = true;
    await rest(300);
    const [height, colour] = [markHeight(el), getComputedStyle(box).backgroundColor];
    el[state] = false;
    await settled();
    const at = (time: number) => {
      for (const motion of el.shadowRoot!.getAnimations()) {
        motion.pause();
        motion.currentTime = time;
      }
      return [markHeight(el) < height, getComputedStyle(box).backgroundColor === colour];
    };
    expect(at(45)).toEqual([true, true]);
    expect(at(120)).toEqual([true, false]);
    // Back again: nothing waits.
    el[state] = true;
    await settled();
    expect(getComputedStyle(box).transitionDelay).not.toContain('0.05s');
  }
});

test('survives being removed in the middle of a motion', async () => {
  const el = await fixture<M3eCheckbox>(html`<m3e-checkbox aria-label="Olives"></m3e-checkbox>`);
  const parent = el.parentElement!;
  el.checked = true;
  await frame();
  el.remove();
  el.checked = false;
  await wait(50);
  parent.append(el);
  await settled();
  expect(el.getAttribute('aria-checked')).toBe('false');
  expect(getComputedStyle(mark(el)).opacity).toBe('0');
});

test('an invalid control takes the focus when the form is submitted', async () => {
  for (const control of [
    html`<m3e-checkbox required aria-label="Control"></m3e-checkbox>`,
    html`<m3e-switch required aria-label="Control"></m3e-switch>`,
    html`<m3e-radio required name="a" aria-label="Control"></m3e-radio>`,
    html`<m3e-slider aria-label="Control"></m3e-slider>`,
    html`<m3e-slider variant="range" aria-label="Control"></m3e-slider>`,
  ]) {
    const form = await fixture<HTMLFormElement>(html`<form>${control}</form>`);
    await settled();
    const el = form.firstElementChild as M3eCheckbox;
    if (el.localName === 'm3e-slider') el.setCustomValidity('Too loud');
    form.requestSubmit();
    await expect.poll(() => document.activeElement?.localName).toBe(el.localName);
  }
});
