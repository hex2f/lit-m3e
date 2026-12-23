import { html } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { animate, currentMotion, transition } from '../src/core/motion.js';
import { hold, release, rest } from './frames.js';
import { fixture } from './helpers.js';

afterEach(() => vi.restoreAllMocks());

const make = (style = '') =>
  fixture<HTMLElement>(html`<div style="width:80px;height:40px;${style}"></div>`);

/** Any computed colour as red, green, blue and alpha. */
function pixel(color: string) {
  const canvas = document.createElement('canvas').getContext('2d')!;
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  return [...canvas.getImageData(0, 0, 1, 1).data];
}

test('colours in different notations, and without numbers', async () => {
  for (const [from, to] of [
    ['rgb(255, 0, 0)', 'oklch(0.7 0.1 200)'],
    ['rgba(0, 0, 0, 0)', 'rgb(0, 0, 255)'],
    ['#ff0000', '#0000ff'],
    ['red', 'blue'],
    ['rgb(255, 0, 0)', 'rgb(0, 0, 255)'],
  ]) {
    const el = await make(`background-color:${to}`);
    animate(el, { backgroundColor: [from!, to!] }, { spring: 'slow-effects' });
    hold(el, 0);
    const shown = () => pixel(getComputedStyle(el).backgroundColor);
    const near = (now: number[], then: number[]) => now.every((n, i) => Math.abs(n - then[i]!) < 4);
    expect(near(shown(), pixel(from!)), `${from} at the start, not ${shown()}`).toBe(true);
    hold(el, 60);
    const between = shown();
    expect(near(between, pixel(from!)) || near(between, pixel(to!)), `${between}`).toBe(false);
    // It goes on from there.
    animate(el, { backgroundColor: [null, 'rgb(0, 255, 0)'] }, { spring: 'slow-effects' });
    hold(el, 0);
    expect(near(shown(), between), `${shown()} after ${between}`).toBe(true);
  }
});

test('a shadow grows out of none', async () => {
  const el = await make('box-shadow:0 4px 8px 3px rgb(0, 0, 0)');
  animate(el, { boxShadow: ['none', getComputedStyle(el).boxShadow] }, { spring: 'slow-effects' });
  hold(el, 0);
  expect(getComputedStyle(el).boxShadow).toMatch(/ 0px 0px 0px 0px$/);
  hold(el, 60);
  expect(getComputedStyle(el).boxShadow).not.toMatch(/ 0px 0px 0px 0px$| 0px 4px 8px 3px$/);
});

test('corners in percent start as large as they look', async () => {
  const el = await make('border-radius:50%');
  transition(el, ['border-radius'], () => (el.style.borderRadius = '4px'));
  hold(el, 0);
  const [across, down] = getComputedStyle(el).borderTopLeftRadius.split(' ').map(parseFloat);
  expect([across, down]).toEqual([40, 20]);
  release(el);
  await rest(el);
  expect(getComputedStyle(el).borderTopLeftRadius).toBe('4px');
});

test('with reduced motion the properties decide what an own spring may do', async () => {
  vi.spyOn(MediaQueryList.prototype, 'matches', 'get').mockReturnValue(true);
  const el = await make();
  const spring = { damping: 1, stiffness: 300 };
  animate(el, { width: [0, 80] }, { spring });
  animate(el, { translate: ['10px 0px', '0px 0px'] });
  expect(el.getAnimations()).toHaveLength(0);
  animate(el, { opacity: [0, 1] }, { spring });
  animate(el, { width: [0, 80] }, { spring, essential: true });
  expect(el.getAnimations()).toHaveLength(2);
});

test('a motion says where it is, how fast it is, and where it ends', async () => {
  const el = await make();
  animate(el, { translate: ['100px 0px', '10px 0px'] });
  hold(el, 50);
  const { values, velocities, targets } = currentMotion(el, 'translate')!;
  expect(values[0]).toBeLessThan(100);
  expect(velocities[0]).toBeLessThan(0);
  expect(targets).toEqual([10, 0]);
});

/** How the browser is told to move an element: `add` keeps it on the thread of the layout. */
const ways = (el: Element) =>
  el
    .getAnimations()
    .map(({ effect }) => effect as KeyframeEffect)
    .filter((effect) => 'translate' in effect.getKeyframes()[0]!)
    .map(({ composite }) => composite);

const LEFT = { translate: ['-80px 0px', '10px 0px'] } as const;

test('a translate keeps in step with a size of the same element, and when it is asked to', async () => {
  const el = await make('translate:10px');
  animate(el, LEFT);
  expect(ways(el)).toEqual(['replace']);
  animate(el, { ...LEFT, width: [0, 80] });
  expect(ways(el)).toEqual(['replace', 'add']);
  animate(el, LEFT, { sync: true });
  expect(ways(el)).toEqual(['replace', 'add']);
  animate(el, LEFT);
  expect(ways(el)).toEqual(['replace']);
  el.getAnimations().forEach((animation) => animation.cancel());
});

test('in step, it moves as it does on its own, and leaves nothing behind', async () => {
  const one = await make('translate:10px');
  const two = await make('translate:10px');
  const x = (el: Element) => parseFloat(getComputedStyle(el).translate);
  animate(one, LEFT);
  const { finished } = animate(two, LEFT, { sync: true });
  for (const ms of [0, 40, 90, 160]) {
    hold(one, ms);
    hold(two, ms);
    expect(x(two), `${ms}ms`).toBeCloseTo(x(one), 1);
  }
  // It turns around where it is.
  const at = x(two);
  animate(two, { translate: [null, '10px 0px'] }, { sync: true });
  hold(two, 0);
  expect(x(two)).toBeCloseTo(at, 1);
  expect(await finished).toBe(false);
  release(two);
  // At its end it waits there, and not at the start, until the browser says that it is over.
  const [, motion] = two.getAnimations();
  motion!.finish();
  expect(x(two)).toBeCloseTo(10, 1);
  await motion!.finished;
  await Promise.resolve();
  expect(two.getAnimations()).toEqual([]);
  expect(x(two)).toBe(10);
});
