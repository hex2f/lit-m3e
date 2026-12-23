import { html, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest';
import { M3eScrollField } from '../src/scroll-field/scroll-field.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { atRest, box, part, topSpeed, until } from './picker-helpers.js';

// The pointers of these tests are not real, so nothing can capture them.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
  return () => vi.restoreAllMocks();
});

const input = (el: Element) => el.shadowRoot!.querySelector('input')!;

async function setup(template: TemplateResult) {
  const field = await fixture<M3eScrollField>(template);
  await frame();
  await frame();
  const events: string[] = [];
  for (const type of ['input', 'change', 'tick'])
    field.addEventListener(type, () => events.push(`${type}:${field.value}`));
  return { field, events };
}

const plain = html`<m3e-scroll-field aria-label="Reps" value="7" digits="2"></m3e-scroll-field>`;

/** The label in the middle, as people see it. */
function middle(field: Element) {
  const { top, height } = box(field);
  const center = top + height / 2;
  const items = [...field.shadowRoot!.querySelectorAll('.label')];
  const near = items.find((item) => Math.abs((box(item).top + box(item).bottom) / 2 - center) < 3);
  return near?.textContent;
}

/** Until nothing moves any more. */
async function rest(field: Element) {
  const scroller = part(field, '.scroller');
  let last = NaN;
  let still = 0;
  while (still < 8) {
    await frame();
    still = scroller.scrollTop === last ? still + 1 : 0;
    last = scroller.scrollTop;
  }
  await wait(150);
}

test('has the measures of the specification', async () => {
  const { field } = await setup(plain);
  expect(box(field).width).toBe(100);
  expect(box(field).height).toBe(200);
  expect(getComputedStyle(part(field, '.field')).borderRadius).toBe('16px');
  field.size = 'm';
  await settled();
  expect(box(field).width).toBe(120);
  field.size = 'l';
  await settled();
  expect(box(field).width).toBe(186);
  await atRest(field);
  const active = part(field, '.active .label');
  expect(getComputedStyle(active).fontSize).toBe('57px');
  expect(middle(field)).toBe('07');
});

test('is a spin button with a name and limits', async () => {
  const { field } = await setup(plain);
  await expectAccessible(field);
  const button = page.getByRole('spinbutton', { name: 'Reps' });
  await expect.element(button).toBeVisible();
  const { ariaValueNow, ariaValueMin, ariaValueMax, ariaValueText } = field;
  if (ariaValueNow !== null) {
    expect([ariaValueNow, ariaValueMin, ariaValueMax, ariaValueText]).toEqual([
      '7',
      '0',
      '99',
      '07',
    ]);
  }
});

test('goes through the values with the keyboard', async () => {
  const { field, events } = await setup(plain);
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(field);
  await userEvent.keyboard('{ArrowDown}');
  expect(field.value).toBe('8');
  expect(events).toEqual(['tick:8', 'input:8', 'change:8']);
  await userEvent.keyboard('{ArrowUp}{ArrowUp}');
  expect(field.value).toBe('6');
  await userEvent.keyboard('{PageDown}');
  expect(field.value).toBe('11');
  await userEvent.keyboard('{End}');
  expect(field.value).toBe('99');
  await userEvent.keyboard('{ArrowDown}');
  expect(field.value).toBe('99');
  await userEvent.keyboard('{Home}');
  expect(field.value).toBe('0');
  await rest(field);
  expect(middle(field)).toBe('00');
});

test('starts again after the last value with loop', async () => {
  const { field } = await setup(
    html`<m3e-scroll-field loop aria-label="Minute" max="59" value="59"></m3e-scroll-field>`,
  );
  field.focus();
  await userEvent.keyboard('{ArrowDown}{ArrowDown}');
  expect(field.value).toBe('1');
  await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
  expect(field.value).toBe('58');
  await rest(field);
  expect(middle(field)).toBe('58');
});

test('changes the value while it scrolls and says when it has settled', async () => {
  const { field, events } = await setup(plain);
  const scroller = part(field, '.scroller');
  const pitch = part(field, '.item').offsetHeight;
  scroller.scrollTop = 10 * pitch;
  await rest(field);
  expect(field.value).toBe('10');
  expect(middle(field)).toBe('10');
  expect(events.at(-1)).toBe('change:10');
  expect(events.filter((event) => event.startsWith('change'))).toHaveLength(1);
});

test('stops at a value', async () => {
  const { field } = await setup(plain);
  const scroller = part(field, '.scroller');
  const pitch = part(field, '.item').offsetHeight;
  scroller.scrollTop = 12.4 * pitch;
  await rest(field);
  expect(Math.abs(scroller.scrollTop / pitch - 12)).toBeLessThan(0.05);
  expect(field.value).toBe('12');
});

test('has only a few values until somebody comes near', async () => {
  const { field } = await setup(html`
    <m3e-scroll-field aria-label="Minute" min="0" max="59" value="7" loop></m3e-scroll-field>
  `);
  const count = () => field.shadowRoot!.querySelectorAll('.item').length;
  expect(count()).toBe(25);
  // A finger that flings needs a place to stop at, also far away.
  part(field, '.item').dispatchEvent(
    new PointerEvent('pointerover', { bubbles: true, composed: true }),
  );
  await settled();
  expect(count()).toBe(201);
  expect(middle(field)).toBe('7');
  expect(field.value).toBe('7');
});

test('has all values around once it moves', async () => {
  const { field } = await setup(html`
    <m3e-scroll-field aria-label="Minute" min="0" max="59" value="7"></m3e-scroll-field>
  `);
  field.value = '50';
  await rest(field);
  expect(middle(field)).toBe('50');
  expect(field.shadowRoot!.querySelectorAll('.item')).toHaveLength(60);
});

test('goes to a value that is clicked', async () => {
  const { field, events } = await setup(plain);
  const { left, top, width, height } = box(field);
  part(field, '.scroller').dispatchEvent(
    new MouseEvent('click', {
      clientX: left + width / 2,
      clientY: top + height / 2 + 48,
      bubbles: true,
    }),
  );
  expect(field.value).toBe('8');
  expect(events).toEqual(['tick:8', 'input:8', 'change:8']);
  await rest(field);
  expect(middle(field)).toBe('08');
});

test('has its values in the middle with every size of text', async () => {
  // Lines of 55.25px and the like: a rounded height would be far off after 10,000 values.
  onTestFinished(() => {
    document.documentElement.style.removeProperty('font-size');
  });
  for (const size of [17, 32]) {
    document.documentElement.style.fontSize = `${size}px`;
    const { field } = await setup(html`
      <m3e-scroll-field aria-label="Hour" max="23" digits="2" value="7" loop></m3e-scroll-field>
    `);
    expect(middle(field), `${size}px`).toBe('07');
    const label = part(field, '.active .label');
    expect(label.offsetWidth, 'two digits fit').toBeLessThan(box(field).width);
    const items = [...field.shadowRoot!.querySelectorAll<HTMLElement>('.item')];
    const next = box(items[items.indexOf(part(field, '.active')) + 1]!);
    const { x, y } = { x: next.left + next.width / 2, y: next.top + next.height / 2 };
    part(field, '.scroller').dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y }));
    await rest(field);
    expect(field.value, 'the next value was clicked').toBe('8');
    expect(middle(field)).toBe('08');
    field.remove();
  }
});

test('takes nothing, numbers and an empty list', async () => {
  const { field, events } = await setup(html`
    <m3e-scroll-field aria-label="Reps" value="7" min="2" max="20" step="2"></m3e-scroll-field>
  `);
  for (const name of ['value', 'min', 'max', 'step']) field.removeAttribute(name);
  await settled();
  expect([field.value, field.min, field.max, field.step]).toEqual(['', 0, 99, 1]);
  Object.assign(field, { value: 9 });
  await settled();
  await rest(field);
  expect(middle(field)).toBe('9');
  Object.assign(field, { value: null, min: undefined, max: undefined, step: undefined });
  await settled();
  // The options of a list often arrive later than its value.
  Object.assign(field, { options: [], value: 'b' });
  await settled();
  expect(field.value).toBe('b');
  field.options = ['a', 'b', 'c'];
  await settled();
  expect(middle(field)).toBe('b');
  expect(events).toEqual([]);
});

test('scrolls one value for each notch of a mouse wheel', async () => {
  const { field } = await setup(plain);
  const scroller = part(field, '.scroller');
  const turn = (deltaY: number) => {
    const event = new WheelEvent('wheel', {
      deltaY,
      deltaMode: 1,
      bubbles: true,
      cancelable: true,
    });
    scroller.dispatchEvent(event);
    return event.defaultPrevented;
  };
  expect(turn(3)).toBe(true);
  expect(turn(3)).toBe(true);
  expect(field.value).toBe('9');
  expect(turn(-3)).toBe(true);
  expect(field.value).toBe('8');
  field.value = '0';
  await settled();
  expect(turn(-3), 'the page scrolls on').toBe(false);
});

test('follows a mouse that drags and goes on with its speed', async () => {
  const { field, events } = await setup(plain);
  const scroller = part(field, '.scroller');
  const { left, top, width, height } = box(field);
  const x = left + width / 2;
  let y = top + height / 2;
  let time = performance.now();
  const fire = (type: string) => {
    const event = new PointerEvent(type, {
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
      button: type === 'pointermove' ? -1 : 0,
      buttons: type === 'pointerup' ? 0 : 1,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    // The speed of the mouse is that of 60 frames per second, however busy the machine is.
    Object.defineProperty(event, 'timeStamp', { value: time });
    scroller.dispatchEvent(event);
  };
  const before = scroller.scrollTop;
  fire('pointerdown');
  for (let i = 0; i < 8; i++) {
    await frame();
    y -= 10;
    time += 16;
    fire('pointermove');
  }
  expect(scroller.scrollTop - before).toBeGreaterThan(50);
  fire('pointerup');
  const positions = await record(() => scroller.scrollTop, 200);
  expect(positions.at(-1)!, 'the speed carries it on').toBeGreaterThan(positions[0]!);
  await rest(field);
  expect(Number(field.value)).toBeGreaterThan(8);
  expect(middle(field)).toBe(field.value.padStart(2, '0'));
  expect(events.filter((event) => event.startsWith('change'))).toHaveLength(1);
});

test('moves without jumps, also when a key interrupts it', async () => {
  const { field } = await setup(plain);
  const scroller = part(field, '.scroller');
  field.focus();
  const moving = topSpeed(() => scroller.scrollTop, 700);
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{ArrowDown}');
  expect(await moving).toBeLessThan(2600);
  await rest(field);
  expect(scroller.classList.contains('free')).toBe(false);
  expect(middle(field)).toBe('10');
});

test('keeps the focus and the value in sight when the mode changes', async () => {
  const { field } = await setup(plain);
  const opacity = () => getComputedStyle(part(field, '.active .label')).opacity;
  field.mode = 'input';
  field.focus();
  await settled();
  expect(field.shadowRoot!.activeElement).toBe(input(field));
  await until(() => opacity() === '0');
  field.mode = 'scroll';
  field.focus();
  await settled();
  expect(document.activeElement).toBe(field);
  expect(opacity(), 'no gap between the two').toBe('1');
});

test('types a value', async () => {
  const { field, events } = await setup(plain);
  let filled = 0;
  field.addEventListener('filled', () => filled++);
  field.focus();
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(field.typing).toBe(true);
  expect(input(field).value).toBe('07');
  expect(input(field).getAttribute('aria-label')).toBe('Reps');
  await expectAccessible(field);
  await userEvent.keyboard('4');
  expect(field.value).toBe('4');
  expect(filled).toBe(0);
  await userEvent.keyboard('2');
  expect(field.value).toBe('42');
  expect(filled).toBe(1);
  expect(events.filter((event) => event.startsWith('change'))).toEqual([]);
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(events.at(-1)).toBe('change:42');
  expect(field.typing).toBe(false);
  expect(document.activeElement).toBe(field);
  await rest(field);
  expect(middle(field)).toBe('42');
});

test('starts typing with a digit and goes back with Escape', async () => {
  const { field } = await setup(plain);
  field.focus();
  await userEvent.keyboard('3');
  await settled();
  expect(input(field).value).toBe('3');
  await userEvent.keyboard('5');
  expect(field.value).toBe('35');
  await userEvent.keyboard('{Escape}');
  await settled();
  expect(field.typing).toBe(false);
});

test('marks a value that does not exist', async () => {
  const { field } = await setup(html`
    <m3e-scroll-field mode="input" aria-label="Hour" min="1" max="12" value="7"></m3e-scroll-field>
  `);
  await userEvent.click(input(field));
  await userEvent.keyboard('{Backspace}77');
  await settled();
  expect(field.validity.badInput).toBe(true);
  expect(field.validationMessage).toBe('Enter a number from 1 to 12');
  expect(input(field).getAttribute('aria-invalid')).toBe('true');
  expect(field.value).toBe('7');
  await userEvent.clear(input(field));
  await userEvent.keyboard('12');
  await settled();
  expect(field.validity.valid).toBe(true);
  expect(field.value).toBe('12');
});

test('completes text values', async () => {
  const { field } = await setup(html`
    <m3e-scroll-field aria-label="Unit" value="oz">
      <option value="oz">Ounces</option>
      <option value="ml">Millilitres</option>
      <option value="l">Litres</option>
    </m3e-scroll-field>
  `);
  await settled();
  await rest(field);
  expect(middle(field)).toBe('Ounces');
  field.focus();
  await userEvent.keyboard('m');
  await settled();
  expect(field.value).toBe('ml');
  expect(input(field).value).toBe('Millilitres');
  expect(input(field).selectionStart).toBe(1);
  await userEvent.keyboard('{Enter}');
  await rest(field);
  expect(middle(field)).toBe('Millilitres');
});

test('shows a value that is set by a script without events', async () => {
  const { field, events } = await setup(plain);
  field.value = '20';
  await settled();
  await rest(field);
  expect(middle(field)).toBe('20');
  expect(events).toEqual([]);
});

test('takes part in forms', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <label for="reps">Repetitions</label>
      <m3e-scroll-field id="reps" name="reps" value="7"></m3e-scroll-field>
    </form>
  `);
  const field = form.querySelector('m3e-scroll-field')!;
  expect(new FormData(form).get('reps')).toBe('7');
  field.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(new FormData(form).get('reps')).toBe('8');
  form.reset();
  await settled();
  expect(field.value).toBe('7');
  field.disabled = true;
  await settled();
  expect(new FormData(form).get('reps')).toBe(null);
  field.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(field.value).toBe('7');
  await expectAccessible(form);
});

test('survives being removed while it moves', async () => {
  const { field } = await setup(plain);
  field.focus();
  await userEvent.keyboard('{ArrowDown}');
  await frame();
  const parent = field.parentElement!;
  field.remove();
  await frame();
  parent.append(field);
  await frame();
  await frame();
  await rest(field);
  expect(field.value).toBe('8');
  expect(middle(field)).toBe('08');
  expect(part(field, '.scroller').classList.contains('free')).toBe(false);
});
