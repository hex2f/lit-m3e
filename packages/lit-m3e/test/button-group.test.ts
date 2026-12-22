import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/button-group/button-group.js';
import type { M3eButtonGroup } from '../src/button-group/button-group.js';
import '../src/button/button.js';
import type { M3eButton } from '../src/button/button.js';
import '../src/icon-button/icon-button.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { rest } from './selection-helpers.js';

// The machine may be busy, and real clicks wait for frames.
vi.setConfig({ testTimeout: 60000 });

const surfaceOf = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const boxOf = (el: Element) => surfaceOf(el).getBoundingClientRect();
const buttonsOf = (group: Element) => [...group.children] as M3eButton[];
const corners = (el: Element) => {
  const s = getComputedStyle(surfaceOf(el));
  return [
    s.borderTopLeftRadius,
    s.borderTopRightRadius,
    s.borderBottomRightRadius,
    s.borderBottomLeftRadius,
  ].map(parseFloat);
};

const pointer = (el: Element, type: string) =>
  el.dispatchEvent(
    new PointerEvent(type, { isPrimary: true, button: 0, pointerId: 1, bubbles: true }),
  );

const three = () => html`
  <m3e-button-group size="m">
    <m3e-button>Reply</m3e-button><m3e-button>Forward</m3e-button><m3e-button>Archive</m3e-button>
  </m3e-button-group>
`;

test('passes its size and shape on, also to buttons that come later', async () => {
  const group = await fixture<M3eButtonGroup>(html`
    <m3e-button-group size="l" shape="square"><m3e-button>One</m3e-button></m3e-button-group>
  `);
  const late = document.createElement('m3e-button');
  late.textContent = 'Two';
  group.append(late);
  await frame();
  await settled(group);
  expect(late.size).toBe('l');
  expect(late.shape).toBe('square');
  expect(boxOf(late).height).toBe(96);
  group.size = 'xs';
  await settled(group);
  expect(boxOf(late).height).toBe(32);
});

test('leaves a gap that depends on the size', async () => {
  const group = await fixture<M3eButtonGroup>(three());
  const gap = () => {
    const [a, b] = buttonsOf(group);
    return b!.getBoundingClientRect().left - a!.getBoundingClientRect().right;
  };
  for (const [size, expected] of [
    ['xs', 18],
    ['s', 12],
    ['m', 8],
    ['l', 8],
    ['xl', 8],
  ] as const) {
    group.size = size;
    await settled(group);
    expect(gap()).toBeCloseTo(expected, 1);
  }
});

test('a pressed button grows by 15% and its neighbours make room', async () => {
  const group = await fixture<M3eButtonGroup>(three());
  const [a, b, c] = buttonsOf(group);
  const before = [a!, b!, c!].map(boxOf);
  const hosts = buttonsOf(group).map((el) => el.offsetLeft);
  const width = b!.offsetWidth;
  pointer(b!, 'pointerdown');

  // The outer edges stand still and the gaps stay, all the way through.
  for (let i = 0; i < 20; i++) {
    await frame();
    const [x, y, z] = [a!, b!, c!].map(boxOf);
    expect(x!.left).toBeCloseTo(before[0]!.left, 0);
    expect(z!.right).toBeCloseTo(before[2]!.right, 0);
    expect(y!.left - x!.right).toBeCloseTo(8, 0);
    expect(z!.left - y!.right).toBeCloseTo(8, 0);
  }
  await rest(100);
  expect(boxOf(b!).width).toBeCloseTo(width * 1.15, 0);
  expect(boxOf(a!).width).toBeCloseTo(before[0]!.width - width * 0.075, 0);
  expect(boxOf(c!).width).toBeCloseTo(before[2]!.width - width * 0.075, 0);
  expect(buttonsOf(group).map((el) => el.offsetLeft)).toEqual(hosts);

  pointer(b!, 'pointerup');
  await rest(100);
  expect([a!, b!, c!].map((el) => boxOf(el).width)).toEqual(before.map((box) => box.width));
  expect(surfaceOf(a!).getAttribute('style') ?? '').not.toMatch(/inline-size|inset/);
});

test('at the end of the group the one neighbour gives all the room', async () => {
  const group = await fixture<M3eButtonGroup>(three());
  const [a, b, c] = buttonsOf(group);
  const before = [a!, b!, c!].map(boxOf);
  pointer(a!, 'pointerdown');
  await rest(100);
  expect(boxOf(a!).left).toBeCloseTo(before[0]!.left, 0);
  expect(boxOf(a!).width).toBeCloseTo(before[0]!.width * 1.15, 0);
  expect(boxOf(b!).width).toBeCloseTo(before[1]!.width - before[0]!.width * 0.15, 0);
  expect(boxOf(c!).width).toBeCloseTo(before[2]!.width, 1);
  pointer(a!, 'pointerup');
});

test('grows to the other side in a right-to-left page', async () => {
  const wrapper = await fixture(html`<div dir="rtl">${three()}</div>`);
  const group = wrapper.querySelector('m3e-button-group')!;
  const [a, b] = buttonsOf(group);
  const before = [a!, b!].map(boxOf);
  pointer(a!, 'pointerdown');
  await rest(100);
  expect(boxOf(a!).right).toBeCloseTo(before[0]!.right, 0);
  expect(boxOf(a!).left).toBeLessThan(before[0]!.left - 5);
  expect(boxOf(b!).left).toBeCloseTo(before[1]!.left, 0);
  pointer(a!, 'pointerup');
});

test('rapid presses do not jump and come to a clean end', async () => {
  const group = await fixture<M3eButtonGroup>(three());
  const [a, b, c] = buttonsOf(group);
  const widths = [a!, b!, c!].map((el) => boxOf(el).width);
  let last = boxOf(b!).width;
  let largest = 0;
  for (let i = 0; i < 10; i++) {
    const target = [a!, b!, c!][i % 3]!;
    pointer(target, 'pointerdown');
    for (let f = 0; f < 3; f++) {
      const start = Number(document.timeline.currentTime);
      await frame();
      const { width } = boxOf(b!);
      // Slow test machines skip frames. Judge the speed, not the step.
      const frames = Math.max(1, (Number(document.timeline.currentTime) - start) / 16.7);
      largest = Math.max(largest, Math.abs(width - last) / frames);
      last = width;
    }
    pointer(target, 'pointerup');
  }
  expect(largest).toBeLessThan(9);
  await rest(100);
  [a!, b!, c!].forEach((el, i) => expect(boxOf(el).width).toBeCloseTo(widths[i]!, 1));
});

test('the gaps stay the same while presses go over several buttons', async () => {
  const group = await fixture<M3eButtonGroup>(html`
    <m3e-button-group size="m" selection="multiple">
      <m3e-button>OK</m3e-button>
      <m3e-button>Add to playlist</m3e-button>
      <m3e-icon-button width="narrow" aria-label="Star">
        <svg viewBox="0 0 24 24"></svg>
      </m3e-icon-button>
      <m3e-button>Go</m3e-button>
    </m3e-button-group>
  `);
  const buttons = buttonsOf(group);
  const ends = () => [boxOf(buttons[0]!).left, boxOf(buttons.at(-1)!).right];
  const before = ends();
  const check = () => {
    const boxes = buttons.map(boxOf);
    for (let i = 1; i < boxes.length; i++)
      expect(Math.abs(boxes[i]!.left - boxes[i - 1]!.right - 8)).toBeLessThan(0.5);
    ends().forEach((end, i) => expect(Math.abs(end - before[i]!)).toBeLessThan(0.5));
  };
  for (const [i, frames] of [1, 2, 0, 3, 2, 1, 3, 0, 1, 2, 3, 1].map((n, k) => [n, k % 4])) {
    pointer(buttons[i!]!, 'pointerdown');
    for (let k = 0; k < frames!; k++) {
      await frame();
      check();
    }
    pointer(buttons[i!]!, 'pointerup');
    await frame();
    check();
  }
  for (let k = 0; k < 20; k++) {
    await frame();
    check();
  }
});

test('a button that is removed while pressed leaves nothing behind', async () => {
  const group = await fixture<M3eButtonGroup>(three());
  const [a, b, c] = buttonsOf(group);
  pointer(b!, 'pointerdown');
  await wait(80);
  b!.remove();
  await rest(100);
  for (const el of [a!, b!, c!])
    expect(surfaceOf(el).getAttribute('style') ?? '').not.toMatch(/inline-size|inset|flex/);
  // And the whole group.
  pointer(a!, 'pointerdown');
  await wait(50);
  group.remove();
  await wait(50);
  expect(surfaceOf(c!).getAttribute('style') ?? '').not.toMatch(/inline-size|inset|flex/);
});

const connected = (selection = 'single') => html`
  <m3e-button-group
    variant="connected"
    selection=${selection}
    aria-label="View"
    style="width: 400px"
  >
    <m3e-button selected>Day</m3e-button><m3e-button>Week</m3e-button><m3e-button>Year</m3e-button>
  </m3e-button-group>
`;

test('connected: shares the width, with small inner and round outer corners', async () => {
  const group = await fixture<M3eButtonGroup>(connected('none'));
  const [a, b, c] = buttonsOf(group);
  a!.selected = false;
  await settled(group);
  await rest(100);
  expect(boxOf(a!).width).toBeCloseTo(132, 0);
  expect(boxOf(b!).width).toBeCloseTo(132, 0);
  expect(boxOf(b!).left - boxOf(a!).right).toBeCloseTo(2, 1);
  expect(corners(a!)).toEqual([20, 8, 8, 20]);
  expect(corners(b!)).toEqual([8, 8, 8, 8]);
  expect(corners(c!)).toEqual([8, 20, 20, 8]);

  group.shape = 'square';
  await settled(group);
  await rest(100);
  expect(corners(a!)).toEqual([8, 8, 8, 8]);

  group.shape = 'round';
  group.dir = 'rtl';
  await settled(group);
  await rest(100);
  expect(corners(a!)).toEqual([8, 20, 20, 8]);
});

test('connected: the inner corners follow the size', async () => {
  const group = await fixture<M3eButtonGroup>(connected());
  for (const [size, inner] of [
    ['xs', 4],
    ['s', 8],
    ['m', 8],
    ['l', 16],
    ['xl', 20],
  ] as const) {
    group.size = size;
    await settled(group);
    await rest(100);
    expect(corners(buttonsOf(group)[1]!)).toEqual([inner, inner, inner, inner]);
  }
});

test('connected: selected is round, pressed is squarer, and the width stays', async () => {
  const group = await fixture<M3eButtonGroup>(connected());
  const [a, b] = buttonsOf(group);
  expect(corners(a!)).toEqual([20, 20, 20, 20]);
  const { width } = boxOf(b!);
  pointer(b!, 'pointerdown');
  await rest(100);
  expect(corners(b!)).toEqual([4, 4, 4, 4]);
  expect(boxOf(b!).width).toBeCloseTo(width, 1);
  pointer(b!, 'pointerup');
  b!.click();
  await settled(group);
  await rest(100);
  expect(corners(b!)).toEqual([20, 20, 20, 20]);
  expect(corners(a!)).toEqual([20, 8, 8, 20]);
});

test('connected: the ends follow the buttons that are there', async () => {
  const group = await fixture<M3eButtonGroup>(connected('none'));
  const [a, b, c] = buttonsOf(group);
  a!.remove();
  c!.hidden = true;
  await frame();
  await rest(100);
  expect(corners(b!)).toEqual([20, 20, 20, 20]);
});

test('connected: is as wide as its buttons where it does not get more room', async () => {
  const icons = ['Bold', 'Italic'].map(
    (name) =>
      html`<m3e-icon-button aria-label=${name}>
        <svg viewBox="0 0 24 24"></svg>
      </m3e-icon-button>`,
  );
  const labels = html`<m3e-button>Day</m3e-button><m3e-button>Fortnight</m3e-button>`;
  for (const display of ['flex', 'inline-block']) {
    for (const [content, size, width] of [
      [icons, 'xs', 98],
      [icons, 's', 98],
      [icons, 'm', 114],
      [icons, 'xl', 274],
      [labels, 's', null],
      [labels, 'xl', null],
    ] as const) {
      const wrapper = await fixture(html`
        <div style="display: ${display}">
          <m3e-button-group variant="connected" size=${size}>${content}</m3e-button-group>
        </div>
      `);
      const group = wrapper.querySelector('m3e-button-group')!;
      const [a, b] = [...group.children];
      const name = `${display} ${size}`;
      await expect.poll(() => a!.getAttribute('size'), { message: name }).toBe(size);
      await settled(group);
      const box = group.getBoundingClientRect();
      expect(b!.getBoundingClientRect().right, name).toBeCloseTo(box.right, 0);
      if (width) expect(box.width, name).toBeCloseTo(width, 0);
      for (const button of [a!, b!])
        expect(boxOf(button).width, name).toBeCloseTo(button.getBoundingClientRect().width, 0);
    }
  }
});

test('connected: icon buttons stop at their wide size', async () => {
  const group = await fixture<M3eButtonGroup>(html`
    <m3e-button-group variant="connected" style="width: 600px">
      <m3e-icon-button aria-label="Bold">B</m3e-icon-button>
      <m3e-icon-button aria-label="Italic">I</m3e-icon-button>
    </m3e-button-group>
  `);
  expect(group.children[0]!.getBoundingClientRect().width).toBeCloseTo(52, 0);
});

test('single: selecting one turns off the others', async () => {
  const group = await fixture<M3eButtonGroup>(connected());
  const [a, b, c] = buttonsOf(group);
  const change = vi.fn((event: Event) => [event.target, a!.selected]);
  group.addEventListener('change', change);
  b!.click();
  expect(change).toHaveReturnedWith([b, false]);
  expect(group.selectedItems).toEqual([b]);
  b!.click();
  expect(group.selectedItems).toEqual([]);
  // By script, too.
  a!.selected = true;
  await settled(group);
  await frame();
  c!.selected = true;
  await settled(group);
  await frame();
  expect(group.selectedItems).toEqual([c]);
});

test('single: a cancelled change puts the choice back', async () => {
  const group = await fixture<M3eButtonGroup>(connected());
  const [a, b] = buttonsOf(group);
  group.parentElement!.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(b!);
  await settled(group);
  expect(group.selectedItems).toEqual([a]);
});

test('required: the last selected button stays on', async () => {
  const group = await fixture<M3eButtonGroup>(connected('multiple'));
  const [a, b] = buttonsOf(group);
  const change = vi.fn();
  group.addEventListener('change', change);
  group.required = true;
  await settled(group);
  a!.click();
  expect(group.selectedItems).toEqual([a]);
  expect(change).not.toHaveBeenCalled();
  b!.click();
  a!.click();
  expect(group.selectedItems).toEqual([b]);
});

test('is one tab stop, with arrow keys between the buttons', async () => {
  const wrapper = await fixture(html`
    <div>
      ${html`<m3e-button-group selection="multiple" aria-label="Style">
        <m3e-button disabled>None</m3e-button>
        <m3e-button>Bold</m3e-button>
        <m3e-button>Italic</m3e-button>
        <m3e-button href="#help">Help</m3e-button>
      </m3e-button-group>`}
      <button>After</button>
    </div>
  `);
  const group = wrapper.querySelector('m3e-button-group')!;
  const [none, bold, italic, help] = buttonsOf(group);
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(bold);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(italic);
  await userEvent.keyboard(' ');
  expect(italic!.selected).toBe(true);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(help);
  expect(help!.shadowRoot!.activeElement).toBe(surfaceOf(help!));
  await userEvent.keyboard('{Home}');
  expect(document.activeElement).toBe(bold);
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(wrapper.lastElementChild);
  // A button that becomes available takes part.
  none!.disabled = false;
  await settled(group);
  await frame();
  await settled(group);
  bold!.focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(document.activeElement).toBe(none);
});

test('has the right roles', async () => {
  const single = await fixture<M3eButtonGroup>(connected());
  await expectAccessible(single);
  expect(page.getByRole('radiogroup', { name: 'View' }).elements()).toHaveLength(1);
  expect(page.getByRole('radio', { name: 'Day', checked: true }).elements()).toHaveLength(1);
  single.selection = 'multiple';
  await settled(single);
  await settled(single);
  expect(page.getByRole('toolbar', { name: 'View' }).elements()).toHaveLength(1);
  expect(page.getByRole('button', { name: 'Day', pressed: true }).elements()).toHaveLength(1);
  await expectAccessible(single);
  single.selection = 'none';
  await settled(single);
  expect(page.getByRole('radio').elements()).toHaveLength(0);
});

test('a framework can replace all buttons', async () => {
  const wrapper = await fixture(html`<div></div>`);
  const view = (names: string[]) =>
    render(
      html`<m3e-button-group variant="connected" selection="single">
        ${names.map((name) => html`<m3e-button>${name}</m3e-button>`)}
      </m3e-button-group>`,
      wrapper,
    );
  view(['One', 'Two', 'Three']);
  await settled(wrapper);
  view(['One']);
  await frame();
  await settled(wrapper);
  const only = wrapper.querySelector('m3e-button')!;
  expect(only.getAttribute('tabindex')).toBe('0');
  view(['One', 'Two']);
  await frame();
  await settled(wrapper);
  expect(wrapper.querySelectorAll('m3e-button[toggle][role="radio"]')).toHaveLength(2);
});

const call = (width: number, selection = 'none') => html`
  <div style="display: flex; gap: 8px; width: ${width}px">
    <m3e-button-group overflow size="m" selection=${selection} aria-label="Call">
      ${['Camera', 'Mute', 'React', 'Captions', 'Chat'].map(
        (name) =>
          html`<m3e-icon-button aria-label=${name}>
            <svg viewBox="0 0 24 24"></svg>
          </m3e-icon-button>`,
      )}
    </m3e-button-group>
    <m3e-icon-button size="m" aria-label="Leave">
      <svg viewBox="0 0 24 24"></svg>
    </m3e-icon-button>
  </div>
`;
const more = (group: Element) => group.shadowRoot!.querySelector<HTMLElement>('.more')!;
const shown = (group: Element) =>
  buttonsOf(group)
    .filter((button) => button.checkVisibility())
    .map((button) => button.getAttribute('aria-label'));

test('overflow: buttons without room move into a menu and come back', async () => {
  // Five buttons of 56px, the gaps, and the button next to the group.
  const wrapper = await fixture(call(5 * 56 + 4 * 8 + 8 + 56));
  const group = wrapper.querySelector('m3e-button-group')!;
  const leave = wrapper.lastElementChild!;
  await expect.poll(() => more(group)?.checkVisibility({ visibilityProperty: true })).toBe(false);
  expect(shown(group)).toHaveLength(5);
  const end = boxOf(leave).right;

  wrapper.style.width = '300px';
  // 300 - 64 leaves room for two, and 48 for the menu: 56 + 8 + 56 + 8 + 48 = 176, three would be 240.
  await expect.poll(() => shown(group)).toEqual(['Camera', 'Mute']);
  expect(more(group).getBoundingClientRect().left).toBeCloseTo(
    boxOf(buttonsOf(group)[1]!).right + 8,
    0,
  );
  expect(boxOf(leave).right).toBeLessThanOrEqual(wrapper.getBoundingClientRect().left + 300 + 0.5);

  wrapper.style.width = '100px';
  await expect.poll(() => shown(group)).toEqual(['Camera']);

  wrapper.style.width = '600px';
  await expect.poll(() => shown(group)).toHaveLength(5);
  expect(boxOf(leave).right).toBeCloseTo(end, 0);
});

test('overflow: a menu item stands for its button', async () => {
  const wrapper = await fixture(call(300, 'single'));
  const group = wrapper.querySelector('m3e-button-group')!;
  await expect.poll(() => shown(group)).toHaveLength(2);
  const click = vi.fn();
  const change = vi.fn();
  const [camera, , react, captions] = buttonsOf(group);
  captions!.addEventListener('click', click);
  group.addEventListener('change', (event) => change(event.target));
  camera!.focus();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(group.shadowRoot!.activeElement).toBe(more(group));
  await userEvent.click(more(group));
  // Also if the menu is still loading.
  await customElements.whenDefined('m3e-menu');
  await rest(100);
  expect(page.getByRole('menuitemradio').elements()).toHaveLength(3);
  await userEvent.click(page.getByRole('menuitemradio', { name: 'Captions' }));
  expect(click).toHaveBeenCalledTimes(1);
  expect(change.mock.calls).toEqual([[captions]]);
  expect(group.selectedItems).toEqual([captions]);
  await rest(100);
  await userEvent.click(more(group));
  await rest(100);
  const checked = page.getByRole('menuitemradio', { checked: true });
  expect(checked.elements()).toHaveLength(1);
  react!.disabled = true;
  await expect
    .poll(() => page.getByRole('menuitemradio', { name: 'React', disabled: true }).elements())
    .toHaveLength(1);
  await expectAccessible(group);
});

test('overflow: follows buttons that come, go or change, and can be turned off', async () => {
  const wrapper = await fixture(call(300));
  const group = wrapper.querySelector('m3e-button-group')!;
  await expect.poll(() => shown(group)).toHaveLength(2);
  const buttons = buttonsOf(group);
  buttons[4]!.focus();
  for (const button of buttons.slice(1, 3)) button.remove();
  // 56 * 3 + 16 = 184 fits into 236.
  await expect.poll(() => shown(group)).toEqual(['Camera', 'Captions', 'Chat']);
  group.append(...buttons.slice(1, 3));
  await expect.poll(() => shown(group)).toHaveLength(2);
  buttons[3]!.focus();
  wrapper.style.width = '150px';
  // The focus does not get lost with the button.
  await expect.poll(() => group.shadowRoot!.activeElement).toBe(more(group));
  group.overflow = false;
  await settled(wrapper);
  expect(shown(group)).toHaveLength(5);
});

test('overflow: the group is as wide as the buttons that it shows', async () => {
  const problems = vi.fn();
  addEventListener('error', problems);
  try {
    const wrapper = await fixture(call(600));
    const group = wrapper.querySelector('m3e-button-group')!;
    const [leave] = [...wrapper.children].slice(-1);
    const other = document.createElement('div');
    other.style.cssText = 'flex: none; inline-size: 100px; block-size: 10px';
    const space = () => {
      const last = shown(group).length === 5 ? boxOf(buttonsOf(group)[4]!) : boxOf(more(group));
      return boxOf(leave!).left - last.right;
    };
    for (const [width, count] of [
      [600, 5],
      [390, 5],
      [330, 3],
      [310, 3],
      [250, 2],
      [280, 2],
      [600, 5],
    ] as const) {
      wrapper.style.width = `${width}px`;
      await expect.poll(() => shown(group).length, { message: String(width) }).toBe(count);
      await expect.poll(space, { message: String(width) }).toBeCloseTo(8, 0);
    }
    // The room also changes when something beside it comes or goes.
    wrapper.style.width = '390px';
    await expect.poll(() => shown(group).length).toBe(5);
    wrapper.append(other);
    await expect.poll(() => shown(group).length).toBeLessThan(5);
    await expect.poll(space).toBeCloseTo(8, 0);
    other.remove();
    await expect.poll(() => shown(group).length).toBe(5);
    expect(problems).not.toHaveBeenCalled();
  } finally {
    removeEventListener('error', problems);
  }
});

test('overflow: a tall button may come and go', async () => {
  const problems = vi.fn();
  addEventListener('error', problems);
  try {
    const wrapper = await fixture(html`
      <div style="inline-size: 600px">
        <m3e-button-group overflow aria-label="Call">
          <m3e-button>Mute</m3e-button>
          <m3e-button>Captions</m3e-button>
          <m3e-button size="l">Leave</m3e-button>
        </m3e-button-group>
      </div>
    `);
    const group = wrapper.querySelector('m3e-button-group')!;
    for (const [width, count, height] of [
      [260, 2, 40],
      [600, 3, 96],
      [260, 2, 40],
    ] as const) {
      wrapper.style.inlineSize = `${width}px`;
      await expect.poll(() => [shown(group).length, group.offsetHeight]).toEqual([count, height]);
    }
    expect(problems).not.toHaveBeenCalled();
  } finally {
    removeEventListener('error', problems);
  }
});

test('overflow: toggle buttons keep their state in the menu', async () => {
  const wrapper = await fixture(call(236));
  const group = wrapper.querySelector('m3e-button-group')!;
  const [, , react, captions, chat] = buttonsOf(group) as (M3eButton & { selected: boolean })[];
  for (const button of [captions!, chat!]) button.toggleAttribute('toggle');
  captions!.selected = true;
  await expect.poll(() => react!.checkVisibility()).toBe(false);
  await userEvent.click(more(group));
  await rest(100);
  const item = (role: 'menuitem' | 'menuitemcheckbox', name: string, checked?: boolean) =>
    page.getByRole(role, { name, checked }).elements();
  expect(item('menuitem', 'React')).toHaveLength(1);
  expect(item('menuitemcheckbox', 'Captions', true)).toHaveLength(1);
  expect(item('menuitemcheckbox', 'Chat', false)).toHaveLength(1);
  await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'Chat' }));
  expect(chat!.selected).toBe(true);
});

test('overflow: buttons can go on without the group', async () => {
  const wrapper = await fixture(call(236));
  const group = wrapper.querySelector('m3e-button-group')!;
  const last = buttonsOf(group)[4]!;
  await expect.poll(() => last.checkVisibility()).toBe(false);
  group.remove();
  wrapper.append(last);
  expect(last.checkVisibility()).toBe(true);
});
