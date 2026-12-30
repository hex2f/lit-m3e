import { html, nothing } from 'lit';
import { expect, test } from 'vitest';
import '../src/button/button.js';
import '../src/icon-button/icon-button.js';
import '../src/motion-group/motion-group.js';
import type { M3eMotionGroup } from '../src/motion-group/motion-group.js';
import { film } from './film.js';
import { hold, painted, release, rest } from './frames.js';
import { expectAccessible, fixture, wait } from './helpers.js';

const top = (el: Element) => el.getBoundingClientRect().top;
const left = (el: Element) => el.getBoundingClientRect().left;
const moving = (el: Element) => el.getAnimations({ subtree: true });

function make(height = 40) {
  const el = document.createElement('p');
  el.textContent = 'Tides';
  el.style.cssText = `height:${height}px;margin:0;flex:none`;
  return el;
}

async function group(options: Partial<M3eMotionGroup> = {}, style = 'display:grid;gap:8px') {
  const el = await fixture<M3eMotionGroup>(html`
    <m3e-motion-group
      style="${style};width:200px"
      enter=${options.enter ?? nothing}
      exit=${options.exit ?? nothing}
      resize=${options.resize ?? nothing}
      .spring=${options.spring ?? 'default-spatial'}
      ?disabled=${options.disabled}
    >
      ${[1, 2, 3].map(() => make())}
    </m3e-motion-group>
  `);
  // The group starts when its children have rendered.
  await wait(0);
  const [a, b, c] = [...el.children] as HTMLElement[];
  return { el, a: a!, b: b!, c: c! };
}

for (const style of ['display:grid;gap:8px', 'display:flex;flex-direction:column;gap:8px']) {
  test(`children glide in ${style.slice(8, 12)}`, async () => {
    const { el, a, c } = await group({}, style);
    expect(top(c) - top(a)).toBe(96);
    const before = top(c);
    const added = make();
    el.prepend(added);
    await Promise.resolve();
    expect(top(c)).toBeCloseTo(before, 0);
    expect(getComputedStyle(added).opacity).toBe('0');
    await rest(el);
    expect(top(c)).toBeCloseTo(before + 48, 0);

    added.remove();
    await Promise.resolve();
    expect(added.inert).toBe(true);
    expect(added.hasAttribute('data-leaving')).toBe(true);
    expect(top(c)).toBeCloseTo(before + 48, 0);
    await rest(el);
    expect(added.isConnected).toBe(false);
    expect(top(c)).toBeCloseTo(before, 0);
    expect(el.getAttribute('style')).toBe(`${style};width:200px`);
  });
}

for (const boxSizing of ['content-box', 'border-box']) {
  test(`a new child with padding opens together with its gap, with ${boxSizing}`, async () => {
    const { el, a } = await group();
    const start = top(el);
    const added = make(48);
    added.style.cssText += `;box-sizing:${boxSizing};padding:12px 16px`;
    el.prepend(added);
    await painted();
    const total = boxSizing === 'content-box' ? 72 : 48;
    const shots = film(
      () => [added.getBoundingClientRect().height, top(a) - start] as const,
      [0, 50, 100, 200],
    );
    expect(shots[0]![0]).toBeCloseTo(0, 0);
    shots.forEach(([height, next], i) => {
      if (i) expect(height).toBeGreaterThan(shots[i - 1]![0]);
      expect(next).toBeCloseTo((height * (total + 8)) / total, 0);
    });
    await rest(el);
    expect(added.offsetHeight).toBe(total);
    expect(top(a) - start).toBeCloseTo(total + 8, 0);
  });
}

test('a new child opens to the size it has with content that renders late', async () => {
  const { el, b } = await group();
  const added = document.createElement('div');
  added.style.cssText = 'display:flex;padding:4px';
  added.append(document.createElement('m3e-icon-button'));
  el.prepend(added);
  await painted();
  const [start, end] = film(() => [added.offsetHeight, top(b)] as const, [0, 450]);
  await rest(el);
  expect(start![0]).toBe(0);
  expect(added.offsetHeight).toBeGreaterThan(40);
  // It gets there with one motion, and not with another one after it.
  expect(Math.abs(end![0] - added.offsetHeight)).toBeLessThanOrEqual(1);
  expect(Math.abs(end![1] - top(b))).toBeLessThan(1);
  expect(moving(added).filter(({ playState }) => playState === 'running')).toHaveLength(0);
});

test('options count from the next change on', async () => {
  const { el, a, b } = await group();
  el.enter = 'none';
  el.exit = 'none';
  await el.updateComplete;
  const added = make();
  el.append(added);
  a.remove();
  await Promise.resolve();
  expect(moving(added)).toHaveLength(0);
  expect(a.isConnected).toBe(false);
  expect(moving(b).length).toBeGreaterThan(0);

  el.enter = 'scale';
  await el.updateComplete;
  const next = make();
  el.append(next);
  await Promise.resolve();
  expect(parseFloat(getComputedStyle(next).scale)).toBeCloseTo(0.8, 1);
  await rest(el);
});

test('an own spring decides how long it takes', async () => {
  const time = async (spring: M3eMotionGroup['spring']) => {
    const { el, c } = await group({ spring });
    el.prepend(make());
    await Promise.resolve();
    const [animation] = c.getAnimations();
    return Number(animation!.effect!.getComputedTiming().duration);
  };
  const slow = await time({ damping: 1, stiffness: 50 });
  expect(await time('fast-spatial')).toBeLessThan(await time('slow-spatial'));
  expect(await time('slow-spatial')).toBeLessThan(slow);
});

test('a child springs to a new size, or has it at once', async () => {
  for (const resize of ['spring', 'none'] as const) {
    const { el, a, c } = await group({ resize });
    const before = top(c);
    a.style.height = '120px';
    await painted();
    hold(el, 0);
    expect(a.offsetHeight).toBe(resize === 'none' ? 120 : 40);
    // The others glide in both cases.
    expect(top(c)).toBeCloseTo(before, 0);
    release(el);
    await rest(el);
    expect(a.offsetHeight).toBe(120);
  }
});

test('disabled shows changes at once, also one that is on its way', async () => {
  const { el, a, b, c } = await group();
  const before = top(b);
  a.remove();
  await painted();
  el.disabled = true;
  await el.updateComplete;
  expect(a.isConnected).toBe(false);
  expect(a.inert).toBe(false);
  await rest(el);
  b.remove();
  await Promise.resolve();
  expect(b.isConnected).toBe(false);
  expect(top(c)).toBeCloseTo(before - 48, 0);
  expect(moving(el)).toHaveLength(0);

  el.disabled = false;
  await el.updateComplete;
  await wait(0);
  el.prepend(b);
  await Promise.resolve();
  expect(top(c)).toBeCloseTo(before - 48, 0);
  expect(moving(c).length).toBeGreaterThan(0);
});

test('it starts disabled', async () => {
  const { el } = await group({ disabled: true });
  el.prepend(make());
  await Promise.resolve();
  expect(moving(el)).toHaveLength(0);
});

test('taken off the page in the middle of a motion, and put back', async () => {
  const { el, a, b, c } = await group();
  const parent = el.parentElement!;
  const style = a.getAttribute('style');
  a.remove();
  await painted();
  el.remove();
  expect(a.isConnected || el.contains(a)).toBe(false);
  expect(a.getAttribute('style')).toBe(style);
  parent.append(el);
  await wait(0);
  await rest(el);
  const before = top(c);
  b.remove();
  await Promise.resolve();
  expect(top(c)).toBeCloseTo(before, 0);
  await rest(el);
  expect(top(c)).toBeCloseTo(before - 48, 0);
});

test('nothing moves at the start, and the order can change from right to left', async () => {
  const el = await fixture<M3eMotionGroup>(html`
    <m3e-motion-group dir="rtl" style="display:flex;gap:8px">
      ${['Oslo', 'Bergen', 'Bodø'].map((city) => html`<m3e-button>${city}</m3e-button>`)}
    </m3e-motion-group>
  `);
  await wait(0);
  await painted();
  expect(moving(el).filter(({ effect }) => (effect as KeyframeEffect).target === el)).toEqual([]);
  const [first, , last] = [...el.children];
  expect(moving(first!)).toHaveLength(0);
  const before = [left(first!), left(last!)];
  el.prepend(last!);
  await Promise.resolve();
  expect(left(first!)).toBeCloseTo(before[0]!, 0);
  expect(left(last!)).toBeCloseTo(before[1]!, 0);
  await rest(el);
  expect(left(last!)).toBeGreaterThan(left(first!));
  expect(first!.getBoundingClientRect().right).toBeLessThan(left(last!));
  await expectAccessible(el);
});

test('a group in a group', async () => {
  const { el, a, c } = await group();
  const inner = document.createElement('m3e-motion-group');
  inner.append(make(), make());
  a.replaceWith(inner);
  await rest(el);
  const before = top(c);
  const added = make();
  inner.prepend(added);
  await painted();
  hold(el, 0);
  expect(top(c)).toBeCloseTo(before, 0);
  release(el);
  await rest(el);
  expect(top(c)).toBeCloseTo(before + 40, 0);
});
