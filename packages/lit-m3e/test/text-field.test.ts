import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, onTestFinished, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/icon-button/icon-button.js';
import type { M3eTextField } from '../src/text-field/text-field.js';
import '../src/text-field/text-field.js';
import { expectAccessible, fixture, record, settled, wait } from './helpers.js';

const part = <T extends HTMLElement = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector<T>(selector)!;
const input = (el: Element) => part<HTMLInputElement>(el, '#control');
const box = (el: Element) => el.getBoundingClientRect();
const label = (el: Element) => box(part(el, '.label'));
const middle = (el: Element) =>
  (label(el).top + label(el).bottom) / 2 - box(part(el, '.field')).top;
const message = (el: Element) => part(el, '#message').textContent!.trim();

test('is a labelled text box', async () => {
  const el = await fixture<M3eTextField>(html`
    <m3e-text-field label="Name" supporting-text="As in the passport" required></m3e-text-field>
  `);
  await expectAccessible(el);
  const control = page.getByRole('textbox', { name: 'Name' });
  await expect.element(control).toBeVisible();
  await expect.element(control).toHaveAccessibleDescription('As in the passport');
  expect(input(el).required).toBe(true);
  el.focus();
  expect(document.activeElement).toBe(el);
  expect(el.shadowRoot!.activeElement).toBe(input(el));
});

test('has the measures of the specification', async () => {
  const root = await fixture(html`
    <div>
      <m3e-text-field label="Name"></m3e-text-field>
      <m3e-text-field label="Name" value="Elin" clearable>
        <svg slot="leading-icon" width="24" height="24"></svg>
      </m3e-text-field>
      <m3e-text-field label="Name" value="Elin" supporting-text="Help"></m3e-text-field>
    </div>
  `);
  const [resting, icons, help] = root.querySelectorAll('m3e-text-field');
  const field = box(part(resting!, '.field'));
  expect(field.height).toBeCloseTo(56, 1);
  expect(middle(resting!)).toBeCloseTo(28, 1);
  expect(label(resting!).left - field.left).toBeCloseTo(16, 1);
  expect(getComputedStyle(part(resting!, '.label')).fontSize).toBe('16px');

  const wide = box(part(icons!, '.field'));
  expect(middle(icons!)).toBeCloseTo(16, 1);
  expect(getComputedStyle(part(icons!, '.label')).fontSize).toBe('11px');
  expect(box(icons!.querySelector('svg')!).left - wide.left).toBeCloseTo(16, 1);
  expect(label(icons!).left - wide.left).toBeCloseTo(16 + 24 + 16, 1);
  expect(box(input(icons!)).top - wide.top).toBeCloseTo(24, 1);
  expect(box(input(icons!)).height).toBeCloseTo(24, 1);
  // The clear button is larger than its place of 24px.
  expect(wide.right - box(part(icons!, '.clear')).right).toBeCloseTo(8, 1);
  expect(box(input(icons!)).right).toBeCloseTo(wide.right - 16 - 24 - 16, 1);

  expect(box(part(help!, '.supporting')).top - box(part(help!, '.field')).bottom).toBeCloseTo(2, 1);
  expect(box(help!).height).toBeCloseTo(56 + 2 + 16, 1);
});

test('typing fires input and change', async () => {
  const el = await fixture<M3eTextField>(html`<m3e-text-field label="Name"></m3e-text-field>`);
  const events: string[] = [];
  for (const type of ['input', 'change'])
    el.addEventListener(type, (e) => events.push(`${type}:${(e.target as M3eTextField).value}`));
  await userEvent.click(el);
  await userEvent.keyboard('Hi');
  expect(el.value).toBe('Hi');
  expect(events).toEqual(['input:H', 'input:Hi']);
  input(el).blur();
  expect(events.at(-1)).toBe('change:Hi');
  el.value = 'Script';
  await el.updateComplete;
  expect(input(el).value).toBe('Script');
  expect(events).toHaveLength(3);
});

test('the label moves up with the focus or a value, and only then', async () => {
  const el = await fixture<M3eTextField>(html`<m3e-text-field label="Name"></m3e-text-field>`);
  expect(part(el, '.label').getAnimations()).toEqual([]);
  el.focus();
  await el.updateComplete;
  expect(middle(el)).toBeGreaterThan(20);
  expect(el.matches(':state(floating)')).toBe(true);

  // Turn around in the middle.
  const animations = () => part(el, '.label').getAnimations();
  for (const animation of animations()) {
    animation.pause();
    animation.currentTime = 60;
  }
  const before = middle(el);
  expect(before).toBeLessThan(28);
  input(el).blur();
  await el.updateComplete;
  for (const animation of animations()) {
    animation.pause();
    animation.currentTime = 0;
  }
  expect(middle(el)).toBeCloseTo(before, 0);
  for (const animation of animations()) animation.finish();
  await vi.waitFor(() => expect(animations()).toEqual([]));
  expect(middle(el)).toBe(28);
  expect(part(el, '.label').getAnimations()).toEqual([]);

  el.value = 'Elin';
  await el.updateComplete;
  await vi.waitFor(() => expect(middle(el)).toBe(16));
});

test('there is no motion on the first render', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field label="Name" value="Elin"></m3e-text-field>`,
  );
  expect(middle(el)).toBe(16);
  expect(part(el, '.label').getAnimations()).toEqual([]);
});

test('a press on the container focuses the control, a button keeps its press', async () => {
  let clicks = 0;
  const el = await fixture<M3eTextField>(html`
    <m3e-text-field label="Place">
      <m3e-icon-button slot="trailing-icon" aria-label="Here" @click=${() => clicks++}>
        <svg></svg>
      </m3e-icon-button>
    </m3e-text-field>
  `);
  await expectAccessible(el);
  await userEvent.click(part(el, '.field'), { position: { x: 4, y: 50 } });
  expect(document.activeElement).toBe(el);
  await userEvent.click(el.querySelector('m3e-icon-button')!);
  expect(clicks).toBe(1);
});

test('no value is an empty one', async () => {
  const el = await fixture<M3eTextField>(html`<m3e-text-field label="A"></m3e-text-field>`);
  for (const [value, text] of [
    [null, ''],
    ['x', 'x'],
    [undefined, ''],
    [0, '0'],
  ] as const) {
    el.value = value as string;
    await el.updateComplete;
    expect([el.value, input(el).value]).toEqual([text, text]);
    expect(el.matches(':state(floating)')).toBe(text !== '');
  }
});

test('the clear button empties the field and keeps the focus', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field label="Search" value="Cake" clearable></m3e-text-field>`,
  );
  const events: string[] = [];
  for (const type of ['input', 'change']) el.addEventListener(type, () => events.push(type));
  const clear = part(el, '.clear');
  expect(getComputedStyle(clear).visibility).toBe('hidden');
  await userEvent.click(input(el));
  await wait(200);
  expect(getComputedStyle(clear).visibility).toBe('visible');
  await expectAccessible(el);
  await userEvent.click(clear);
  expect(el.value).toBe('');
  expect(events).toEqual(['input', 'change']);
  expect(el.shadowRoot!.activeElement).toBe(input(el));
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-text-field name="city" label="City" value="Lund"></m3e-text-field>
      <m3e-text-field name="off" label="Off" value="x" disabled></m3e-text-field>
      <fieldset disabled>
        <m3e-text-field name="out" label="Out" value="x"></m3e-text-field>
      </fieldset>
    </form>
  `);
  const [city, off] = form.querySelectorAll('m3e-text-field');
  const data = () => Object.fromEntries(new FormData(form));
  expect(data()).toEqual({ city: 'Lund' });
  city!.value = 'Umeå';
  expect(data()).toEqual({ city: 'Umeå' });
  expect(input(off!).disabled).toBe(true);
  form.reset();
  expect(city!.value).toBe('Lund');
  city!.formStateRestoreCallback('Gävle');
  expect(data()).toEqual({ city: 'Gävle' });
});

test('checks the value like a native input', async () => {
  const el = await fixture<M3eTextField>(html`<m3e-text-field label="X"></m3e-text-field>`);
  expect(el.checkValidity()).toBe(true);
  el.required = true;
  expect(el.validity.valueMissing).toBe(true);
  expect(el.validationMessage).not.toBe('');
  el.value = 'abc';
  expect(el.validity.valid).toBe(true);
  el.pattern = '[0-9]+';
  expect(el.validity.patternMismatch).toBe(true);
  el.pattern = undefined;
  el.type = 'email';
  expect(el.validity.typeMismatch).toBe(true);
  el.type = 'number';
  el.max = '5';
  el.value = '7';
  expect(el.validity.rangeOverflow).toBe(true);
  el.value = '4';
  expect(el.validity.valid).toBe(true);
  el.setCustomValidity('Not today');
  expect(el.validity.customError).toBe(true);
  expect(el.validationMessage).toBe('Not today');
  el.setCustomValidity('');
  expect(el.checkValidity()).toBe(true);
});

const required = () => html`
  <form>
    <m3e-text-field name="a" label="A" value="x" required></m3e-text-field>
    <m3e-text-field name="b" label="B" supporting-text="Help" required></m3e-text-field>
    <m3e-text-field name="c" label="C" error-text="Say something" required></m3e-text-field>
    <button>Native</button>
    <m3e-button type="submit">Send</m3e-button>
  </form>
`;

for (const button of ['button', 'm3e-button']) {
  test(`shows what is wrong after a submit with ${button}`, async () => {
    const form = await fixture<HTMLFormElement>(required());
    let submits = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submits++;
    });
    const [a, b, c] = form.querySelectorAll('m3e-text-field');

    // To ask is not to show: pages do it while people type.
    expect(form.checkValidity()).toBe(false);
    await settled(form);
    expect(message(b!)).toBe('');

    await userEvent.click(form.querySelector(button)!);
    await wait(20);
    await settled(form);
    expect(submits).toBe(0);
    expect(document.activeElement).toBe(b);
    expect(message(a!)).toBe('');
    expect(message(b!)).toBe(b!.validationMessage);
    expect(message(c!)).toBe('Say something');
    expect(input(b!).getAttribute('aria-invalid')).toBe('true');
    expect(b!.matches(':state(error)')).toBe(true);
    // The message fades in.
    await wait(300);
    await expectAccessible(form);
    await expect
      .element(page.getByRole('textbox', { name: 'B' }))
      .toHaveAccessibleDescription(b!.validationMessage);

    // It goes away when the value is right.
    await userEvent.keyboard('y');
    await settled(form);
    expect(message(b!)).toBe('');
    expect(b!.matches(':state(error)')).toBe(false);
    form.reset();
    await settled(form);
    expect(message(c!)).toBe('');

    b!.value = c!.value = 'z';
    await userEvent.click(form.querySelector(button)!);
    await wait(20);
    expect(submits).toBe(1);
  });
}

test('Enter submits, except in several lines', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-text-field name="a" label="A" value="x"></m3e-text-field>
      <m3e-text-field name="b" label="B" type="textarea"></m3e-text-field>
      <button name="go" value="1">Go</button>
    </form>
  `);
  const submits: (string | null)[] = [];
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits.push((event.submitter as HTMLButtonElement | null)?.name ?? null);
  });
  const [a, b] = form.querySelectorAll('m3e-text-field');
  a!.focus();
  await userEvent.keyboard('{Enter}');
  await wait(20);
  expect(submits).toEqual(['go']);
  b!.focus();
  await userEvent.keyboard('one{Enter}two');
  await wait(20);
  expect(b!.value).toBe('one\ntwo');
  expect(submits).toHaveLength(1);
});

test('Enter without a submit button submits only if there is nothing else to fill in', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-text-field label="A"></m3e-text-field>
      <m3e-text-field label="B" type="textarea"></m3e-text-field>
      <m3e-button>Preview</m3e-button>
    </form>
  `);
  let submits = 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits += 1;
  });
  const enter = async () => {
    form.querySelector('m3e-text-field')!.focus();
    await userEvent.keyboard('{Enter}');
    await wait(20);
    return submits;
  };
  expect(await enter()).toBe(1);
  const other = document.createElement('input');
  form.append(other);
  expect(await enter()).toBe(1);
  other.type = 'checkbox';
  expect(await enter()).toBe(2);
  const button = document.createElement('m3e-button');
  button.type = 'submit';
  button.disabled = true;
  form.append(button);
  await settled(form);
  expect(await enter()).toBe(2);
});

test('the Enter key of an input method does not submit', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form><m3e-text-field label="A"></m3e-text-field></form>
  `);
  let submits = 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits += 1;
  });
  // The second one is from Safari, after the end of the composition.
  for (const detail of [{ isComposing: true }, { keyCode: 229 }, {}]) {
    input(form.querySelector('m3e-text-field')!).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, ...detail }),
    );
    await wait(20);
  }
  expect(submits).toBe(1);
});

test('a failed submit focuses the first problem, wherever it is', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <fieldset>
        <m3e-text-field label="A" required></m3e-text-field>
        <m3e-text-field label="B" required></m3e-text-field>
      </fieldset>
      <input aria-label="C" required />
      <m3e-button type="submit">Go</m3e-button>
    </form>
  `);
  const [a, b] = form.querySelectorAll('m3e-text-field');
  const submit = async () => {
    await userEvent.click(form.querySelector('m3e-button')!);
    await wait(50);
  };
  await submit();
  expect(document.activeElement).toBe(a);
  a!.value = 'x';
  await submit();
  expect(document.activeElement).toBe(b);
  expect(message(b!)).not.toBe('');
  // Below the native control, which the browser focuses on its own.
  form.append(b!);
  await submit();
  expect(document.activeElement).toBe(form.querySelector('input'));
});

test('text and label have room for each other in any size', async () => {
  const root = await fixture(html`
    <div>
      <m3e-text-field label="Name" value="Elin"></m3e-text-field>
      <m3e-text-field label="Name" value="Elin" type="textarea"></m3e-text-field>
      <m3e-text-field label="Name" value="Elin" baseline></m3e-text-field>
      <m3e-text-field label="Name" value="Elin" baseline variant="outlined"></m3e-text-field>
      <m3e-text-field label="Name"></m3e-text-field>
    </div>
  `);
  document.documentElement.style.fontSize = '32px';
  onTestFinished(() => void (document.documentElement.style.fontSize = ''));
  const [filled, area, baseline, outlined, resting] = root.querySelectorAll('m3e-text-field');
  for (const el of [filled!, area!, baseline!]) {
    const field = box(part(el, '.field'));
    expect(field.height).toBe(8 + 32 + 48 + 8);
    expect(label(el).top - field.top).toBe(8);
    expect(label(el).bottom).toBe(box(input(el)).top);
  }
  // On the edge.
  expect(middle(outlined!)).toBe(0);
  expect(middle(resting!)).toBe(48);
});

test('shows an own error', async () => {
  const el = await fixture<M3eTextField>(html`
    <m3e-text-field
      label="Email"
      value="elin@"
      supporting-text="For the receipt"
      error-text="Add the part after @"
    ></m3e-text-field>
  `);
  expect(message(el)).toBe('');
  const before = box(el).height;
  el.error = true;
  await el.updateComplete;
  expect(message(el)).toBe('Add the part after @');
  expect(box(el).height).toBe(before);
  await expectAccessible(el);
  await expect.element(page.getByRole('alert')).toHaveTextContent('Add the part after @');
  await expect.element(page.getByRole('img', { name: 'Error' })).toBeVisible();
});

test('several lines grow with the text up to a limit', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field type="textarea" label="Note" max-rows="3"></m3e-text-field>`,
  );
  const height = () => box(part(el, '.field')).height;
  expect(height()).toBe(56);
  await userEvent.click(el);
  await userEvent.keyboard('1{Enter}2');
  await el.updateComplete;
  expect(height()).toBe(80);
  await userEvent.keyboard('{Enter}3{Enter}4{Enter}5');
  await el.updateComplete;
  expect(height()).toBe(104);
  el.rows = 4;
  el.maxRows = 4;
  el.value = '';
  await el.updateComplete;
  expect(height()).toBe(128);
  await expectAccessible(el);
});

test('several lines grow in a browser without field-sizing', async () => {
  const { supports } = CSS;
  CSS.supports = () => false;
  onTestFinished(() => void (CSS.supports = supports));
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field type="textarea" label="Note" max-rows="3"></m3e-text-field>`,
  );
  const control = part<HTMLTextAreaElement>(el, '.control');
  control.style.setProperty('field-sizing', 'fixed');
  const height = () => box(part(el, '.field')).height;
  for (const [value, expected] of [
    ['1\n2', 80],
    ['1\n2\n3\n4\n5', 104],
    ['1', 56],
  ] as const) {
    el.value = value;
    await el.updateComplete;
    expect(height()).toBe(expected);
  }
});

test('counts characters', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field label="Name" maxlength="5" counter></m3e-text-field>`,
  );
  await userEvent.click(el);
  await userEvent.keyboard('Christopher');
  await el.updateComplete;
  expect(el.value).toBe('Chris');
  expect(part(el, '.counter').textContent).toContain('5/5');
  await expect
    .element(page.getByRole('textbox'))
    .toHaveAccessibleDescription('5 of 5 characters entered');
});

test('reveals a password and keeps the caret', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field label="Password" type="password" value="secret" reveal></m3e-text-field>`,
  );
  await expectAccessible(el);
  await userEvent.click(input(el));
  el.setSelectionRange(2, 4);
  await userEvent.click(page.getByRole('button', { name: 'Show password' }));
  await settled();
  expect(input(el).type).toBe('text');
  await expect.element(page.getByRole('button', { name: 'Hide password' })).toBeVisible();
  expect([el.selectionStart, el.selectionEnd]).toEqual([2, 4]);
});

test('has the methods of a native input', async () => {
  const el = await fixture<M3eTextField>(
    html`<m3e-text-field label="X" value="Hello world"></m3e-text-field>`,
  );
  el.setSelectionRange(0, 5);
  el.setRangeText('Bye');
  expect(el.value).toBe('Bye world');
  el.select();
  expect([el.selectionStart, el.selectionEnd]).toEqual([0, 9]);
  el.type = 'number';
  el.value = '4';
  await el.updateComplete;
  el.stepUp();
  expect(el.value).toBe('5');
  el.stepDown(2);
  expect(el.valueAsNumber).toBe(3);
});

test('hands attributes to the control', async () => {
  const el = await fixture<M3eTextField>(html`
    <m3e-text-field
      aria-label="Code"
      inputmode="numeric"
      enterkeyhint="next"
      autocomplete="one-time-code"
      spellcheck="false"
    ></m3e-text-field>
  `);
  const names = ['inputmode', 'enterkeyhint', 'autocomplete', 'spellcheck', 'aria-label'];
  expect(names.map((name) => input(el).getAttribute(name))).toEqual([
    'numeric',
    'next',
    'one-time-code',
    'false',
    'Code',
  ]);
  el.inputMode = 'decimal';
  el.setAttribute('aria-label', 'Amount');
  await el.updateComplete;
  expect(input(el).inputMode).toBe('decimal');
  expect(input(el).getAttribute('aria-label')).toBe('Amount');
  // Without a label inside, the text is in the middle.
  expect(box(input(el)).top - box(el).top).toBe(16);
});

test('takes its name from a label around it', async () => {
  const root = await fixture(html`
    <div><label for="city">City</label><m3e-text-field id="city"></m3e-text-field></div>
  `);
  await expect.element(page.getByRole('textbox', { name: 'City' })).toBeVisible();
  await userEvent.click(root.querySelector('label')!);
  expect(document.activeElement).toBe(root.querySelector('#city'));
});

test('mirrors for languages from right to left, but not addresses', async () => {
  document.documentElement.dir = 'rtl';
  onTestFinished(() => document.documentElement.removeAttribute('dir'));
  const root = await fixture(html`
    <div>
      <m3e-text-field label="Name" value="אלין"></m3e-text-field>
      <m3e-text-field label="Email" type="email" value="elin@example.com"></m3e-text-field>
    </div>
  `);
  const [name, email] = root.querySelectorAll('m3e-text-field');
  expect(box(name!).right - label(name!).right).toBeCloseTo(16, 1);
  expect(getComputedStyle(input(name!)).direction).toBe('rtl');
  expect(getComputedStyle(input(email!)).direction).toBe('ltr');
  expect(getComputedStyle(input(email!)).textAlign).toBe('right');
});

test('the outline of the baseline style opens for the label', async () => {
  const el = await fixture<M3eTextField>(html`
    <m3e-text-field baseline variant="outlined" label="Name"></m3e-text-field>
  `);
  const gap = () => {
    const path = getComputedStyle(part(el, '.outline')).clipPath;
    const points = path.match(/[\d.]+px|[\d.]+%/g)!.map(parseFloat);
    return points[6]! - points[2]!;
  };
  expect(gap()).toBe(0);
  el.focus();
  await el.updateComplete;
  const values = await record(gap, 60);
  expect(values[0]!).toBeLessThan(label(el).width);
  await wait(500);
  expect(gap()).toBeCloseTo(part(el, '.label').offsetWidth + 8, 0);
  // Its middle is on the edge.
  expect(middle(el)).toBe(0);
});

test('can be removed in the middle of the motion', async () => {
  const el = await fixture<M3eTextField>(html`<m3e-text-field label="Name"></m3e-text-field>`);
  const parent = el.parentElement!;
  el.focus();
  await el.updateComplete;
  el.remove();
  parent.append(el);
  await wait(400);
  expect(middle(el)).toBe(28);
});
