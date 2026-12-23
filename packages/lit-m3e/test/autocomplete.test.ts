import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, onTestFinished, test, vi } from 'vitest';
import type { M3eAutocomplete } from '../src/autocomplete/autocomplete.js';
import '../src/autocomplete/autocomplete.js';
import '../src/button/button.js';
import type { M3eChip } from '../src/chip/chip.js';
import '../src/divider/divider.js';
import '../src/menu/menu.js';
import type { M3eMenu } from '../src/menu/menu.js';
import { expectAccessible, fixture, settled, wait } from './helpers.js';

const part = <T extends HTMLElement = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector<T>(selector)!;
const input = (el: Element) => part<HTMLInputElement>(el, '#control');
const menu = (el: Element) => part<M3eMenu>(el, 'm3e-menu');
const popup = (el: Element) => part(menu(el), '.popup');
const active = (el: Element) => input(el).ariaActiveDescendantElement;
const isOpen = (el: Element) => popup(el).matches(':popover-open');
const shown = (el: M3eAutocomplete) =>
  el.options.filter((option) => option.checkVisibility()).map((option) => option.label);
const chips = (el: Element) => [...el.shadowRoot!.querySelectorAll<M3eChip>('m3e-chip')];

const countries = (
  attributes: { strict?: boolean; multiple?: boolean; value?: string } = {},
) => html`
  <m3e-autocomplete
    name="country"
    label="Country"
    ?strict=${attributes.strict}
    ?multiple=${attributes.multiple}
    value=${attributes.value ?? ''}
  >
    <m3e-option value="fi">Finland</m3e-option>
    <m3e-option value="is">Iceland</m3e-option>
    <m3e-option value="ie">Ireland</m3e-option>
    <m3e-option value="se">Sweden</m3e-option>
  </m3e-autocomplete>
`;

const log = (el: M3eAutocomplete) => {
  const events: string[] = [];
  for (const type of ['input', 'change'])
    el.addEventListener(type, () => events.push(`${type}:${el.values.join()}`));
  return events;
};

test('is a combobox', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  await expectAccessible(el);
  const box = page.getByRole('combobox', { name: 'Country' });
  await expect.element(box).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(el);
  await wait(400);
  await expect.element(box).toHaveAttribute('aria-expanded', 'true');
  await expect.element(page.getByRole('listbox', { name: 'Country' })).toBeInTheDocument();
  expect(document.activeElement).toBe(el);
  await expectAccessible(el);
});

test('typing filters the list, without regard to case and accents', async () => {
  const el = await fixture<M3eAutocomplete>(html`
    <m3e-autocomplete label="City">
      <m3e-option>Malmö</m3e-option>
      <m3e-option hidden>Old Malmö</m3e-option>
      <m3e-option>São Paulo</m3e-option>
      <m3e-option>Paris</m3e-option>
    </m3e-autocomplete>
  `);
  el.focus();
  await settled();
  // The focus alone does not open it.
  expect(el.open).toBe(false);
  await userEvent.keyboard('MALMO');
  await settled();
  expect(el.open).toBe(true);
  expect(shown(el)).toEqual(['Malmö']);
  await userEvent.clear(input(el));
  await userEvent.keyboard('pa');
  await settled();
  expect(shown(el)).toEqual(['São Paulo', 'Paris']);
  el.filter = 'start';
  await settled();
  expect(shown(el)).toEqual(['Paris']);
  el.filter = (option, text) => option.label.length > text.length + 3;
  await settled();
  expect(shown(el)).toEqual(['São Paulo']);
  // What the page has hidden stays hidden.
  await userEvent.clear(input(el));
  await settled();
  expect(shown(el)).toEqual(['Malmö', 'São Paulo', 'Paris']);
});

test('any text is a value', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  const events = log(el);
  await userEvent.click(el);
  await userEvent.keyboard('No');
  expect(el.value).toBe('No');
  expect(el.text).toBe('No');
  await settled();
  // Nothing matches, so there is no list.
  await expect.poll(() => isOpen(el)).toBe(false);
  input(el).blur();
  expect(events).toEqual(['input:N', 'input:No', 'change:No']);

  // A text that is an option stands for it.
  await userEvent.click(el);
  await userEvent.clear(input(el));
  await userEvent.keyboard('sweden');
  expect(el.value).toBe('se');
  input(el).blur();
  await settled();
  expect(input(el).value).toBe('Sweden');
});

test('the text is there while the events fire', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  const texts: string[] = [];
  for (const type of ['input', 'change']) el.addEventListener(type, () => texts.push(el.text));
  el.focus();
  await userEvent.keyboard('Swe{ArrowDown}{Enter}');
  expect(texts).toEqual(['S', 'Sw', 'Swe', 'Sweden', 'Sweden']);
});

test('an option without a value empties the field', async () => {
  for (const strict of [false, true]) {
    const el = await fixture<M3eAutocomplete>(html`
      <m3e-autocomplete label="Team" ?strict=${strict}>
        <m3e-option value="">No team</m3e-option>
        <m3e-option value="r">Red</m3e-option>
      </m3e-autocomplete>
    `);
    expect(el.text).toBe('');
    el.focus();
    await userEvent.keyboard('Red');
    await userEvent.keyboard('{Enter}');
    expect(el.value).toBe('r');
    await userEvent.clear(el.shadowRoot!.querySelector('input')!);
    await userEvent.keyboard('no team{Tab}');
    await settled(el);
    expect([el.values, el.text]).toEqual([[], '']);
    el.remove();
  }
});

/** What happened with the focus in the middle of an update would cause a second one. */
test('Tab and a label reach the place for typing behind the chips', async () => {
  const root = await fixture(html`
    <div>
      <button>Before</button>
      <label for="to">To</label>
      <m3e-autocomplete id="to" multiple .values=${['Oslo', 'Lund']}></m3e-autocomplete>
      <button>After</button>
    </div>
  `);
  const el = root.querySelector<M3eAutocomplete>('m3e-autocomplete')!;
  const [before, after] = [...root.querySelectorAll('button')] as HTMLElement[];
  const typing = () => el.shadowRoot!.activeElement === input(el);
  await settled(el);
  await userEvent.click(root.querySelector('label')!);
  expect(typing()).toBe(true);
  before!.focus();
  // A chip has two stops at most.
  for (let i = 0; i < 3 && !typing(); i++) await userEvent.tab();
  expect(typing()).toBe(true);
  await userEvent.tab();
  expect(document.activeElement).toBe(after);
  // And back out, without a trap.
  for (let i = 0; i < 5 && document.activeElement !== before; i++)
    await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(before);
});

test('keeps the focus when what has it goes away', async () => {
  const warn = vi.spyOn(console, 'warn');
  onTestFinished(() => warn.mockRestore());
  const el = await fixture<M3eAutocomplete>(html`
    <m3e-autocomplete label="To" multiple>
      <m3e-option value="a">Alpha</m3e-option>
      <m3e-option value="b">Beta</m3e-option>
    </m3e-autocomplete>
  `);
  el.values = ['a', 'b'];
  await settled(el);
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(input(el));
  await userEvent.keyboard('{Backspace}{Backspace}');
  await vi.waitFor(() => expect(el.values).toEqual(['a']));
  await settled(el);
  expect(document.activeElement).toBe(el);
  expect(el.matches(':state(focused)')).toBe(true);
  el.multiple = false;
  await settled(el);
  expect(el.shadowRoot!.activeElement?.id).toBe('control');
  el.disabled = true;
  await settled(el);
  expect(el.matches(':state(focused)')).toBe(false);
  expect(warn.mock.calls.flat().join()).not.toContain('scheduled an update');
});

test('a click takes an option', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  const events = log(el);
  await userEvent.click(el);
  await userEvent.keyboard('i');
  await settled();
  await userEvent.click(page.getByRole('option', { name: 'Ireland' }));
  await settled();
  expect(el.value).toBe('ie');
  expect(input(el).value).toBe('Ireland');
  expect(el.open).toBe(false);
  expect(document.activeElement).toBe(el);
  expect(events).toEqual(['input:i', 'input:ie', 'change:ie']);
  input(el).blur();
  expect(events).toHaveLength(3);

  // All options are there again, with the chosen one marked.
  await userEvent.click(el);
  await settled();
  expect(shown(el)).toHaveLength(4);
  expect(el.selectedOptions.map((option) => option.label)).toEqual(['Ireland']);
});

test('works with the keyboard', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  const [finland, iceland, , sweden] = el.options;
  el.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settled();
  expect(active(el)).toBe(finland);
  await userEvent.keyboard('{ArrowDown}');
  expect(active(el)).toBe(iceland);
  expect(iceland!.matches(':state(keyboard)')).toBe(true);
  expect(input(el).value).toBe('');
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(el.value).toBe('is');
  expect(input(el).value).toBe('Iceland');
  expect(active(el)).toBe(null);

  await userEvent.clear(input(el));
  await settled();
  await userEvent.keyboard('{Escape}');
  await expect.poll(() => el.open).toBe(false);
  await userEvent.keyboard('{ArrowUp}');
  await settled();
  expect(active(el)).toBe(sweden);
  await userEvent.keyboard('{Tab}');
  expect(el.value).toBe('se');
  expect(el.open).toBe(false);
});

test('strict takes only options and highlights the best match', async () => {
  const el = await fixture<M3eAutocomplete>(countries({ strict: true, value: 'fi' }));
  const events = log(el);
  expect(input(el).value).toBe('Finland');
  await userEvent.click(el);
  await userEvent.clear(input(el));
  await userEvent.keyboard('land');
  await settled();
  // Not decided yet.
  expect(el.value).toBe('fi');
  await userEvent.clear(input(el));
  await userEvent.keyboard('i');
  await settled();
  expect(shown(el)).toEqual(['Finland', 'Iceland', 'Ireland']);
  expect(active(el)).toBe(el.options[1]);
  expect(el.options[1]!.matches(':state(active)')).toBe(true);
  await userEvent.keyboard('{Enter}');
  expect(el.value).toBe('is');
  expect(events.filter((type) => type.startsWith('change'))).toEqual(['change:is']);

  await userEvent.keyboard('xyz');
  await settled();
  await wait(400);
  expect(shown(el)).toEqual([]);
  await expect.element(page.getByRole('status')).toHaveTextContent('No results');
  await expectAccessible(el);
  input(el).blur();
  await settled();
  expect(input(el).value).toBe('Iceland');

  // Without text there is no choice.
  await userEvent.click(el);
  await userEvent.clear(input(el));
  input(el).blur();
  expect(el.value).toBe('');
  expect(events.at(-1)).toBe('change:');
});

test('hides groups and lines without matches', async () => {
  const el = await fixture<M3eAutocomplete>(html`
    <m3e-autocomplete label="Airport">
      <m3e-menu-group label="Sweden"><m3e-option>Arlanda</m3e-option></m3e-menu-group>
      <m3e-divider></m3e-divider>
      <m3e-menu-group label="Norway"><m3e-option>Gardermoen</m3e-option></m3e-menu-group>
    </m3e-autocomplete>
  `);
  await userEvent.click(el);
  await userEvent.keyboard('gard');
  await settled();
  const [sweden, norway] = el.querySelectorAll('m3e-menu-group');
  expect([sweden!.hidden, norway!.hidden]).toEqual([true, false]);
  expect(el.querySelector('m3e-divider')!.hidden).toBe(true);
  await userEvent.clear(input(el));
  await settled();
  expect(el.querySelector('m3e-divider')!.hidden).toBe(false);
  expect(sweden!.hidden).toBe(false);
});

test('shows options that arrive later', async () => {
  const el = await fixture<M3eAutocomplete>(
    html`<m3e-autocomplete label="River" filter="none" strict></m3e-autocomplete>`,
  );
  const show = (names: string[]) =>
    render(
      names.map((name) => html`<m3e-option>${name}</m3e-option>`),
      el,
    );
  await userEvent.click(el);
  await settled();
  expect(el.open).toBe(false);
  el.loading = true;
  await userEvent.keyboard('mi');
  await wait(300);
  expect(el.text).toBe('mi');
  expect(isOpen(el)).toBe(true);
  await expect.element(page.getByRole('status')).toHaveTextContent('Loading');
  await expectAccessible(el);
  show(['Mississippi', 'Missouri']);
  el.loading = false;
  await wait(50);
  expect(shown(el)).toEqual(['Mississippi', 'Missouri']);
  expect(active(el)).toBe(el.options[0]);
  await userEvent.keyboard('{ArrowDown}{Enter}');
  await settled();
  expect(el.value).toBe('Missouri');
  // The next search has other options, and the choice stays.
  show([]);
  await wait(20);
  expect(input(el).value).toBe('Missouri');
});

test('several values are chips', async () => {
  const el = await fixture<M3eAutocomplete>(countries({ multiple: true, strict: true }));
  const events = log(el);
  await userEvent.click(el);
  await userEvent.keyboard('swe{Enter}');
  await settled();
  expect(el.values).toEqual(['se']);
  expect(chips(el).map((chip) => chip.textContent!.trim())).toEqual(['Sweden']);
  expect(input(el).value).toBe('');
  // Ready for the next one.
  expect(document.activeElement).toBe(el);
  await userEvent.keyboard('fin{Enter}');
  await settled();
  expect(el.values).toEqual(['se', 'fi']);
  await wait(500);
  await expectAccessible(el);

  // Backspace goes to the last chip, and removes it.
  await userEvent.keyboard('{Backspace}');
  expect(el.values).toHaveLength(2);
  expect(el.shadowRoot!.activeElement).toBe(chips(el)[1]);
  await userEvent.keyboard('{Backspace}');
  expect(el.values).toEqual(['se']);
  expect(events.filter((type) => type.startsWith('change'))).toEqual([
    'change:se',
    'change:se,fi',
    'change:se',
  ]);
  expect(el.selectedOptions.map((option) => option.label)).toEqual(['Sweden']);
});

test('several values can be free text', async () => {
  const el = await fixture<M3eAutocomplete>(countries({ multiple: true }));
  await userEvent.click(el);
  await userEvent.keyboard('Narnia{Enter}iceland{Enter}Oz');
  input(el).blur();
  expect(el.values).toEqual(['Narnia', 'is', 'Oz']);
  await settled();
  expect(chips(el).map((chip) => chip.textContent!.trim())).toEqual(['Narnia', 'Iceland', 'Oz']);
});

test('takes part in a form', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      ${countries({ strict: true, value: 'se' })}
      <m3e-autocomplete name="guest" label="Guests" multiple></m3e-autocomplete>
      <button name="go" value="1">Go</button>
    </form>
  `);
  let submits = 0;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submits++;
  });
  const [country, guests] = form.querySelectorAll('m3e-autocomplete');
  const data = () => [...new FormData(form)].map((entry) => entry.join('='));
  expect(data()).toEqual(['country=se']);
  guests!.values = ['Mina', 'Ziad'];
  country!.value = 'fi';
  await settled();
  expect(input(country!).value).toBe('Finland');
  expect(data()).toEqual(['country=fi', 'guest=Mina', 'guest=Ziad']);

  // Enter takes the option first, and submits when nothing is left to do.
  await userEvent.click(country!);
  await userEvent.clear(input(country!));
  await userEvent.keyboard('ire{Enter}');
  await wait(20);
  expect(submits).toBe(0);
  expect(country!.value).toBe('ie');
  await userEvent.keyboard('{Enter}');
  await wait(20);
  expect(submits).toBe(1);

  form.reset();
  await settled();
  expect(data()).toEqual(['country=se']);
  expect(input(country!).value).toBe('Sweden');
});

test('shows that a choice is missing', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <m3e-autocomplete label="City" strict required
        ><m3e-option>Lund</m3e-option></m3e-autocomplete
      >
      <m3e-button type="submit">Send</m3e-button>
    </form>
  `);
  const el = form.querySelector('m3e-autocomplete')!;
  await userEvent.click(form.querySelector('m3e-button')!);
  await wait(400);
  expect(document.activeElement).toBe(el);
  expect(part(el, '#message').textContent!.trim()).toBe(el.validationMessage);
  await userEvent.keyboard('lund{Enter}');
  await settled();
  expect(el.validity.valid).toBe(true);
  expect(part(el, '#message').textContent!.trim()).toBe('');
});

test('a value set by the page replaces the text', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  await userEvent.click(el);
  await userEvent.keyboard('fin');
  el.value = 'se';
  await settled();
  expect(input(el).value).toBe('Sweden');
  el.value = 'Atlantis';
  await settled();
  expect(input(el).value).toBe('Atlantis');
});

test('can be cleared', async () => {
  const el = await fixture<M3eAutocomplete>(html`
    <m3e-autocomplete label="City" clearable value="Oslo"></m3e-autocomplete>
  `);
  const events = log(el);
  await userEvent.click(input(el));
  await wait(200);
  await userEvent.click(part(el, '.clear'));
  await settled();
  expect(input(el).value).toBe('');
  expect(el.value).toBe('');
  expect(events).toEqual(['input:', 'change:']);
});

test('hands attributes to the control, and works from right to left', async () => {
  document.documentElement.dir = 'rtl';
  onTestFinished(() => document.documentElement.removeAttribute('dir'));
  const el = await fixture<M3eAutocomplete>(html`
    <m3e-autocomplete label="City" inputmode="search" multiple .values=${['Oslo', 'Lund']}>
    </m3e-autocomplete>
  `);
  expect(input(el).getAttribute('inputmode')).toBe('search');
  await wait(100);
  const [first, second] = chips(el).map((chip) => chip.getBoundingClientRect());
  const field = part(el, '.field').getBoundingClientRect();
  expect(field.right - first!.right).toBe(16);
  expect(second!.right).toBeLessThan(first!.left);
});

test('can be removed while the list opens', async () => {
  const el = await fixture<M3eAutocomplete>(countries());
  const parent = el.parentElement!;
  await userEvent.click(el);
  await userEvent.keyboard('s');
  el.remove();
  parent.append(el);
  await wait(50);
  expect(isOpen(el)).toBe(false);
  await userEvent.click(el);
  await wait(500);
  expect(isOpen(el)).toBe(true);
});
