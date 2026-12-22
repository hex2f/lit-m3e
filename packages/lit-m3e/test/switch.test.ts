import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/switch/switch.js';
import type { M3eSwitch } from '../src/switch/switch.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { rest, steps, watch } from './selection-helpers.js';

const part = (el: M3eSwitch, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

/** Middle of the visible handle, from the left of the track. */
const position = (el: M3eSwitch) => {
  const knob = part(el, '.knob').getBoundingClientRect();
  return knob.left + knob.width / 2 - el.getBoundingClientRect().left;
};

/** Width and height of the visible handle. */
const shape = (el: M3eSwitch) => {
  const knob = part(el, '.knob');
  const [top, side] = getComputedStyle(knob)
    .clipPath.match(/-?[\d.]+(?=px)/g)!
    .map(Number);
  return [knob.offsetWidth - 2 * side!, knob.offsetHeight - 2 * top!] as const;
};

const size = (el: M3eSwitch) => {
  const [width, height] = shape(el);
  expect(width).toBeCloseTo(height, 1);
  return width;
};

const pointer = (el: Element, type: string, x: number, pointerId = 1, time?: number) => {
  const { left, top, height } = el.getBoundingClientRect();
  const event = new PointerEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    isPrimary: true,
    pointerId,
    pointerType: 'mouse',
    clientX: left + x,
    clientY: top + height / 2,
  });
  if (time) Object.defineProperty(event, 'timeStamp', { value: time });
  el.dispatchEvent(event);
};

/**
 * A drag without a real pointer. Capturing fails for those, which the component must survive. The
 * events carry the times of a smooth drag, so that a busy machine does not make it slower.
 */
async function dragBy(el: M3eSwitch, from: number, to: number, ms = 200, pause = 120) {
  el.setPointerCapture = () => {};
  const start = performance.now();
  pointer(el, 'pointerdown', from, 1, start);
  const count = Math.max(3, Math.round(ms / 16));
  for (let i = 1; i <= count; i++) {
    await frame();
    pointer(el, 'pointermove', from + ((to - from) * i) / count, 1, start + 16 * i);
  }
  await wait(pause);
  pointer(el, 'pointerup', to, 1, start + 16 * count + pause);
}

test('toggles by click, space and enter', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  const events: string[] = [];
  el.addEventListener('input', () => events.push('input'));
  el.addEventListener('change', () => events.push(`change:${el.checked}`));
  expect(page.getByRole('switch', { name: 'Wi-Fi' }).element()).toBe(el);
  expect(el.getAttribute('aria-checked')).toBe('false');
  await userEvent.click(el);
  await userEvent.keyboard(' ');
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(events).toEqual(['input', 'change:true', 'input', 'change:false', 'input', 'change:true']);
  expect(el.getAttribute('aria-checked')).toBe('true');
  await expectAccessible(el);
});

test('has the measurements of the specs', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  expect([el.offsetWidth, el.offsetHeight]).toEqual([52, 32]);
  expect([position(el), size(el)]).toEqual([16, 16]);
  el.icons = 'both';
  await settled();
  await rest(600);
  expect([position(el), size(el)]).toEqual([16, 24]);
  el.checked = true;
  await settled();
  await rest(600);
  expect([position(el), size(el)]).toEqual([36, 24]);
  el.dir = 'rtl';
  expect(position(el)).toBe(16);
});

test('the handle grows while it is pressed', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  pointer(el, 'pointerdown', 16);
  await rest(500);
  expect(size(el)).toBe(28);
  pointer(el, 'pointerup', 16);
  await rest(500);
  expect(size(el)).toBe(16);
});

test('swings past the end, and turns around without a jump', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  el.checked = true;
  await settled();
  const swing = steps(el, () => position(el), 400);
  expect(Math.max(...swing)).toBeGreaterThan(37);
  expect(Math.max(...swing)).toBeLessThan(40);
  await rest(0);
  expect(position(el)).toBeCloseTo(36, 1);

  const way = watch(() => position(el));
  const reading = record(way.read, 800);
  for (const checked of [false, true, false, true, false]) {
    el.checked = checked;
    await wait(60);
  }
  await reading;
  expect(way.jump()).toBeLessThan(8);
  await rest(400);
  expect(position(el)).toBe(16);
  expect(part(el, '.handle').getAnimations()).toEqual([]);
});

test('the handle stretches on its way, and is round at both ends', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  for (const checked of [true, false]) {
    el.checked = checked;
    await settled();
    const ratios = steps(el, () => shape(el)[0] / shape(el)[1], 400);
    expect(ratios[0]).toBeCloseTo(1, 2);
    expect(Math.max(...ratios)).toBeGreaterThan(1.3);
    expect(Math.max(...ratios)).toBeLessThan(1.9);
    await rest(300);
    expect(size(el)).toBe(checked ? 24 : 16);
    expect(part(el, '.knob').getAnimations()).toEqual([]);
  }
  // A finger that holds it does not stretch it.
  el.setPointerCapture = () => {};
  pointer(el, 'pointerdown', 16);
  pointer(el, 'pointermove', 24);
  pointer(el, 'pointermove', 34);
  await rest(300);
  expect(size(el)).toBe(28);
  pointer(el, 'pointerup', 34);
  await rest(300);
  expect([el.checked, position(el), size(el)]).toEqual([true, 36, 24]);
});

test('the handle can be dragged', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  const events: string[] = [];
  el.addEventListener('change', () => events.push(`change:${el.checked}`));
  // Not far enough.
  await dragBy(el, 16, 24);
  expect(el.checked).toBe(false);
  // Past the middle.
  await dragBy(el, 16, 32);
  expect(el.checked).toBe(true);
  await rest(500);
  expect(position(el)).toBeCloseTo(36, 1);
  expect(part(el, '.handle').style.translate).toBe('');
  // Back, past the end of the track.
  await dragBy(el, 36, -40);
  expect(el.checked).toBe(false);
  expect(events).toEqual(['change:true', 'change:false']);
});

test('a throw decides by its direction', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  await dragBy(el, 16, 24, 32, 0);
  expect(el.checked).toBe(true);
  const values = await record(() => position(el), 500);
  expect(Math.min(...values)).toBeGreaterThan(20);
  await rest(0);
  expect(position(el)).toBeCloseTo(36, 1);
});

test('drags the other way in a right-to-left layout', async () => {
  const root = await fixture(
    html`<div dir="rtl"><m3e-switch aria-label="Wi-Fi"></m3e-switch></div>`,
  );
  const el = root.querySelector('m3e-switch')!;
  expect(position(el)).toBe(36);
  await dragBy(el, 36, 18);
  expect(el.checked).toBe(true);
  await rest(500);
  expect(position(el)).toBeCloseTo(16, 1);
});

test('cancelling `change` brings the handle back', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  el.addEventListener('change', (e) => e.preventDefault());
  await dragBy(el, 16, 36);
  await rest(500);
  expect(el.checked).toBe(false);
  expect(position(el)).toBeCloseTo(16, 1);
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <label><m3e-switch name="news" value="weekly" checked></m3e-switch> News</label>
      <label><m3e-switch name="terms" required></m3e-switch> Terms</label>
    </form>
  `);
  const [news, terms] = form.querySelectorAll('m3e-switch');
  const data = () => [...new FormData(form)].map(([k, v]) => `${k}=${v}`).join('&');
  expect(data()).toBe('news=weekly');
  expect(form.checkValidity()).toBe(false);
  await userEvent.click(form.querySelectorAll('label')[1]!);
  await userEvent.click(news!);
  expect(form.checkValidity()).toBe(true);
  expect(data()).toBe('terms=on');
  form.reset();
  expect(data()).toBe('news=weekly');
  expect(terms!.checked).toBe(false);
  await expectAccessible(form);
});

test('the check mark has the colour of the guidelines, and not of the token', async () => {
  const el = await fixture<M3eSwitch>(
    html`<m3e-switch icons="selected" checked aria-label="Wi-Fi"></m3e-switch>`,
  );
  const color = () => getComputedStyle(part(el, '.mark.on')).color;
  el.style.setProperty('--md-sys-color-on-primary-container', 'rgb(4, 5, 6)');
  await rest(300);
  expect(color()).toBe('rgb(4, 5, 6)');
  el.style.setProperty('--md-comp-switch-selected-icon-color', 'rgb(1, 2, 3)');
  await rest(300);
  expect(color()).toBe('rgb(1, 2, 3)');
});

test('shows own icons', async () => {
  const el = await fixture<M3eSwitch>(html`
    <m3e-switch icons="both" aria-label="Microphone">
      <span slot="selected-icon">on</span><span slot="unselected-icon">off</span>
    </m3e-switch>
  `);
  await settled();
  const shown = (selector: string) => getComputedStyle(part(el, selector));
  expect([shown('.mark.on').opacity, shown('.mark.off').opacity]).toEqual(['0', '1']);
  expect(shown('.mark.on').scale).toBe('0');
  el.checked = true;
  await settled();
  await rest(600);
  expect([shown('.mark.on').opacity, shown('.mark.off').opacity]).toEqual(['1', '0']);
  expect(shown('.mark.on').scale).toBe('1');
});

test('survives being removed in the middle of a drag', async () => {
  const el = await fixture<M3eSwitch>(html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`);
  el.setPointerCapture = () => {};
  const parent = el.parentElement!;
  pointer(el, 'pointerdown', 16);
  pointer(el, 'pointermove', 26);
  pointer(el, 'pointermove', 36);
  el.remove();
  parent.append(el);
  await settled();
  await wait(50);
  expect(el.checked).toBe(false);
  expect(position(el)).toBe(16);
  expect(size(el)).toBe(16);
});
