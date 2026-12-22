import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, test, vi } from 'vitest';
import '../src/chip/chip.js';
import '../src/menu/menu.js';
import type { M3eChip, M3eChipSet } from '../src/chip/chip.js';
import type { M3eMenu } from '../src/menu/menu.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { rest, watch } from './selection-helpers.js';

// Wide enough for chips with two actions.
beforeEach(() => page.viewport(800, 600));

const part = (el: M3eChip, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

const second = (el: M3eChip) => part(el, '.second');

const key = (el: Element, name: string) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }),
  );

/** Left edge and width of what is on screen. */
const visible = (el: M3eChip) => part(el, '.box').getBoundingClientRect();

const labelStart = (el: M3eChip) => part(el, '.label').getBoundingClientRect().left;

/** After the next frame: the observers that start the motion run between its callbacks and paint. */
const painted = async () => {
  await frame();
  await wait(0);
};

/** What is on screen on every frame. */
async function film(read: () => number, ms: number) {
  const values: number[] = [];
  for (const end = performance.now() + ms; performance.now() < end;) {
    await painted();
    values.push(read());
  }
  return values;
}

const filters = (properties: { selection?: string; required?: boolean; dir?: string } = {}) =>
  fixture<M3eChipSet>(html`
    <m3e-chip-set
      aria-label="Places"
      dir=${properties.dir ?? 'ltr'}
      selection=${properties.selection ?? 'none'}
      ?required=${properties.required}
    >
      <m3e-chip selected>Restaurants</m3e-chip>
      <m3e-chip>Museums</m3e-chip>
      <m3e-chip>Parks</m3e-chip>
    </m3e-chip-set>
  `);

const people = () =>
  fixture<M3eChipSet>(html`
    <m3e-chip-set aria-label="To" @remove=${(e: Event) => (e.target as Element).remove()}>
      <m3e-chip variant="input" removable>Ali Connors</m3e-chip>
      <m3e-chip variant="input" removable>Sandra Adams</m3e-chip>
      <m3e-chip variant="input" removable>Trevor Hansen</m3e-chip>
    </m3e-chip-set>
  `);

test('has the measurements of the specs', async () => {
  const set = await filters();
  const [on, off] = set.chips as [M3eChip, M3eChip];
  const style = (el: M3eChip) => getComputedStyle(part(el, '.surface'));
  expect(on.offsetHeight).toBe(32);
  expect(labelStart(on) - visible(on).left).toBe(8 + 18 + 4);
  expect(labelStart(off) - visible(off).left).toBe(16);
  expect(visible(on).right - part(on, '.label').getBoundingClientRect().right).toBeCloseTo(16, 1);
  expect(style(off).borderTopLeftRadius).toBe('12px');
  expect(parseFloat(style(on).borderTopLeftRadius)).toBeGreaterThanOrEqual(16);
  expect(visible(off).left - visible(on).right).toBeCloseTo(8, 1);
});

test('filter chips select on their own', async () => {
  const set = await filters();
  const events: string[] = [];
  for (const type of ['input', 'change'])
    set.addEventListener(type, (e) => events.push(`${type}:${(e.target as M3eChip).label}`));
  const chip = page.getByRole('button', { name: 'Museums' });
  await expect.element(chip).toHaveAttribute('aria-pressed', 'false');
  await userEvent.click(chip);
  await expect.element(chip).toHaveAttribute('aria-pressed', 'true');
  expect(events).toEqual(['input:Museums', 'change:Museums']);
  expect(set.selectedChips.map((c) => c.label)).toEqual(['Restaurants', 'Museums']);
  await userEvent.keyboard(' ');
  await userEvent.keyboard('{Enter}');
  expect(events.length).toBe(6);
  await expectAccessible(set);
});

test('a cancelled change keeps the previous state', async () => {
  const set = await filters({ selection: 'single' });
  set.addEventListener('change', (e) => e.preventDefault());
  await userEvent.click(set.chips[1]!);
  expect(set.selectedChips).toEqual([set.chips[0]]);
});

test('one at a time, like radio buttons', async () => {
  const set = await filters({ selection: 'single' });
  expect(page.getByRole('radiogroup', { name: 'Places' }).element()).toBe(set);
  const [a, b] = set.chips as [M3eChip, M3eChip];
  expect([a.getAttribute('role'), a.getAttribute('aria-checked')]).toEqual(['radio', 'true']);
  expect(a.hasAttribute('aria-pressed')).toBe(false);
  await userEvent.click(b);
  await settled();
  expect(set.selectedChips).toEqual([b]);
  expect(a.getAttribute('aria-checked')).toBe('false');
  await expectAccessible(set);
  // Nothing says that one has to be selected.
  await userEvent.click(b);
  expect(set.selectedChips).toEqual([]);
  set.required = true;
  await settled();
  await userEvent.click(b);
  await userEvent.click(b);
  expect(set.selectedChips).toEqual([b]);
  // The page can select one as well.
  a.selected = true;
  await settled();
  expect(set.selectedChips).toEqual([a]);
});

test('is one stop for Tab, and arrow keys move', async () => {
  const set = await filters();
  const [a, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  await userEvent.tab();
  expect(document.activeElement).toBe(a);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(b);
  await userEvent.keyboard('{End}');
  expect(document.activeElement).toBe(c);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(c);
  await userEvent.keyboard('{Home}');
  expect(document.activeElement).toBe(a);
  expect(set.chips.map((chip) => chip.tabIndex)).toEqual([0, -1, -1]);
  set.dir = 'rtl';
  await userEvent.keyboard('{ArrowLeft}');
  expect(document.activeElement).toBe(b);
});

test('skips disabled chips', async () => {
  const set = await filters();
  const [a, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  b.disabled = true;
  await settled();
  a.focus();
  key(a, 'ArrowRight');
  expect(document.activeElement).toBe(c);
  b.click();
  expect(b.selected).toBe(false);
});

test('a removable chip holds two buttons', async () => {
  const set = await people();
  const [a] = set.chips as [M3eChip];
  expect(a.hasAttribute('role')).toBe(false);
  expect(a.hasAttribute('tabindex')).toBe(false);
  await expect
    .element(page.getByRole('button', { name: 'Ali Connors', exact: true }))
    .toBeVisible();
  const remove = page.getByRole('button', { name: 'Remove Ali Connors' });
  await expect.element(remove).toBeVisible();
  const target = second(a).getBoundingClientRect();
  expect([target.width, target.height]).toEqual([48, 48]);
  await expectAccessible(set);
  const clicked = vi.fn();
  a.addEventListener('click', clicked);
  await userEvent.click(remove);
  expect(set.chips.map((chip) => chip.label)).toEqual(['Sandra Adams', 'Trevor Hansen']);
  // A page that edits the chip on click has not to do so when it is removed.
  expect(clicked).not.toHaveBeenCalled();
});

test('Delete and Backspace remove a chip, and the focus goes to its neighbour', async () => {
  const set = await people();
  const [a, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  b.focus();
  await userEvent.keyboard('{Delete}');
  await settled();
  expect(set.chips.map((chip) => chip.label)).toEqual(['Ali Connors', 'Trevor Hansen']);
  expect(document.activeElement).toBe(c);
  await userEvent.keyboard('{Backspace}');
  await settled();
  expect(set.chips.map((chip) => chip.label)).toEqual(['Ali Connors']);
  expect(document.activeElement).toBe(a);
  await rest(500);
  expect(set.children.length).toBe(1);
});

test('the focus skips a disabled neighbour, and goes back at the end', async () => {
  const set = await people();
  const [a, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  b.disabled = true;
  await settled();
  a.focus();
  await userEvent.keyboard('{Delete}');
  await settled();
  expect(document.activeElement).toBe(c);
  set.prepend(a);
  await settled();
  await userEvent.keyboard('{Delete}');
  await settled();
  expect(document.activeElement).toBe(a);
});

test('the focus stays with the keyboard when the button removes the chip', async () => {
  const set = await people();
  const [a, b] = set.chips as [M3eChip, M3eChip];
  a.focus();
  await userEvent.keyboard('{Tab}');
  expect(a.shadowRoot!.activeElement).toBe(second(a));
  await userEvent.keyboard('{Enter}');
  await settled();
  expect(a.isConnected && !a.hasAttribute('data-leaving')).toBe(false);
  expect(document.activeElement).toBe(b);
});

test('a chip that is not removable ignores Delete', async () => {
  const set = await filters();
  const removed = vi.fn();
  set.addEventListener('remove', removed);
  set.chips[0]!.focus();
  await userEvent.keyboard('{Delete}');
  expect(removed).not.toHaveBeenCalled();
});

test('a field and the chips before it belong together', async () => {
  const set = await people();
  const input = document.createElement('input');
  input.setAttribute('aria-label', 'Add a recipient');
  set.append(input);
  await settled();
  const last = set.chips.at(-1)!;
  await userEvent.click(input);
  await userEvent.keyboard('ab{Backspace}');
  expect(document.activeElement).toBe(input);
  await userEvent.keyboard('{Backspace}{Backspace}');
  expect(document.activeElement).toBe(last);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(input);
  await userEvent.keyboard('{ArrowLeft}{Backspace}');
  await settled();
  expect(set.chips.length).toBe(2);
  expect(document.activeElement).toBe(set.chips.at(-1));
  await expectAccessible(set);
});

test('a chip opens its menu as a whole', async () => {
  const root = await fixture(html`
    <div>
      <m3e-chip-set aria-label="Filter">
        <m3e-chip id="price" dropdown>Price</m3e-chip>
        <m3e-chip>Open now</m3e-chip>
      </m3e-chip-set>
      <m3e-menu anchor="price">
        <m3e-menu-item>Up to 10 €</m3e-menu-item>
      </m3e-menu>
    </div>
  `);
  const chip = root.querySelector('m3e-chip')!;
  const menu = root.querySelector<M3eMenu>('m3e-menu')!;
  expect(chip.getAttribute('aria-haspopup')).toBe('menu');
  expect(chip.hasAttribute('aria-pressed')).toBe(false);
  await userEvent.click(chip);
  expect(menu.open).toBe(true);
  expect(chip.getAttribute('aria-expanded')).toBe('true');
  expect(chip.selected).toBe(false);
  await settled();
  await expectAccessible(chip.parentElement!);
  await userEvent.keyboard('{Escape}');
  await vi.waitFor(() => expect(document.activeElement).toBe(chip));
});

test('split, only the arrow opens the menu', async () => {
  const root = await fixture(html`
    <div>
      <m3e-chip-set aria-label="Filter">
        <m3e-chip id="place" dropdown split>Restaurants</m3e-chip>
        <m3e-chip>Open now</m3e-chip>
      </m3e-chip-set>
      <m3e-menu anchor="place">
        <m3e-menu-item>Italian</m3e-menu-item>
      </m3e-menu>
    </div>
  `);
  const chip = root.querySelector('m3e-chip')!;
  const menu = root.querySelector<M3eMenu>('m3e-menu')!;
  await userEvent.click(page.getByRole('button', { name: 'Restaurants', exact: true }));
  expect([chip.selected, menu.open]).toEqual([true, false]);
  const arrow = page.getByRole('button', { name: 'Show items of Restaurants' });
  await expect.element(arrow).toHaveAttribute('aria-expanded', 'false');
  await expect.element(arrow).toHaveAttribute('aria-haspopup', 'menu');
  await userEvent.click(arrow);
  expect([chip.selected, menu.open]).toEqual([true, true]);
  await expect.element(arrow).toHaveAttribute('aria-expanded', 'true');
  expect(chip.hasAttribute('aria-expanded')).toBe(false);
  await settled();
  await expectAccessible(chip.parentElement!);
  await userEvent.keyboard('{Escape}');
  await vi.waitFor(() => expect(chip.shadowRoot!.activeElement).toBe(second(chip)));
  await expect.element(arrow).toHaveAttribute('aria-expanded', 'false');

  // In small windows the whole chip opens it.
  await page.viewport(400, 600);
  await vi.waitFor(() => expect(second(chip)).toBe(null));
  expect(chip.getAttribute('role')).toBe('button');
  await rest(400);
  await userEvent.click(chip);
  expect([chip.selected, menu.open]).toEqual([true, true]);
});

test('a link', async () => {
  const chip = await fixture<M3eChip>(
    html`<m3e-chip variant="assist" href="#chip-target">Website</m3e-chip>`,
  );
  expect(page.getByRole('link', { name: 'Website' }).element()).toBeTruthy();
  await userEvent.click(chip);
  expect(location.hash).toBe('#chip-target');
  history.replaceState(null, '', ' ');
  await expectAccessible(chip);
});

for (const dir of ['ltr', 'rtl'] as const) {
  test(`selecting pushes the label and the neighbours without a jump, ${dir}`, async () => {
    const set = await filters({ dir });
    await wait(100);
    const [, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
    const read = () => {
      const text = document.createRange();
      text.selectNodeContents(b);
      const [label, box, next] = [text.getBoundingClientRect(), visible(b), visible(c)];
      return dir === 'ltr'
        ? [label.left - box.left, box.right - label.right, next.left - box.right]
        : [box.right - label.right, label.left - box.left, box.left - next.right];
    };
    const [start, end, gap] = read() as [number, number, number];
    expect([start, end, gap].map(Math.round)).toEqual([16, 16, 8]);
    let now: number[] = [];
    const label = watch(() => (now = read())[0]!);
    label.read();
    b.click();
    for (let i = 0; i < 40; i++) {
      await painted();
      label.read();
      // The space after the label and the gap stay the same all the time.
      expect(Math.abs(now[2]! - gap)).toBeLessThan(1);
      expect(Math.abs(now[1]! - end)).toBeLessThan(1);
    }
    expect(label.jump()).toBeLessThan(4);
    await vi.waitFor(() => expect(read().map(Math.round)).toEqual([30, 16, 8]));
  });
}

test('selecting can be interrupted', async () => {
  const set = await filters();
  await wait(100);
  const [, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  const width = watch(() => visible(b).width);
  const from = width.read();
  b.click();
  // Until it is well on its way, which is later on a busy machine.
  for (let now = from; now < from + 2;) now = (await film(width.read, 1)).at(-1)!;
  b.click();
  await film(width.read, 60);
  b.click();
  await film(width.read, 700);
  expect(width.jump()).toBeLessThan(4);
  await rest(0);
  expect(visible(b).width).toBeCloseTo(from + 14, 0);
  expect(visible(c).left - visible(b).right).toBeCloseTo(8, 1);
  await wait(200);
  expect(part(b, '.box').getAnimations().length).toBe(0);
  expect(part(b, '.label').classList.contains('whole')).toBe(false);
});

test('a chip on its own changes its real width', async () => {
  const chip = await fixture<M3eChip>(html`<m3e-chip>Parks</m3e-chip>`);
  await wait(100);
  const width = watch(() => chip.getBoundingClientRect().width);
  const from = width.read();
  chip.click();
  await film(width.read, 700);
  expect(width.jump()).toBeLessThan(4);
  await rest(0);
  expect(chip.getBoundingClientRect().width).toBeCloseTo(from + 14, 0);
  expect(part(chip, '.lead').getAnimations({ subtree: false }).length).toBe(0);
});

test('the others glide when a chip is added or removed', async () => {
  const set = await people();
  await wait(100);
  const [a, b, c] = set.chips as [M3eChip, M3eChip, M3eChip];
  const left = watch(() => visible(c).left);
  const from = left.read();
  const distance = b.offsetWidth + 8;
  key(b, 'Backspace');
  // Until the others are well on their way, which is later on a busy machine.
  while ((await film(left.read, 1)).at(-1)! > from - 5);
  // Put it back before they arrive.
  a.after(b);
  await film(left.read, 700);
  expect(left.jump()).toBeLessThan(distance / 4);
  await rest(0);
  expect(visible(c).left).toBeCloseTo(from, 0);
  expect(b.hasAttribute('style')).toBe(false);
  expect(b.inert).toBe(false);
});

test('changes between one line and several', async () => {
  const set = await fixture<M3eChipSet>(html`
    <m3e-chip-set layout="scroll" aria-label="Categories" style="inline-size: 300px">
      ${['Vegetarian', 'Breakfast', 'Bakery', 'Seafood', 'Live music'].map(
        (label) => html`<m3e-chip>${label}</m3e-chip>`,
      )}
    </m3e-chip-set>
  `);
  expect(set.scrollWidth).toBeGreaterThan(set.clientWidth);
  const last = set.chips.at(-1)!;
  last.focus();
  await vi.waitFor(() => expect(Math.round(visible(last).right)).toBeLessThanOrEqual(320));
  set.chips[0]!.focus();
  await rest(300);
  const height = set.offsetHeight;
  set.layout = 'wrap';
  await wait(40);
  set.layout = 'scroll';
  await wait(40);
  set.layout = 'wrap';
  await rest(800);
  expect(set.offsetHeight).toBeGreaterThan(height + 16);
  expect(set.getAnimations().length).toBe(0);
});

test('shows that it is dragged', async () => {
  const set = await filters();
  const chip = set.chips[1]!;
  chip.dispatchEvent(new DragEvent('dragstart', { bubbles: true }));
  expect(chip.matches(':state(dragged)')).toBe(true);
  set.append(chip);
  await settled();
  expect(chip.matches(':state(dragged)')).toBe(true);
  chip.dispatchEvent(new DragEvent('dragend', { bubbles: true }));
  expect(chip.matches(':state(dragged)')).toBe(false);
});

test('survives being removed in the middle of a motion', async () => {
  const set = await filters();
  const [, b] = set.chips as [M3eChip, M3eChip];
  b.click();
  await wait(50);
  const container = set.parentElement!;
  set.remove();
  await wait(50);
  container.append(set);
  await rest(600);
  expect(part(b, '.box').getAnimations().length).toBe(0);
  expect(visible(b).width).toBeCloseTo(b.offsetWidth, 0);
});

test('the label is only text, also from an expression that changes later', async () => {
  const root = document.createElement('div');
  document.body.append(root);
  const show = (name: string, more = false) =>
    render(
      html`<m3e-chip variant="input" removable>
        <!-- A note -->
        <svg slot="icon"><title>Person</title></svg>${name}
        <b>Lovelace</b>${more ? html` (you)` : ''}
      </m3e-chip>`,
      root,
    );
  show('Ada');
  await settled(root);
  const chip = root.querySelector('m3e-chip')!;
  expect(chip.label).toBe('Ada Lovelace');
  await expect.element(page.getByRole('button', { name: 'Remove Ada Lovelace' })).toBeVisible();
  show('Augusta', true);
  await settled(root);
  expect(chip.label).toBe('Augusta Lovelace (you)');
  root.remove();
});

test('the arrow of a chip with two actions is named by the text of the label', async () => {
  const root = document.createElement('div');
  document.body.append(root);
  const show = (name: string) => render(html`<m3e-chip dropdown split>${name}</m3e-chip>`, root);
  show('Price');
  await settled(root);
  const name = (text: string) => page.getByRole('button', { name: text, exact: true });
  await expect.element(name('Show items of Price')).toHaveAttribute('aria-haspopup', 'menu');
  // Only the text node changes, which no slot notices.
  show('Up to 20');
  await expect.element(name('Show items of Up to 20')).toHaveAttribute('aria-haspopup', 'menu');
  root.remove();
});

test('grows with large text, with everything in the middle', async () => {
  const set = await fixture<M3eChipSet>(html`
    <m3e-chip-set
      aria-label="Places"
      style="--md-sys-typescale-label-large:500 28px/40px sans-serif"
    >
      <m3e-chip selected>Parks</m3e-chip>
      <m3e-chip><span slot="icon">x</span>Trains</m3e-chip>
      <m3e-chip variant="input" removable selected><span slot="avatar">A</span>Ada</m3e-chip>
      <m3e-chip dropdown split>Price</m3e-chip>
    </m3e-chip-set>
  `);
  await rest(300);
  for (const height of [40, 32]) {
    for (const chip of set.chips) {
      const box = visible(chip);
      expect(box.height).toBe(height);
      for (const inner of [
        '.check',
        'slot[name="icon"]',
        'slot[name="avatar"]',
        '.glyph',
        '.label',
      ]) {
        const place = chip.shadowRoot!.querySelector(inner)?.getBoundingClientRect();
        if (!place?.height) continue;
        const middle = place.top + place.height / 2 - box.top;
        expect(middle, `${inner} of ${chip.label}`).toBeCloseTo(height / 2, 0);
      }
    }
    set.style.removeProperty('--md-sys-typescale-label-large');
    await rest(300);
  }
});

test('a long label is cut off, and does not make a grid around the set wider', async () => {
  const grid = await fixture(html`
    <div style="display:grid;inline-size:200px">
      <m3e-chip-set aria-label="Files">
        <m3e-chip variant="input" removable>Rechtsschutzversicherungsgesellschaften.pdf</m3e-chip>
      </m3e-chip-set>
    </div>
  `);
  const chip = grid.querySelector('m3e-chip')!;
  expect(grid.querySelector('m3e-chip-set')!.offsetWidth).toBe(200);
  expect(chip.offsetWidth).toBe(200);
  expect(part(chip, '.label').scrollWidth).toBeGreaterThan(part(chip, '.label').clientWidth);
});
