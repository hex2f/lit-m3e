import { html, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest';
import '../src/button/button.js';
import { M3eTimePicker } from '../src/time-picker/time-picker.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { atRest, box, once, part, topSpeed, until } from './picker-helpers.js';

// The pointers of these tests are not real, so nothing can capture them.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
  return () => vi.restoreAllMocks();
});

const focused = (picker: Element) => picker.shadowRoot!.activeElement as HTMLElement;
const number = (picker: Element, value: number) =>
  part(picker, `.numbers:not(.away) [data-value="${value}"]`);
const button = (picker: Element, name: string) =>
  [...picker.shadowRoot!.querySelectorAll('m3e-button')].find(
    (item) => item.textContent.trim() === name,
  )!;
const active = (picker: Element) => part(picker, '[aria-pressed="true"][data-unit]').dataset.unit;
const angle = (picker: Element) =>
  parseFloat(getComputedStyle(part(picker, '.face')).getPropertyValue('--m3e-dial-angle'));
const turned = (degrees: number) => ((degrees % 360) + 360) % 360;
async function setup(template: TemplateResult) {
  const root = await fixture(html`<div>${template}</div>`);
  const picker = root.querySelector('m3e-time-picker')!;
  await frame();
  await frame();
  const events: string[] = [];
  for (const type of ['input', 'change', 'modechange'])
    picker.addEventListener(type, () => events.push(`${type}:${picker.value}`));
  return { root, picker, events };
}

/** A dialog, open and at rest. */
async function dialog(attributes: Partial<M3eTimePicker>) {
  const result = await setup(html`
    <button id="open">Open</button>
    <m3e-time-picker anchor="open" variant="modal" hour-cycle="h12"></m3e-time-picker>
  `);
  Object.assign(result.picker, attributes);
  await settled(result.root);
  const opened = once(result.picker, 'opened');
  await userEvent.click(result.root.querySelector('#open')!);
  await opened;
  return result;
}

const dial = (attributes: Partial<M3eTimePicker> = {}) =>
  dialog({ mode: 'dial', value: '07:20', ...attributes });

/** A mouse on the dial, at an angle and a distance from the middle. */
function pointer(picker: Element, type: string, degrees: number, distance = 100) {
  const face = part(picker, '.face');
  const { left, top, width, height } = box(face);
  const radians = (degrees * Math.PI) / 180;
  face.dispatchEvent(
    new PointerEvent(type, {
      clientX: left + width / 2 + Math.sin(radians) * distance,
      clientY: top + height / 2 - Math.cos(radians) * distance,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
      button: type === 'pointermove' ? -1 : 0,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

test('has the measures of the specification', async () => {
  const { picker } = await dial();
  const size = () => {
    const { width, height } = box(part(picker, '.picker'));
    return [width, height];
  };
  const place = (selector: string) => {
    const origin = box(part(picker, '.picker'));
    const { left, top, width, height } = box(part(picker, selector));
    return [left - origin.left, top - origin.top, width, height];
  };
  const show = async (attributes: Partial<M3eTimePicker>) => {
    Object.assign(picker, attributes);
    await settled();
  };
  // The parts move to their places, so ask until they are there.
  const poll = (read: () => number[]) => expect.poll(read, { timeout: 5000 });
  await show({ orientation: 'vertical' });
  await poll(size).toEqual([304, 472]);
  await poll(() => place('[data-unit="hour"]')).toEqual([12, 12, 100, 120]);
  await poll(() => place('[data-unit="minute"]')).toEqual([128, 12, 100, 120]);
  await poll(() => place('.period .part')).toEqual([236, 12, 56, 56]);
  await poll(() => place('.face')).toEqual([24, 144, 256, 256]);
  await show({ hourCycle: 'h23' });
  await poll(size).toEqual([304, 472]);
  await poll(() => place('[data-unit="hour"]')).toEqual([12, 12, 132, 120]);
  await show({ orientation: 'horizontal' });
  await poll(size).toEqual([572, 376]);
  await poll(() => place('.face')).toEqual([292, 24, 256, 256]);
  await poll(() => place('[data-unit="hour"]')).toEqual([24, 92, 100, 120]);
  await show({ hourCycle: 'h12' });
  await poll(() => place('[data-unit="hour"]')).toEqual([24, 64, 100, 120]);
  await poll(() => place('.period .part')).toEqual([24, 200, 100, 40]);
  await show({ mode: 'input' });
  await poll(size).toEqual([304, 200]);
  await show({ mode: 'scroll' });
  await poll(size).toEqual([304, 200]);
  await poll(() => place('.period .part')).toEqual([236, 12, 56, 56]);
  await show({ hourCycle: 'h23' });
  await poll(size).toEqual([240, 200]);
});

test('is accessible as a dial', async () => {
  const { root } = await dial();
  await expectAccessible(root);
  await expect.element(page.getByRole('dialog', { name: 'Select time' })).toBeVisible();
  await expect.element(page.getByRole('button', { name: 'Hour, 07' })).toBeVisible();
  await expect.element(page.getByRole('button', { name: 'Hour 7 of 12' })).toBeVisible();
  await expect.element(page.getByRole('radio', { name: 'AM' })).toBeChecked();
});

test('is accessible with text inputs', async () => {
  const { root, picker } = await dial();
  picker.mode = 'input';
  await atRest(picker);
  await expectAccessible(root);
  await expect.element(page.getByRole('textbox', { name: 'Minute' })).toBeVisible();
  await expect.element(page.getByRole('button', { name: 'Toggle dial picker' })).toBeVisible();
});

test('is accessible with scroll fields', async () => {
  const { root } = await dialog({ mode: 'scroll', value: '07:20', hourCycle: 'h23' });
  await expectAccessible(root);
  await expect.element(page.getByRole('spinbutton', { name: 'Hour' })).toBeVisible();
  expect(page.getByRole('radio').elements()).toHaveLength(0);
});

test('scrolls on the page and changes the value at once', async () => {
  const { root, picker, events } = await setup(html`
    <m3e-time-picker label="Start" hour-cycle="h12" value="11:58"></m3e-time-picker>
  `);
  await expectAccessible(root);
  await expect.element(page.getByRole('group', { name: 'Start' })).toBeVisible();
  picker.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(picker.value, 'from 11 to 12 the afternoon begins').toBe('12:58');
  await expect.element(page.getByRole('radio', { name: 'PM' })).toBeChecked();
  expect(events).toEqual(['input:12:58', 'change:12:58']);
  await userEvent.keyboard('{ArrowUp}');
  expect(picker.value).toBe('11:58');
  await userEvent.keyboard('{Tab}{ArrowDown}{ArrowDown}');
  expect(picker.value, 'the hour stays').toBe('11:00');
});

test('switches between morning and afternoon', async () => {
  const { picker, events } = await setup(html`
    <m3e-time-picker hour-cycle="h12" value="00:15"></m3e-time-picker>
  `);
  await userEvent.click(page.getByRole('radio', { name: 'PM' }));
  expect(picker.value).toBe('12:15');
  expect(events).toEqual(['input:12:15', 'change:12:15']);
  await userEvent.keyboard('{ArrowUp}');
  expect(picker.value).toBe('00:15');
  await settled();
  expect(focused(picker).textContent.trim()).toBe('AM');
});

test('goes from field to field while someone types', async () => {
  const { picker, events } = await setup(html`
    <m3e-time-picker mode="input" hour-cycle="h12" value="07:07"></m3e-time-picker>
  `);
  picker.focus();
  await userEvent.keyboard('9');
  expect(focused(picker).dataset.unit).toBe('minute');
  await userEvent.keyboard('45');
  expect(picker.value).toBe('09:45');
  await userEvent.keyboard('p');
  expect(picker.value).toBe('21:45');
  picker.focus();
  await userEvent.keyboard('1');
  expect(focused(picker).dataset.unit, 'it could become 12').toBe('hour');
  await userEvent.keyboard(':');
  expect(focused(picker).dataset.unit).toBe('minute');
  expect(picker.value).toBe('13:45');
  expect(events.at(-1)).toBe('change:13:45');
});

test('says what is wrong with a typed time', async () => {
  const { root, picker } = await setup(html`
    <m3e-time-picker mode="input" hour-cycle="h12" value="07:07" min="06:00"></m3e-time-picker>
  `);
  picker.focus();
  await userEvent.keyboard('13{Tab}');
  await settled();
  expect(part(picker, '.problem').textContent).toBe('Enter a number from 1 to 12');
  expect(picker.validity.badInput).toBe(true);
  await expectAccessible(root);
  picker.focus();
  await userEvent.keyboard('5{Tab}');
  await settled();
  expect(part(picker, '.problem').textContent).toMatch(/^Choose 6:00\sAM or later$/);
  expect(picker.validity.rangeUnderflow).toBe(true);
  expect(picker.validity.badInput).toBe(false);
  picker.focus();
  await userEvent.keyboard('8{Tab}');
  await settled();
  expect(part(picker, '.problem').textContent).toBe('');
  expect(picker.validity.valid).toBe(true);
});

test('goes on to the minutes after an hour is picked', async () => {
  const { picker, events } = await dial();
  expect(focused(picker).dataset.unit).toBe('hour');
  expect(active(picker)).toBe('hour');
  await userEvent.click(number(picker, 9));
  expect(events, 'only OK changes the value').toEqual([]);
  await until(() => active(picker) === 'minute');
  await settled();
  expect(focused(picker).dataset.unit).toBe('minute');
  await userEvent.click(number(picker, 45));
  await wait(400);
  expect(active(picker)).toBe('minute');
  const closed = once(picker, 'closed');
  await userEvent.click(button(picker, 'OK'));
  expect(picker.value).toBe('09:45');
  expect(events).toEqual(['input:09:45', 'change:09:45']);
  await closed;
  expect(document.activeElement!.id).toBe('open');
});

test('keeps the value with Cancel and Escape', async () => {
  const { root, picker, events } = await dial();
  await userEvent.click(number(picker, 9));
  await userEvent.click(button(picker, 'Cancel'));
  expect(picker.open).toBe(false);
  await atRest(picker);
  const opened = once(picker, 'opened');
  await userEvent.click(root.querySelector('#open')!);
  await opened;
  expect(active(picker)).toBe('hour');
  expect(part(picker, '[data-unit="hour"]').textContent.trim()).toBe('07');
  await userEvent.keyboard('{Escape}');
  await until(() => !picker.open);
  expect(picker.value).toBe('07:20');
  expect(events).toEqual([]);
});

test('stays open if a listener refuses the time', async () => {
  const { picker } = await dial();
  picker.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(number(picker, 9));
  await userEvent.click(button(picker, 'OK'));
  expect(picker.value).toBe('07:20');
  expect(picker.open).toBe(true);
});

test('can be used with the keyboard alone', async () => {
  const { picker } = await dial();
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(focused(picker).ariaLabel).toBe('Hour 7 of 12');
  await userEvent.keyboard('{ArrowRight}{ArrowDown}');
  expect(focused(picker).ariaLabel).toBe('Hour 9 of 12');
  await userEvent.keyboard('{ArrowLeft}');
  expect(focused(picker).ariaLabel).toBe('Hour 8 of 12');
  await userEvent.keyboard('{Enter}');
  await until(() => active(picker) === 'minute');
  await settled();
  expect(focused(picker).ariaLabel).toBe('Minute 20 of 60');
  await userEvent.keyboard('{ArrowUp}{Shift>}{ArrowRight}{ArrowRight}{/Shift}');
  expect(focused(picker).ariaLabel).toBe('Minute 17 of 60');
  await userEvent.keyboard('{ArrowRight}');
  expect(focused(picker).ariaLabel).toBe('Minute 20 of 60');
  await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift} ');
  await settled();
  expect(part(picker, '[data-unit="minute"]').textContent.trim()).toBe('19');
  button(picker, 'OK').click();
  expect(picker.value).toBe('08:19');
});

test('the hand follows the pointer and springs to the number', async () => {
  const { picker } = await dial();
  pointer(picker, 'pointerdown', 210);
  pointer(picker, 'pointermove', 222);
  pointer(picker, 'pointermove', 250);
  await settled();
  expect(turned(angle(picker))).toBeCloseTo(250, 0);
  expect(part(picker, '[data-unit="hour"]').textContent.trim()).toBe('08');
  const { left, width, top, height } = box(part(picker, '.handle'));
  const face = box(part(picker, '.face'));
  const x = left + width / 2 - face.left - face.width / 2;
  const y = top + height / 2 - face.top - face.height / 2;
  expect(Math.hypot(x, y)).toBeCloseTo(102, 0);
  expect(turned((Math.atan2(x, -y) * 180) / Math.PI)).toBeCloseTo(250, 0);
  pointer(picker, 'pointerup', 250);
  expect(turned(angle(picker)), 'it starts where it is').toBeGreaterThan(245);
  const [spring] = part(picker, '.face').getAnimations();
  const frames = (spring!.effect as KeyframeEffect).getKeyframes();
  expect(turned(parseFloat(String(frames.at(-1)!['--m3e-dial-angle'])))).toBe(240);
  await until(() => active(picker) === 'minute');
});

test('the hand takes the shorter way without jumps', async () => {
  const { picker } = await dial({ value: '11:05' });
  const angles: number[] = [];
  const read = () => {
    angles.push(angle(picker));
    return angles.at(-1)!;
  };
  const moving = topSpeed(read, 1200);
  await userEvent.click(number(picker, 1));
  expect(await moving, 'from 11 over 12 to 1').toBeLessThan(2500);
  expect(Math.max(...angles) - Math.min(...angles)).toBeLessThan(90);
  await until(() => active(picker) === 'minute');
});

test('a number under the handle has the other colour exactly there', async () => {
  const { picker } = await dial();
  const lens = part(picker, '.lens');
  const clip = getComputedStyle(lens).clipPath;
  expect(clip).toContain('circle(24px');
  expect(lens.closest('[aria-hidden="true"]')).toBe(lens);
  const covered = lens.querySelectorAll('.numbers:not(.away) .number')[7]!;
  expect(getComputedStyle(covered).color).not.toBe(getComputedStyle(number(picker, 7)).color);
  expect(box(covered).left).toBe(box(number(picker, 7)).left);
});

test('has an inner ring for 24 hours', async () => {
  const { picker } = await dial({ hourCycle: 'h23', value: '20:00' });
  expect(number(picker, 20).ariaLabel).toBe('Hour 20');
  const face = box(part(picker, '.face'));
  const distance = (value: number) => {
    const { top, height } = box(number(picker, value));
    return Math.round(face.top + face.height / 2 - top - height / 2);
  };
  expect(distance(0)).toBe(102);
  expect(distance(12)).toBe(74);
  pointer(picker, 'pointerdown', 0, 70);
  pointer(picker, 'pointerup', 0, 70);
  await settled();
  expect(part(picker, '[data-unit="hour"]').textContent.trim()).toBe('12');
});

test('offers only what the limits and the step allow', async () => {
  const { picker } = await dial({
    hourCycle: 'h23',
    value: '10:15',
    min: '08:30',
    max: '17:00',
    step: 15,
  });
  expect(number(picker, 7).ariaDisabled).toBe('true');
  expect(number(picker, 8).ariaDisabled).toBe(null);
  expect(number(picker, 18).ariaDisabled).toBe('true');
  await userEvent.click(number(picker, 8));
  await until(() => active(picker) === 'minute');
  await settled();
  expect(part(picker, '[data-unit="minute"]').textContent.trim()).toBe('30');
  expect(
    [...picker.shadowRoot!.querySelectorAll('.numbers:not(.away) button')].map((item) =>
      item.textContent.trim(),
    ),
  ).toEqual(['00', '15', '30', '45']);
  pointer(picker, 'pointerdown', 20);
  pointer(picker, 'pointerup', 20);
  await settled();
  expect(part(picker, '[data-unit="minute"]').textContent.trim()).toBe('45');
});

test('scrolls back into the limits', async () => {
  const { picker } = await setup(html`
    <m3e-time-picker hour-cycle="h23" value="09:00" min="08:30" max="17:00"></m3e-time-picker>
  `);
  picker.focus();
  await userEvent.keyboard('{ArrowUp}');
  expect(picker.value).toBe('08:30');
  await userEvent.keyboard('{ArrowUp}');
  await wait(600);
  expect(picker.value).toBe('08:30');
  expect(part(picker, '[data-unit="hour"]')).toHaveProperty('value', '8');
});

test('switches off the half of the day that the limits rule out', async () => {
  const { root, picker, events } = await setup(html`
    <m3e-time-picker hour-cycle="h12" value="10:00" max="11:30"></m3e-time-picker>
  `);
  const [am, pm] = picker.shadowRoot!.querySelectorAll<HTMLButtonElement>('.period');
  expect([am!.disabled, pm!.disabled]).toEqual([false, true]);
  await expectAccessible(root);
  picker.focus();
  await userEvent.keyboard('p');
  expect(picker.value).toBe('10:00');
  expect(events).toEqual([]);
  picker.max = '12:00';
  await settled();
  expect(pm!.disabled).toBe(false);
  // A time outside of the limits: the way back can be reached with Tab.
  Object.assign(picker, { value: '15:00', max: '11:30' });
  await settled();
  expect([am!.tabIndex, pm!.tabIndex]).toEqual([0, -1]);
});

test('ends up on a minute of the step at the limits', async () => {
  const { picker } = await setup(html`
    <m3e-time-picker
      hour-cycle="h23"
      value="09:15"
      min="08:10"
      max="17:50"
      step="15"
    ></m3e-time-picker>
  `);
  picker.focus();
  await userEvent.keyboard('{ArrowUp}');
  await until(() => picker.value === '08:15');
  await userEvent.keyboard('{Tab}{ArrowUp}');
  await until(() => picker.value === '08:15');
});

test('has all minutes of a step that does not divide the hour', async () => {
  const { picker } = await setup(html`
    <m3e-time-picker hour-cycle="h23" value="09:00" step="25"></m3e-time-picker>
  `);
  picker.focus();
  await userEvent.keyboard('{Tab}{End}');
  expect(picker.value).toBe('09:50');
});

test('takes the time that it shows, also if the value is between two steps', async () => {
  const { picker, events } = await dialog({ mode: 'scroll', value: '10:07', step: 15 });
  expect(part(picker, '[data-unit="minute"]').ariaValueNow).toBe('0');
  await userEvent.click(button(picker, 'OK'));
  expect(events).toEqual(['input:10:00', 'change:10:00']);
});

test('takes nothing as no value', async () => {
  const { picker } = await setup(html`
    <m3e-time-picker value="10:00" min="08:00" max="12:00" step="15"></m3e-time-picker>
  `);
  for (const name of ['value', 'min', 'max', 'step']) picker.removeAttribute(name);
  await settled();
  expect([picker.value, picker.min, picker.max, picker.step]).toEqual(['', '', '', 1]);
  Object.assign(picker, { value: undefined, min: null, max: undefined, step: null });
  await settled();
  expect(picker.validity.valid).toBe(true);
});

test('takes the clock of the language', async () => {
  const { root } = await setup(html`
    <m3e-time-picker lang="en-US" value="15:30"></m3e-time-picker>
    <m3e-time-picker lang="de" value="15:30"></m3e-time-picker>
  `);
  const [american, german] = root.querySelectorAll('m3e-time-picker');
  expect(part(american!, '.periods')).not.toBe(null);
  expect(part(american!, '[data-unit="hour"]')).toHaveProperty('value', '3');
  expect(part(german!, '.periods')).toBe(null);
  expect(part(german!, '[data-unit="hour"]')).toHaveProperty('value', '15');
});

test('switches to typing and back without jumps', async () => {
  const { picker, events } = await dial({ orientation: 'vertical' });
  const surface = part(picker, '.picker');
  const speed = topSpeed(() => box(surface).height, 1500);
  for (let i = 0; i < 3; i++) {
    part(picker, '.toggle').click();
    await wait(80);
  }
  expect(await speed).toBeLessThan(4500);
  expect(picker.mode).toBe('input');
  expect(events).toHaveLength(3);
  await until(() => box(surface).height === 200);
  await until(() => !part(picker, '.face'));
  expect(focused(picker).dataset.unit).toBe('hour');
  expect(surface.getAnimations({ subtree: true })).toHaveLength(0);
});

test('chooses the layout that fits into the window', async () => {
  onTestFinished(() => page.viewport(1000, 800));
  await page.viewport(400, 800);
  const { picker } = await dial();
  const shown = () => part(picker, '.picker').className;
  expect(shown()).toContain('vertical');
  await page.viewport(800, 420);
  await until(() => shown().includes('horizontal'));
  await page.viewport(400, 300);
  await until(() => shown().includes('scroll'));
  expect(picker.mode).toBe('dial');
  await until(() => part(picker, '.face') === null);
});

test('takes part in forms', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-time-picker name="start" required hour-cycle="h23"></m3e-time-picker>
    </form>
  `);
  const picker = form.querySelector('m3e-time-picker')!;
  expect(new FormData(form).get('start')).toBe(null);
  expect(picker.validity.valueMissing).toBe(true);
  picker.value = '14:30';
  await settled();
  expect(new FormData(form).get('start')).toBe('14:30');
  expect(form.checkValidity()).toBe(true);
  picker.max = '12:00';
  await settled();
  expect(picker.validity.rangeOverflow).toBe(true);
  form.reset();
  await settled();
  expect(picker.value).toBe('');
});

test('opens next to its button', async () => {
  const { picker } = await dialog({ variant: 'docked', value: '10:00' });
  const anchor = document.querySelector('#open')!;
  expect(anchor.getAttribute('aria-expanded')).toBe('true');
  const { top } = box(part(picker, '.picker'));
  expect(top).toBeGreaterThanOrEqual(box(anchor).bottom);
  expect(top - box(anchor).bottom).toBeLessThan(12);
  const closed = once(picker, 'closed');
  await userEvent.keyboard('{Escape}');
  await closed;
  expect(document.activeElement).toBe(anchor);
});

test('survives being removed in the middle of everything', async () => {
  const { root, picker } = await dial();
  await userEvent.click(number(picker, 9));
  picker.remove();
  await wait(500);
  expect(active(picker)).toBe('hour');
  root.append(picker);
  await settled();
  picker.show();
  await once(picker, 'opened');
  await userEvent.click(part(picker, '.toggle'));
  await frame();
  picker.remove();
  root.append(picker);
  await atRest(picker);
  expect(part(picker, '.face')).toBe(null);
});

// A server writes English with the clock of 12 hours, and Lit has to find the same at first.
test('starts from the markup of a server, and corrects it', async () => {
  const root = await fixture(html`<div lang="de"></div>`);
  const picker = document.createElement('m3e-time-picker');
  picker.attachShadow({ mode: 'open' });
  picker.value = '14:30';
  const halves = () => picker.shadowRoot!.querySelectorAll('.period .part').length;
  const first = picker.updateComplete.then(halves);
  root.append(picker);
  expect(await first).toBe(2);
  await settled(root);
  expect(halves()).toBe(0);
  expect(picker.value).toBe('14:30');
});

test('opens with an anchor from outside of its shadow root', async () => {
  const root = await fixture(
    html`<div>
      <button>Time</button>
      <div></div>
    </div>`,
  );
  const [anchor, host] = root.children as unknown as [HTMLElement, HTMLElement];
  const picker = document.createElement('m3e-time-picker') as M3eTimePicker;
  picker.variant = 'modal';
  host.attachShadow({ mode: 'open' }).append(picker);
  picker.anchorElement = anchor;
  await picker.updateComplete;
  anchor.click();
  expect(picker.open).toBe(true);
  picker.hide();
});

test('has room for its labels with text of twice the size', async () => {
  document.documentElement.style.fontSize = '32px';
  onTestFinished(() => void document.documentElement.style.removeProperty('font-size'));
  const { picker } = await dialog({ value: '07:20' });
  const { right } = box(part(picker, '.picker'));
  for (const period of picker.shadowRoot!.querySelectorAll<HTMLElement>('.period .part')) {
    expect(period.scrollWidth).toBeLessThanOrEqual(period.clientWidth);
    expect(box(period).right).toBeLessThanOrEqual(right - 8);
  }
  picker.hourCycle = 'h23';
  await settled();
  await atRest(picker);
  expect(box(button(picker, 'OK')).right).toBeLessThanOrEqual(box(part(picker, '.picker')).right);
});
