import { html, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, test, vi } from 'vitest';
import '../src/slider/slider.js';
import type { M3eSlider } from '../src/slider/slider.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { rest, watch } from './selection-helpers.js';

beforeEach(() => page.viewport(800, 600));

const part = (el: M3eSlider, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

/** 354px wide, as in the design kit. */
const slider = async (template: TemplateResult) => {
  const root = await fixture(
    html`<div style="inline-size: 354px; padding: 60px">${template}</div>`,
  );
  return root.querySelector('m3e-slider')!;
};

/** Middle of a handle, from the start of the slider. */
const position = (el: M3eSlider, side = 'end') => {
  const handle = part(el, `.handle[data-side='${side}']`).getBoundingClientRect();
  const box = el.getBoundingClientRect();
  if (el.vertical) return box.bottom - (handle.top + handle.height / 2);
  const x = handle.left + handle.width / 2;
  return el.matches(':dir(rtl)') ? box.right - x : x - box.left;
};

/** The painted parts in the middle of the slider: `=` active track, `-` inactive track, `|` handle. */
const parts = async (el: M3eSlider) => {
  el.noEndStop = true;
  await el.updateComplete;
  const png = await page.elementLocator(el).screenshot({ save: false });
  const image = new Image();
  image.src = `data:image/png;base64,${png}`;
  await image.decode();
  const canvas = document.createElement('canvas').getContext('2d')!;
  Object.assign(canvas.canvas, { width: image.width, height: image.height });
  canvas.drawImage(image, 0, 0);
  const row = (y: number) => canvas.getImageData(0, y, image.width, 1).data;
  const [middle, edge] = [row(image.height / 2), row(6)];
  const paint = (selector: string) =>
    getComputedStyle(part(el, selector))
      .backgroundColor.match(/[\d.]+/g)!
      .map(Number);
  const colors = { '=': paint('.handle'), '-': paint('.track:not(.active)') };
  // The outermost pixel of a round end is a little lighter.
  const look = (data: Uint8ClampedArray, x: number) =>
    Object.entries(colors).find(([, color]) =>
      color.every((channel, i) => Math.abs(channel - data[4 * x + i]!) < 24),
    )?.[0] ?? '';
  const found: string[] = [];
  let last = '';
  for (let x = 0; x < image.width; x++) {
    // Only the handle is as high as the slider.
    const name = look(edge, x) === '=' ? '|' : look(middle, x);
    if (name !== last && last) found.push(String(x));
    if (name !== last && name) found.push(name + x);
    last = name;
  }
  if (last) found.push(String(image.width));
  return found.join(' ');
};

const pointer = (el: Element, type: string, x: number, y = 0, pointerType = 'mouse') => {
  const { left, top, height } = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      isPrimary: true,
      pointerId: 7,
      pointerType,
      clientX: left + x,
      clientY: top + height / 2 + y,
    }),
  );
};

const listen = (el: M3eSlider) => {
  const events: string[] = [];
  const read = () => (el.variant === 'range' ? `${el.valueStart}-${el.valueEnd}` : el.value);
  for (const type of ['input', 'change'])
    el.addEventListener(type, () => events.push(`${type}:${read()}`));
  return events;
};

test('the parts are where the design kit has them, to the pixel', async () => {
  const el = await slider(html`<m3e-slider value="50" aria-label="Volume"></m3e-slider>`);
  expect(el.offsetHeight).toBe(44);
  expect(await parts(el)).toBe('=0 169 |175 179 -185 354');
  el.value = 0;
  await settled();
  await rest(700);
  expect(await parts(el)).toBe('|4 8 -14 354');
  el.value = 100;
  await rest(700);
  expect(await parts(el)).toBe('=0 340 |346 350');
  // Also for values between two pixels.
  el.value = 37;
  await rest(700);
  expect(await parts(el)).toBe('=0 125 |131 135 -141 354');
});

test('centered and range', async () => {
  const el = await slider(
    html`<m3e-slider variant="centered" min="-50" max="50" aria-label="Balance"></m3e-slider>`,
  );
  expect(el.value).toBe(0);
  expect(await parts(el)).toBe('-0 169 |175 179 -185 354');
  el.value = 25;
  await rest(700);
  expect(await parts(el)).toBe('-0 175 =179 255 |261 265 -271 354');
  el.value = -25;
  await rest(700);
  expect(await parts(el)).toBe('-0 84 |90 94 =100 175 -179 354');
});

test('handles of a range that meet stand side by side', async () => {
  const el = await slider(
    html`<m3e-slider
      variant="range"
      value-start="50"
      value-end="50"
      aria-label="Price"
    ></m3e-slider>`,
  );
  expect([position(el, 'start'), position(el, 'end')]).toEqual([172, 182]);
  expect(await parts(el)).toBe('-0 164 |170 174 |180 184 -190 354');
  el.valueStart = el.valueEnd = 100;
  await rest(700);
  expect([position(el, 'start'), position(el, 'end')]).toEqual([338, 348]);
});

test('sizes', async () => {
  const el = await slider(html`<m3e-slider value="50" aria-label="Volume"></m3e-slider>`);
  const measure = () => [
    part(el, '.track').offsetHeight,
    part(el, '.handle').offsetHeight,
    parseFloat(getComputedStyle(part(el, '.track')).borderTopLeftRadius),
  ];
  expect(measure()).toEqual([16, 44, 8]);
  for (const [size, ...expected] of [
    ['s', 24, 44, 8],
    ['m', 40, 52, 12],
    ['l', 56, 68, 16],
    ['xl', 96, 108, 28],
  ] as const) {
    el.size = size;
    await settled();
    expect(measure()).toEqual(expected);
    expect(el.offsetHeight).toBe(expected[1]);
  }
});

/** Colour at a place of a picture of the slider, as `r,g,b`. */
const pixels = async (el: M3eSlider) => {
  const png = await page.elementLocator(el).screenshot({ save: false });
  const image = new Image();
  image.src = `data:image/png;base64,${png}`;
  await image.decode();
  const canvas = document.createElement('canvas').getContext('2d')!;
  Object.assign(canvas.canvas, { width: image.width, height: image.height });
  canvas.drawImage(image, 0, 0);
  return (x: number, y: number) => canvas.getImageData(x, y, 1, 1).data.slice(0, 3).join();
};

test('next to the handle the corners are small, also where the end of the track is close', async () => {
  const el = await slider(html`<m3e-slider size="xl" value="0" aria-label="Volume"></m3e-slider>`);
  await wait(100);
  // The inactive track starts at 14px, within the 28px of the round end.
  let at = await pixels(el);
  expect(at(17, 7)).toBe(at(177, 54));
  el.value = 100;
  await rest(800);
  at = await pixels(el);
  expect(at(336, 7)).toBe(at(177, 54));
});

test('the dot at the end goes before the handle cuts it off', async () => {
  const el = await slider(html`<m3e-slider value="90" aria-label="Volume"></m3e-slider>`);
  const width = () => parseFloat(getComputedStyle(part(el, '.after .stops')).strokeWidth);
  expect(width()).toBe(4);
  el.value = 98;
  await rest(800);
  expect(width()).toBe(0);
});

test('stops: one for each step, none without steps', async () => {
  const el = await slider(
    html`<m3e-slider stops step="50" value="0" aria-label="Volume"></m3e-slider>`,
  );
  await wait(100);
  const dot = async (x: number) => {
    const at = await pixels(el);
    return at(x, 22) !== at(x + 20, 22);
  };
  expect(await dot(177)).toBe(true);
  // With any value allowed only the end is marked.
  el.setAttribute('step', 'any');
  await settled();
  expect(await dot(177)).toBe(false);
  expect(part(el, '.after line').getAttribute('pathLength')).toBe('1.001');
  expect(el.shadowRoot!.querySelector('.active line')).toBe(null);
});

test('has the semantics of a slider', async () => {
  const el = await slider(
    html`<m3e-slider min="10" max="20" value="12" aria-label="Volume"></m3e-slider>`,
  );
  expect(page.getByRole('slider', { name: 'Volume' }).element()).toBe(el);
  const aria = () =>
    ['valuemin', 'valuemax', 'valuenow', 'valuetext', 'orientation'].map((name) =>
      el.getAttribute(`aria-${name}`),
    );
  expect(aria()).toEqual(['10', '20', '12', null, 'horizontal']);
  el.value = 15;
  el.format = (value) => `${value} dB`;
  await settled();
  expect(aria()).toEqual(['10', '20', '15', '15 dB', 'horizontal']);
  await expectAccessible(el);
});

test('keys', async () => {
  const el = await slider(html`<m3e-slider value="50" aria-label="Volume"></m3e-slider>`);
  const events = listen(el);
  expect(el.tabIndex).toBe(0);
  el.focus();
  expect(document.activeElement).toBe(el);
  await userEvent.keyboard('{ArrowRight}');
  expect(events).toEqual(['input:51', 'change:51']);
  const press = async (keys: string) => {
    await userEvent.keyboard(keys);
    return el.value;
  };
  expect(await press('{ArrowUp}')).toBe(52);
  expect(await press('{ArrowLeft}{ArrowDown}{ArrowDown}')).toBe(49);
  expect(await press('{PageUp}')).toBe(59);
  expect(await press('{PageDown}{PageDown}')).toBe(39);
  expect(await press('{ >}{ArrowRight}{/ }')).toBe(49);
  expect(await press('{ArrowRight}')).toBe(50);
  expect(await press('{Shift>}{ArrowLeft}{/Shift}')).toBe(40);
  expect(await press('{End}')).toBe(100);
  const { length } = events;
  expect(await press('{ArrowRight}')).toBe(100);
  expect(events.length).toBe(length);
  expect(await press('{Home}')).toBe(0);
  el.dir = 'rtl';
  expect(await press('{ArrowLeft}{ArrowLeft}{ArrowRight}')).toBe(1);
  el.vertical = true;
  await settled();
  expect(await press('{ArrowRight}{ArrowUp}')).toBe(3);
});

test('with stops, all keys go from stop to stop', async () => {
  const el = await slider(
    html`<m3e-slider value="50" step="5" stops aria-label="Volume"></m3e-slider>`,
  );
  el.focus();
  await userEvent.keyboard('{ArrowRight}{PageUp}');
  expect(el.value).toBe(60);
  expect(part(el, '.active line').getAttribute('pathLength')).toBe('20.02');
});

test('values are brought into the scale', async () => {
  const el = await slider(
    html`<m3e-slider min="1" max="2" step="0.1" value="7" aria-label="Zoom"></m3e-slider>`,
  );
  expect(el.value).toBe(2);
  el.value = 1.32;
  await settled();
  expect(el.value).toBe(1.3);
  el.setAttribute('step', 'any');
  await settled();
  el.value = 1.234;
  await settled();
  expect(el.value).toBe(1.234);
});

test('takes text, and nothing at all, for a value', async () => {
  const el = await slider(html`<m3e-slider value="50" aria-label="Volume"></m3e-slider>`);
  const set = async (value: unknown) => {
    (el as { value: unknown }).value = value;
    await settled();
    return [el.value, el.getAttribute('aria-valuenow')];
  };
  expect(await set('30')).toEqual([30, '30']);
  expect(await set(undefined)).toEqual([0, '0']);
  expect(await set('abc')).toEqual([0, '0']);
  el.variant = 'centered';
  expect(await set(null)).toEqual([50, '50']);
});

test('without steps the numbers stay readable', async () => {
  const el = await slider(html`
    <m3e-slider step="any" value-indicator lang="de" value="50" aria-label="Volume"></m3e-slider>
  `);
  pointer(el, 'pointerdown', 177);
  pointer(el, 'pointermove', 208);
  expect(el.value).toBe(59.06);
  expect(part(el, '.value').textContent).toBe('59');
  pointer(el, 'pointerup', 208);
  el.max = 1;
  el.value = 0.4;
  await settled();
  el.focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(el.value).toBe(0.41);
  await expect.poll(() => part(el, '.value').textContent).toBe('0,41');
});

test('a press on the track lets the handle glide there', async () => {
  const el = await slider(html`<m3e-slider value="0" aria-label="Volume"></m3e-slider>`);
  const events = listen(el);
  const way = watch(() => position(el));
  way.read();
  pointer(el, 'pointerdown', 6 + 342 * 0.6);
  expect(events).toEqual(['input:60']);
  const places = await record(way.read, 700);
  expect(places[0]).toBeLessThan(60);
  expect(way.jump()).toBeLessThan(50);
  await rest(0);
  expect(position(el)).toBeCloseTo(6 + 342 * 0.6, 0);
  expect(events).toEqual(['input:60']);
  pointer(el, 'pointerup', 6 + 342 * 0.6);
  expect(events).toEqual(['input:60', 'change:60']);
});

test('the handle follows the pointer directly, and settles on a value', async () => {
  const el = await slider(
    html`<m3e-slider value="50" step="10" value-indicator aria-label="Volume"></m3e-slider>`,
  );
  const events = listen(el);
  const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
  // Taken 3px beside its middle, it keeps that distance.
  pointer(el, 'pointerdown', 180);
  expect(events).toEqual([]);
  for (const x of [190, 200, 230, 251]) {
    pointer(el, 'pointermove', x);
    expect(position(el)).toBeCloseTo(x - 3, 1);
    await frame();
  }
  expect(events).toEqual(['input:60', 'input:70']);
  expect(part(el, '.value').textContent).toBe('70');
  expect(part(el, '.handle').offsetWidth).toBeLessThan(4);
  const way = watch(() => position(el));
  way.read();
  pointer(el, 'pointerup', 251);
  expect(events.at(-1)).toBe('change:70');
  await record(way.read, 600);
  expect(way.jump()).toBeLessThan(3);
  await rest(0);
  expect(position(el)).toBe(245);
  // None of that is work for the template.
  expect(render).not.toHaveBeenCalled();
});

test('with stops the handle glides from one to the next', async () => {
  const el = await slider(
    html`<m3e-slider value="50" step="10" stops aria-label="Volume"></m3e-slider>`,
  );
  pointer(el, 'pointerdown', 177);
  pointer(el, 'pointermove', 190);
  await wait(50);
  expect(position(el)).toBe(177);
  const way = watch(() => position(el));
  way.read();
  pointer(el, 'pointermove', 197);
  await record(way.read, 600);
  expect(way.jump()).toBeLessThan(12);
  await rest(0);
  expect(position(el)).toBeCloseTo(211, 0);
  pointer(el, 'pointerup', 197);
  await rest(300);
  expect(position(el)).toBeCloseTo(211, 1);
});

test('a handle on its way can be caught and sent elsewhere', async () => {
  const el = await slider(html`<m3e-slider value="0" aria-label="Volume"></m3e-slider>`);
  el.value = 100;
  await settled();
  // Held on its way, however late the machine is.
  for (const motion of part(el, '.body').getAnimations()) {
    motion.pause();
    motion.currentTime = 80;
  }
  const now = position(el);
  expect(now).toBeGreaterThan(10);
  expect(now).toBeLessThan(340);
  pointer(el, 'pointerdown', now);
  const caught = position(el);
  expect(Math.abs(caught - now)).toBeLessThan(3);
  await wait(100);
  expect(position(el)).toBeCloseTo(caught, 0);
  pointer(el, 'pointerup', now);
  expect(el.value).toBeLessThan(100);
  await rest(300);
  el.value = 100;
  await record(() => position(el), 100);
  const before = position(el);
  el.value = 0;
  await el.updateComplete;
  expect(Math.abs(position(el) - before)).toBeLessThan(10);
  await rest(900);
  expect(position(el)).toBe(6);
  expect(part(el, '.body').getAnimations().length).toBe(0);
  expect(part(el, '.body').classList.contains('moving')).toBe(false);
});

test('a cancelled change goes back', async () => {
  const el = await slider(html`<m3e-slider value="20" aria-label="Volume"></m3e-slider>`);
  el.addEventListener('change', (event) => event.preventDefault());
  pointer(el, 'pointerdown', 200);
  pointer(el, 'pointermove', 260);
  expect(el.value).toBe(74);
  pointer(el, 'pointerup', 260);
  expect(el.value).toBe(20);
  el.focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(el.value).toBe(20);
});

test('a finger that scrolls the page does not change the value', async () => {
  const el = await slider(html`<m3e-slider value="20" aria-label="Volume"></m3e-slider>`);
  const events = listen(el);
  expect(getComputedStyle(el).touchAction).toBe('pan-y');
  pointer(el, 'pointerdown', 200, 0, 'touch');
  pointer(el, 'pointermove', 202, 12, 'touch');
  await wait(90);
  pointer(el, 'pointercancel', 202, 12, 'touch');
  expect([el.value, events]).toEqual([20, []]);
  // A tap does, and so does a move along the track.
  pointer(el, 'pointerdown', 177, 0, 'touch');
  expect(el.value).toBe(20);
  pointer(el, 'pointerup', 177, 0, 'touch');
  expect(el.value).toBe(50);
  await rest(700);
  pointer(el, 'pointerdown', 190, 0, 'touch');
  pointer(el, 'pointermove', 224, 3, 'touch');
  pointer(el, 'pointerup', 224, 3, 'touch');
  expect(el.value).toBe(60);
  expect(events).toEqual(['input:50', 'change:50', 'input:60', 'change:60']);
});

test('from right to left and from bottom to top', async () => {
  const el = await slider(html`<m3e-slider dir="rtl" value="20" aria-label="Volume"></m3e-slider>`);
  expect(position(el)).toBeCloseTo(6 + 342 * 0.2, 0);
  pointer(el, 'pointerdown', 354 - 6 - 342 * 0.7);
  pointer(el, 'pointerup', 354 - 6 - 342 * 0.7);
  expect(el.value).toBe(70);
  el.vertical = true;
  await settled();
  await rest(700);
  expect([el.offsetWidth, el.offsetHeight]).toEqual([44, 200]);
  expect(position(el)).toBeCloseTo(6 + 188 * 0.7, 0);
  pointer(el, 'pointerdown', 22, 100 - 6 - 188 * 0.3);
  pointer(el, 'pointerup', 22, 100 - 6 - 188 * 0.3);
  expect(el.value).toBe(30);
  await rest(700);
  expect(position(el)).toBeCloseTo(6 + 188 * 0.3, 0);
});

const range = html`<m3e-slider
  variant="range"
  value-start="20"
  value-end="60"
  value-indicator
  aria-label="Price"
  label-start="From"
></m3e-slider>`;

test('a range has two sliders in a group', async () => {
  const el = await slider(range);
  expect(page.getByRole('group', { name: 'Price' }).element()).toBe(el);
  const [from, to] = [
    page.getByRole('slider', { name: 'From' }),
    page.getByRole('slider', { name: 'End' }),
  ];
  await expect.element(from).toHaveAttribute('aria-valuemax', '60');
  await expect.element(to).toHaveAttribute('aria-valuemin', '20');
  expect(el.hasAttribute('tabindex')).toBe(false);
  await expectAccessible(el);
  await userEvent.tab();
  expect(el.shadowRoot!.activeElement).toBe(from.element());
  await userEvent.keyboard('{End}');
  expect([el.valueStart, el.valueEnd]).toEqual([60, 60]);
  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}{Home}');
  expect([el.valueStart, el.valueEnd]).toEqual([60, 60]);
  await expect.element(to).toHaveAttribute('aria-valuenow', '60');
});

test('in a range the closer handle moves, up to the other one', async () => {
  const el = await slider(range);
  const events = listen(el);
  pointer(el, 'pointerdown', 6 + 342 * 0.3);
  expect(events).toEqual(['input:30-60']);
  pointer(el, 'pointermove', 6 + 342 * 0.9);
  expect([el.valueStart, el.valueEnd]).toEqual([60, 60]);
  const shown = () => ['start', 'end'].map((side) => part(el, `[data-side=${side}] .shown`));
  expect(shown().map(Boolean)).toEqual([true, false]);
  pointer(el, 'pointerup', 6 + 342 * 0.9);
  expect(events.at(-1)).toBe('change:60-60');
  await rest(900);
  expect(shown().map(Boolean)).toEqual([false, false]);
  // Now they stand side by side, and each one can be taken.
  pointer(el, 'pointerdown', position(el, 'end') + 2);
  pointer(el, 'pointermove', 6 + 342 * 0.8);
  pointer(el, 'pointerup', 6 + 342 * 0.8);
  expect(el.valueStart).toBe(60);
  expect(el.valueEnd).toBeGreaterThan(75);
});

test('of two handles in one place, the direction of the drag takes the right one', async () => {
  for (const [side, by, expected] of [
    ['end', -80, [27, 50]],
    ['start', 80, [50, 73]],
  ] as const) {
    const el = await slider(
      html`<m3e-slider
        variant="range"
        value-start="50"
        value-end="50"
        aria-label="Price"
      ></m3e-slider>`,
    );
    const events = listen(el);
    const x = position(el, side);
    pointer(el, 'pointerdown', x);
    pointer(el, 'pointermove', x + by / 2);
    pointer(el, 'pointermove', x + by);
    pointer(el, 'pointerup', x + by);
    expect([el.valueStart, el.valueEnd]).toEqual(expected);
    expect(events.at(-1)).toBe(`change:${expected.join('-')}`);
  }
});

test('can get two handles and be moved at the same moment', async () => {
  const el = await slider(html`<m3e-slider value="50" aria-label="Price"></m3e-slider>`);
  const parent = el.parentElement!;
  el.variant = 'range';
  el.remove();
  parent.append(el);
  await settled();
  expect(el.shadowRoot!.querySelectorAll('.handle').length).toBe(2);
});

test('a real press moves the focus to the handle', async () => {
  const el = await slider(range);
  await userEvent.click(el, { position: { x: 300, y: 22 } });
  const handle = part(el, '.handle[data-side="end"]');
  expect(el.shadowRoot!.activeElement).toBe(handle);
  expect(el.valueEnd).toBe(86);
  // The ring is for the keyboard.
  await rest(500);
  const ring = () => [handle.offsetWidth, parseFloat(getComputedStyle(handle).outlineWidth)];
  expect(ring()).toEqual([4, 0]);
  await userEvent.keyboard('{ArrowRight}');
  expect(el.valueEnd).toBe(87);
  await rest(500);
  expect(ring()).toEqual([2, 3]);
});

test('is part of a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <fieldset>
        <m3e-slider name="volume" value="30" aria-label="Volume"></m3e-slider>
        <m3e-slider name="price" variant="range" value-end="70" aria-label="Price"></m3e-slider>
        <m3e-slider
          variant="range"
          name-start="from"
          name-end="to"
          value-start="5"
          aria-label="Time"
        ></m3e-slider>
      </fieldset>
    </form>
  `);
  const [volume, price, time] = form.querySelectorAll('m3e-slider') as unknown as [
    M3eSlider,
    M3eSlider,
    M3eSlider,
  ];
  const data = () => [...new FormData(form)].map((entry) => entry.join('='));
  expect(data()).toEqual(['volume=30', 'price=0', 'price=70', 'from=5', 'to=100']);
  volume.value = 44.4;
  price.valueStart = 90;
  time.valueEnd = 50;
  // At once, as with native controls.
  expect(data()).toEqual(['volume=44', 'price=90', 'price=90', 'from=5', 'to=50']);
  form.reset();
  expect(data()).toEqual(['volume=30', 'price=0', 'price=70', 'from=5', 'to=100']);
  await settled();
  expect([volume.value, price.valueStart, price.valueEnd]).toEqual([30, 0, 70]);
  price.formStateRestoreCallback('10,20');
  expect([price.valueStart, price.valueEnd]).toEqual([10, 20]);
  form.querySelector('fieldset')!.disabled = true;
  await settled();
  expect(data()).toEqual([]);
  expect(volume.hasAttribute('tabindex')).toBe(false);
  expect(volume.getAttribute('aria-disabled')).toBe('true');
  pointer(volume, 'pointerdown', 200);
  expect(volume.value).toBe(30);
});

test('a label names it and passes the focus on', async () => {
  const root = await fixture(html`
    <div>
      <label for="loudness">Loudness</label>
      <m3e-slider id="loudness" value="30"></m3e-slider>
    </div>
  `);
  const el = root.querySelector('m3e-slider')!;
  expect(page.getByRole('slider', { name: 'Loudness' }).element()).toBe(el);
  await userEvent.click(root.querySelector('label')!);
  expect(document.activeElement).toBe(el);
  expect(el.value).toBe(30);
  await expectAccessible(root);
});

test('the value shows while the handle is held or has the focus', async () => {
  const el = await slider(
    html`<m3e-slider value="0" value-indicator aria-label="Volume"></m3e-slider>`,
  );
  const value = part(el, '.value');
  const scale = () => value.getBoundingClientRect().width / Math.max(48, value.offsetWidth);
  expect(scale()).toBe(0);
  pointer(el, 'pointerdown', 348);
  // Slower, so that a busy machine has enough frames too.
  for (const motion of part(el, '.body').getAnimations()) motion.playbackRate = 0.3;
  const texts = new Set<string>();
  await record(() => {
    texts.add(value.textContent!);
    return 0;
  }, 1000);
  await rest(300);
  // It counts up while the handle glides.
  expect(texts.size).toBeGreaterThan(2);
  expect(value.textContent).toBe('100');
  expect(scale()).toBeCloseTo(1, 1);
  const [bubble, handle] = [value, part(el, '.handle')].map((e) => e.getBoundingClientRect());
  expect(handle!.top - bubble!.bottom).toBeCloseTo(4, 0);
  expect([bubble!.width, bubble!.height]).toEqual([expect.closeTo(48, 0), expect.closeTo(44, 0)]);
  pointer(el, 'pointerup', 348);
  await rest(500);
  expect(scale()).toBe(0);
  await userEvent.tab();
  await rest(400);
  expect(scale()).toBeCloseTo(1, 1);
  el.blur();
  await rest(400);
  expect(scale()).toBe(0);
});

test('the icon changes sides when it has no room', async () => {
  const el = await slider(html`
    <m3e-slider size="m" value="50" aria-label="Volume"><svg slot="icon"></svg></m3e-slider>
  `);
  await wait(100);
  const icon = () => {
    const box = part(el, '.icon-place').getBoundingClientRect();
    return [box.left - el.getBoundingClientRect().left, box.width];
  };
  expect(icon()).toEqual([6, 24]);
  el.value = 0;
  await rest(800);
  expect(icon()).toEqual([20, 24]);
  expect(getComputedStyle(part(el, '.icon-place')).opacity).toBe('1');
  el.value = 13;
  await rest(800);
  expect(icon()).toEqual([6, 24]);
});

test('set by the page it glides, without events', async () => {
  const el = await slider(html`<m3e-slider value="0" aria-label="Volume"></m3e-slider>`);
  const events = listen(el);
  const way = watch(() => position(el));
  way.read();
  el.value = 50;
  await record(way.read, 600);
  expect(way.jump()).toBeLessThan(45);
  await rest(0);
  expect(position(el)).toBe(177);
  expect(events).toEqual([]);
});

test('survives being removed while it is dragged', async () => {
  const el = await slider(
    html`<m3e-slider value="0" value-indicator aria-label="Volume"></m3e-slider>`,
  );
  const container = el.parentElement!;
  const events = listen(el);
  pointer(el, 'pointerdown', 200);
  await wait(40);
  el.remove();
  pointer(document.body, 'pointermove', 300);
  pointer(document.body, 'pointerup', 300);
  await wait(40);
  container.append(el);
  await settled();
  expect(events).toEqual(['input:57']);
  expect(position(el)).toBeCloseTo(6 + 342 * 0.57, 0);
  expect(part(el, '.handle').offsetWidth).toBe(4);
  expect(part(el, '.body').getAnimations().length).toBe(0);
});

test('no stop is drawn behind the icon', async () => {
  const el = await slider(html`
    <m3e-slider size="m" step="5" stops value="60" aria-label="Volume">
      <span slot="icon">x</span>
    </m3e-slider>
  `);
  const icon = () => part(el, '.icon-place').getBoundingClientRect();
  /** Where the dots of a track begin, from its left edge. */
  const from = (track: string) => {
    const stops = part(el, `.${track} > .stops`);
    // Without a fourth number, the left side is cut like the right one.
    const cut = getComputedStyle(stops).clipPath.match(/-?[\d.]+(?=px)/g)!;
    return stops.getBoundingClientRect().left + Number(cut[3] ?? cut[1]);
  };
  await rest(300);
  expect(from('active')).toBeGreaterThanOrEqual(icon().right);
  // It moves behind the handle, and leaves the dots at the start.
  el.value = 5;
  await rest(600);
  expect(from('active')).toBeLessThan(el.getBoundingClientRect().left + 6);
  expect(from('after')).toBeGreaterThanOrEqual(icon().right);
});
