import { html } from 'lit';
import { afterEach, expect, test } from 'vitest';
import {
  animateLayout,
  autoLayout,
  collapseInto,
  expandFrom,
  type LayoutOptions,
} from '../src/core/layout.js';
import { currentMotion } from '../src/core/motion.js';
import { frame, hold, painted, release, rest, shown } from './frames.js';
import { fixture, wait } from './helpers.js';

/** Still going when a busy machine comes back to it. */
const SLOW = { damping: 0.9, stiffness: 60 };

/** Keep the page busy after the first frames of a motion. Comes back in a task, not in a frame. */
async function busy(ms: number) {
  for (let i = 0; i < 3; i++) await painted();
  const end = performance.now() + ms;
  while (performance.now() < end);
  await wait(0);
}

const box = (id: string, height = 40) =>
  html`<div id=${id} style="height:${height}px;flex:none;background:#ddd"></div>`;
const top = (el: Element) => el.getBoundingClientRect().top;

/** The fastest move from frame to frame, in pixels per millisecond. A jump is far above a spring. */
async function fastestMove(el: Element, ms: number, read = top) {
  let last = read(el);
  let worst = 0;
  let time = Number(document.timeline.currentTime);
  let before = 16;
  const end = performance.now() + ms;
  while (performance.now() < end) {
    const [at, now] = await shown(() => [read(el), Number(document.timeline.currentTime)] as const);
    // A motion can start one frame late, so the frame before counts too.
    worst = Math.max(worst, Math.abs(at - last) / Math.max(16, now - time, before));
    [last, time, before] = [at, now, now - time];
  }
  return worst;
}

function make(id: string) {
  const el = document.createElement('div');
  el.id = id;
  el.style.cssText = 'height:40px;flex:none;background:#ccf';
  return el;
}

// Browsers report it as an error of the page if something changes sizes while they are observed.
const problems: string[] = [];
addEventListener('error', ({ message }) => problems.push(message));
afterEach(() => expect(problems.splice(0)).toEqual([]));

async function list(options?: LayoutOptions) {
  const el = await fixture(
    html`<div style="display:flex;flex-direction:column;gap:8px;width:200px">
      ${box('a')}${box('b')}${box('c')}
    </div>`,
  );
  return {
    el,
    stop: autoLayout(el, options),
    a: el.children[0]!,
    b: el.children[1]!,
    c: el.children[2]!,
  };
}

test('children glide from where they were when one is added', async () => {
  const { el, a, c } = await list();
  const before = top(c);
  el.prepend(make('new'));
  await Promise.resolve();
  expect(top(c)).toBeCloseTo(before, 0); // The first painted frame looks as before.
  await rest(el);
  expect(top(c)).toBeCloseTo(before + 48, 0);
  expect((a as HTMLElement).style.cssText).not.toContain('translate');
});

test('the first change is animated, also if the width has changed while the page was loading', async () => {
  const el = await fixture(
    html`<div style="display:flex;flex-direction:column;gap:8px;width:200px">
      <late-element></late-element>${box('a')}
    </div>`,
  );
  autoLayout(el);
  await rest(el);
  // As when a scroll bar comes with the content of the page.
  customElements.define('late-element', class extends HTMLElement {});
  el.style.width = '185px';
  await rest(el);
  const a = el.querySelector('#a')!;
  const before = top(a);
  el.prepend(make('new'));
  await Promise.resolve();
  expect(top(a)).toBeCloseTo(before, 0);
  await rest(el);
  expect(top(a)).toBeCloseTo(before + 48, 0);
});

test('an interrupted motion does not jump', async () => {
  const { el, c } = await list();
  const speed = fastestMove(c, 1300);
  for (let i = 0; i < 6; i++) {
    if (i % 2) el.firstElementChild!.remove();
    else el.prepend(make('new'));
    await wait(90);
  }
  // 48px on this spring never move faster than about 0.5px/ms.
  expect(await speed).toBeLessThan(1.5);
  await rest(el);
  expect(el.children).toHaveLength(3);
});

test('an interrupted motion goes on from where it is, as fast as it was', async () => {
  const { el, c } = await list();
  for (let i = 0; i < 6; i++) {
    const before = top(c);
    const speed = currentMotion(c, 'translate')?.velocities[1] ?? 0;
    if (i) expect(Math.abs(speed)).toBeGreaterThan(20);
    if (i % 2) el.firstElementChild!.remove();
    else el.prepend(make('new'));
    await Promise.resolve();
    expect(top(c)).toBeCloseTo(before, 0);
    hold(el, 0);
    expect(currentMotion(c, 'translate')!.velocities[1]).toBeCloseTo(speed, 0);
    hold(el, 60);
  }
  release(el);
  await rest(el);
});

test('a removed element fades out of the flow, and gets its style back', async () => {
  const { el, b, c } = await list();
  const style = b.getAttribute('style');
  const before = top(c);
  const place = top(b);
  b.remove();
  await Promise.resolve();
  expect(b.isConnected).toBe(true);
  expect((b as HTMLElement).inert).toBe(true);
  expect(top(b)).toBeCloseTo(place, 0);
  expect(top(c)).toBeCloseTo(before, 0);
  await rest(el);
  expect(b.isConnected).toBe(false);
  expect(b.getAttribute('style')).toBe(style);
  expect((b as HTMLElement).inert).toBe(false);
  expect(el.children).toHaveLength(2);
});

test('an element that comes back while leaving stays', async () => {
  const { el, b } = await list();
  b.remove();
  await wait(50);
  el.append(b);
  await rest(el);
  expect(el.lastElementChild).toBe(b);
  expect((b as HTMLElement).inert).toBe(false);
  expect(getComputedStyle(b).position).toBe('static');
});

test('a resized child springs while its siblings are already in place in the flow', async () => {
  const { el, a, b, c } = await list();
  const before = top(c);
  (a as HTMLElement).style.height = '140px';
  await painted();
  hold(el, 0);
  expect((a as HTMLElement).offsetHeight).toBe(40);
  expect(top(c)).toBeCloseTo(before, 0);
  // The flow position is final: only `translate` differs.
  expect((c as HTMLElement).offsetTop).toBeGreaterThan(190);
  hold(el, 80);
  expect((a as HTMLElement).offsetHeight).toBeGreaterThan(50);
  expect((a as HTMLElement).offsetHeight).toBeLessThan(130);
  release(el);
  await rest(el);
  expect((a as HTMLElement).offsetHeight).toBe(140);
  expect(top(c)).toBeCloseTo(before + 100, 0);
  expect(getComputedStyle(a).overflow).toBe('visible');
  expect(b.getAnimations()).toHaveLength(0);
});

test('an element travels between containers', async () => {
  const one = await list();
  const two = await list();
  const from = top(one.a);
  two.el.append(one.a);
  await Promise.resolve();
  expect(top(one.a)).toBeCloseTo(from, 0);
  await rest(two.el);
  expect(top(one.a)).toBeCloseTo(top(two.c) + 48, 0);
});

test('animateLayout morphs shared elements', async () => {
  const el = await fixture(
    html`<div style="position:relative;height:300px;width:300px">
      <div
        data-layout-id="x"
        style="position:absolute;left:0;top:0;width:50px;height:50px;border-radius:25px;background:rgb(255,0,0)"
      ></div>
    </div>`,
  );
  const next = document.createElement('div');
  next.dataset.layoutId = 'x';
  next.style.cssText =
    'position:absolute;left:100px;top:100px;width:200px;height:200px;border-radius:0;background:rgb(0,0,255)';
  await animateLayout(el, () => el.replaceChildren(next));
  const rect = next.getBoundingClientRect();
  const outer = el.getBoundingClientRect();
  expect(rect.left - outer.left).toBeCloseTo(0, 0);
  expect(rect.width).toBeCloseTo(50, 0);
  expect(parseFloat(getComputedStyle(next).borderTopLeftRadius)).toBeCloseTo(25, 0);
  expect(getComputedStyle(next).backgroundColor).toMatch(/rgb\(25\d, 0, \d\)/);
  await rest(el);
  expect(next.getBoundingClientRect().width).toBeCloseTo(200, 1);
});

test('container transform starts at the origin and can turn around', async () => {
  const el = await fixture(
    html`<div>
      <button
        style="position:fixed;left:20px;top:500px;width:56px;height:56px;border-radius:16px"
      ></button>
      <div
        style="position:fixed;left:200px;top:100px;width:400px;height:300px;border-radius:28px;background:#eee"
      ></div>
    </div>`,
  );
  const [origin, dialog] = [...el.children] as HTMLElement[];
  expandFrom(dialog!, origin!);
  const style = getComputedStyle(dialog!);
  const [, top0, , , left0] = /inset\(([\d.]+)px ([\d.]+)px ([\d.]+)px ([\d.]+)px/.exec(
    style.clipPath,
  )!;
  const [mx, my] = style.translate.split(' ').map(parseFloat);
  expect(200 + Number(left0) + mx!).toBeCloseTo(20, 0);
  expect(100 + Number(top0) + (my ?? 0)).toBeCloseTo(500, 0);
  hold(dialog!, 120);
  const mid = parseFloat(style.translate);
  expect(mid).toBeGreaterThan(-170);
  expect(mid).toBeLessThan(-10);
  const back = collapseInto(dialog!, origin!);
  hold(dialog!, 0);
  expect(parseFloat(style.translate)).toBeCloseTo(mid, 0);
  release(dialog!);
  expect(await back.finished).toBe(true);
});

/** The keyframes of a motion, as numbers. */
const path = (el: Element, property: 'translate' | 'clipPath') =>
  el
    .getAnimations()
    .map((animation) => (animation.effect as KeyframeEffect).getKeyframes())
    // One in step with a size has another one below it that stands still.
    .findLast(([first]) => property in first!)!
    .map((keyframe) =>
      String(keyframe[property])
        .match(/-?[\d.]+/g)!
        .map(Number),
    );

// In WebKit, styles lag behind the clock then, and with them everything that is measured.
test('a container transform finds its origin on a busy page', async () => {
  for (let i = 0; i < 5; i++) {
    const el = await fixture(
      html`<div>
        <button style="position:fixed;left:20px;top:500px;width:56px;height:56px"></button>
        ${[1, 2].map(
          () =>
            html`<div style="position:fixed;left:200px;top:100px;width:400px;height:300px"></div>`,
        )}
      </div>`,
    );
    const [origin, dialog, still] = [...el.children] as HTMLElement[];
    const goal = (of: HTMLElement) => [
      ...path(of, 'translate').at(-1)!,
      ...path(of, 'clipPath').at(-1)!,
    ];
    collapseInto(still!, origin!);
    const wanted = goal(still!);
    expandFrom(dialog!, origin!, { spring: SLOW });
    await busy(60);
    collapseInto(dialog!, origin!);
    goal(dialog!).forEach((n, at) =>
      expect(Math.abs(n - wanted[at]!), `${at}: ${n} for ${wanted[at]}`).toBeLessThan(1),
    );
  }
});

test('a motion that is taken over on a busy page goes on from where it is', async () => {
  for (let i = 0; i < 5; i++) {
    const [one, two] = [await list({ spring: SLOW }), await list({ spring: SLOW })];
    for (const { el } of [one, two]) el.prepend(make('new'));
    await busy(60);
    // The same motion, once left alone and once taken over by a change that changes nothing.
    await animateLayout(one.el, () => {}, { items: 'div', spring: SLOW });
    const twin = currentMotion(two.c, 'translate');
    // Unless the machine was so busy that it is over.
    if (twin) {
      const [, y] = path(one.c, 'translate')[0]!;
      expect(Math.abs(y! - twin.values[1]!), `${y} for ${twin.values[1]}`).toBeLessThan(1);
    }
    for (const { el, stop } of [one, two]) {
      stop();
      el.remove(); // Only what is in view is animated.
    }
  }
});

const left = (el: Element) => el.getBoundingClientRect().left;

test('an element that comes back while leaving turns around', async () => {
  const { el, b, c } = await list();
  b.remove();
  await Promise.resolve();
  hold(el, 60);
  const opacity = Number(getComputedStyle(b).opacity);
  expect(opacity).toBeLessThan(0.95);
  expect(opacity).toBeGreaterThan(0.05);
  const place = top(b);
  const next = top(c);
  c.before(b);
  await Promise.resolve();
  hold(el, 0);
  expect(Number(getComputedStyle(b).opacity)).toBeCloseTo(opacity, 1);
  expect(top(b)).toBeCloseTo(place, 0);
  expect(top(c)).toBeCloseTo(next, 0);
  release(el);
  await rest(el);
  expect(b.getAttribute('style')).toBe('height:40px;flex:none;background:#ddd');
  expect(el.children).toHaveLength(3);
});

test('siblings glide when an element is hidden and shown', async () => {
  const { el, b, c } = await list();
  const before = top(c);
  for (const hidden of [true, false]) {
    const start = top(c);
    (b as HTMLElement).style.display = hidden ? 'none' : '';
    await painted();
    hold(el, 0);
    expect(top(c)).toBeCloseTo(start, 0);
    release(el);
    await rest(el);
    expect(top(c)).toBeCloseTo(before - (hidden ? 48 : 0), 0);
  }
});

test('a class on the container that only moves its children animates them', async () => {
  const { el, a } = await list();
  const style = document.createElement('style');
  style.textContent = '.end { align-items: flex-end }';
  el.append(style);
  (a as HTMLElement).style.width = '50px';
  await rest(el);
  const before = left(a);
  el.classList.add('end');
  await Promise.resolve();
  expect(left(a)).toBeCloseTo(before, 0);
  await rest(el);
  expect(left(a)).toBeCloseTo(before + 150, 0);
});

test('what people look at stays still when something above it goes', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto">
      <div style="display:flex;flex-direction:column">
        ${Array.from({ length: 60 }, (_, i) => box(`n${i}`, 50))}
      </div>
    </div>
  `);
  const inner = outer.firstElementChild as HTMLElement;
  const stop = autoLayout(inner);
  outer.scrollTop = 1000;
  await frame();
  await frame();
  const seen = inner.children[22]!;
  const before = top(seen);
  const speed = fastestMove(seen, 400);
  inner.children[3]!.remove();
  await Promise.resolve();
  expect(top(seen)).toBeCloseTo(before, 0);
  expect(await speed).toBeLessThan(0.05);

  // The same for a part that is far longer than what is visible.
  const range = document.createRange();
  range.setStartBefore(inner.children[0]!);
  range.setEndAfter(inner.children[15]!);
  range.deleteContents();
  await Promise.resolve();
  expect(top(seen)).toBeCloseTo(before, 0);
  await rest(outer);
  expect(top(seen)).toBeCloseTo(before, 0);
  stop();
});

test('a list at its end closes the gap without a jump', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column">
      ${Array.from({ length: 20 }, (_, i) => box(`n${i}`, 50))}
    </div>
  `);
  const stop = autoLayout(outer);
  outer.scrollTop = 1e4;
  await frame();
  await frame();
  const seen = outer.children[16]!;
  const before = top(seen);
  const speed = fastestMove(seen, 900);
  outer.lastElementChild!.remove();
  await Promise.resolve();
  expect(top(seen)).toBeCloseTo(before, 0);
  expect(await speed).toBeLessThan(1);
  await rest(outer);
  expect(top(seen)).toBeCloseTo(before + 50, 0);
  stop();
});

test('new messages push the others up when a script shows the end', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column">
      ${Array.from({ length: 20 }, (_, i) => box(`n${i}`, 50))}
    </div>
  `);
  const stop = autoLayout(outer);
  outer.scrollTop = 1e4;
  await wait(50);
  const last = outer.lastElementChild!;
  const before = top(last);
  outer.append(make('new'));
  outer.scrollTop = 1e4;
  await Promise.resolve();
  expect(top(last)).toBeCloseTo(before, 0);
  await rest(outer);
  expect(top(last)).toBeCloseTo(before - 40, 0);
  stop();
});

/** A list that holds on to its end without a script, as in a chat. */
async function chat(style = '') {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column-reverse">
      <div style="margin-bottom:auto">
        <div style="display:flex;flex-direction:column">
          ${Array.from(
            { length: 20 },
            (_, i) => html`<div style=${style}><div style="height:50px">${i}</div></div>`,
          )}
        </div>
      </div>
    </div>
  `);
  const inner = outer.firstElementChild!.firstElementChild as HTMLElement;
  const stop = autoLayout(inner);
  for (let i = 0; i < 3; i++) await painted();
  return { outer, inner, last: inner.lastElementChild!, stop };
}
const movesIn = (el: Element) => el.getAnimations({ subtree: true }).length;

test('a list that holds on to its end stays still when older things come in above', async () => {
  const { inner, last, stop } = await chat();
  const before = top(last);
  const old = Array.from({ length: 5 }, (_, i) => make(`old${i}`));
  old[0]!.style.height = '40.5px';
  inner.prepend(...old);
  await Promise.resolve();
  expect(top(last)).toBeCloseTo(before, 0);
  expect(movesIn(inner)).toBe(0);
  stop();
});

test('a list that holds on to its end is pushed up by something new', async () => {
  const { outer, inner, last, stop } = await chat();
  const before = top(last);
  inner.append(make('new'));
  await Promise.resolve();
  expect(top(last)).toBeCloseTo(before, 0);
  await rest(outer);
  expect(top(last)).toBeCloseTo(before - 40, 0);
  // What leaves goes from where it was, and the others come back down.
  const gone = inner.lastElementChild!;
  const from = [top(gone), top(last)];
  gone.remove();
  await Promise.resolve();
  expect(top(gone)).toBeCloseTo(from[0]!, 0);
  expect(top(last)).toBeCloseTo(from[1]!, 0);
  await rest(outer);
  expect(top(last)).toBeCloseTo(before, 0);
  stop();
});

test('content that is only rendered in view does not move when people scroll to it', async () => {
  const { outer, inner, stop } = await chat(
    'content-visibility:auto;contain-intrinsic-size:auto 20px',
  );
  for (let i = 0; i < 20; i++) {
    outer.scrollTop -= 40;
    await painted();
    expect(movesIn(inner)).toBe(0);
  }
  stop();
  // Firefox says so as soon as an observer reads a size while this happens.
  if (navigator.userAgent.includes('Firefox')) problems.length = 0;
});

// Firefox scrolls after an element that an animation moves, if that makes the content longer.
for (const shownBefore of [true, false]) {
  test(`the scroll position stays when elements move ${shownBefore ? 'after' : 'before'} the first paint`, async () => {
    const outer = await fixture(html`
      <div style="height:300px;width:200px;overflow:auto">
        <div style="display:flex;flex-direction:column">
          ${Array.from({ length: 9 }, (_, i) => box(`n${i}`, 50))}
        </div>
      </div>
    `);
    const inner = outer.firstElementChild as HTMLElement;
    const stop = autoLayout(inner);
    outer.scrollTop = 110;
    if (shownBefore) for (let i = 0; i < 3; i++) await painted();
    for (let i = 0; i < 3; i++) {
      inner.children[2]!.before(inner.children[6]!);
      await Promise.resolve();
      const place = outer.scrollTop;
      for (let j = 0; j < 5; j++) {
        await painted();
        expect(outer.scrollTop).toBe(place);
      }
    }
    await rest(outer);
    expect(outer.style.getPropertyValue('overflow-anchor')).toBe('');
    // A new message right after the list is opened.
    outer.scrollTop = 1e4;
    if (shownBefore) for (let i = 0; i < 3; i++) await painted();
    inner.append(make('new'));
    outer.scrollTop = 1e4;
    await rest(outer);
    expect(outer.scrollTop).toBe(190);
    stop();
  });
}

test('nothing moves while people scroll through a list in motion', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column">
      ${Array.from({ length: 40 }, (_, i) => box(`n${i}`, 50))}
    </div>
  `);
  const stop = autoLayout(outer);
  const seen = outer.children[8] as HTMLElement;
  const content = () => top(seen) - outer.getBoundingClientRect().top + outer.scrollTop;
  outer.prepend(make('new'));
  await Promise.resolve();
  hold(outer, 60);
  const place = content();
  for (let i = 0; i < 20; i++) {
    outer.scrollTop += 12;
    await frame();
    expect(content()).toBeCloseTo(place, 0);
  }
  const before = top(seen);
  outer.firstElementChild!.remove();
  await Promise.resolve();
  expect(top(seen)).toBeCloseTo(before, 0);
  release(outer);
  await rest(outer);
  stop();
});

test('a list that is registered before it is in the page knows how far people scroll', async () => {
  // As with `ref()` in Lit: the element gets its children and its place in the page after that.
  const outer = await fixture<HTMLElement>(
    html`<div style="height:300px;width:200px;overflow:auto;overflow-anchor:none"></div>`,
  );
  const el = document.createElement('div');
  el.style.cssText = 'display:grid;gap:8px;padding-block:400px';
  autoLayout(el);
  const [a, b, c] = ['a', 'b', 'c'].map(make);
  el.append(a!, b!, c!);
  outer.append(el);
  await rest(el);
  outer.scrollTop = 250;
  await painted();
  const before = top(c!);
  el.prepend(c!);
  await Promise.resolve();
  expect(top(c!)).toBeCloseTo(before, 0);
  await rest(el);
  expect(top(c!)).toBeCloseTo(before - 96, 0);
  expect(getComputedStyle(el).position).toBe('relative');
});

test('a header that sticks to the edge stays there', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column">
      <div style="position:sticky;top:0;height:40px;flex:none"></div>
      ${Array.from({ length: 40 }, (_, i) => box(`n${i}`, 50))}
    </div>
  `);
  const stop = autoLayout(outer);
  outer.scrollTop = 500;
  await wait(50);
  const header = outer.firstElementChild!;
  const speed = fastestMove(header, 300);
  outer.children[14]!.remove();
  expect(await speed).toBeLessThan(0.05);
  stop();
});

test('only what is in view is animated', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:200px;overflow:auto;display:flex;flex-direction:column">
      ${Array.from({ length: 500 }, (_, i) => box(`n${i}`, 50))}
    </div>
  `);
  const stop = autoLayout(outer);
  outer.children[2]!.remove();
  await Promise.resolve();
  const moving = [...outer.children].filter((child) => child.getAnimations().length);
  expect(moving.length).toBeGreaterThan(4);
  expect(moving.length).toBeLessThan(14);
  stop();
});

test('rows of a table glide, and keep their columns while they leave', async () => {
  const table = await fixture<HTMLTableElement>(html`
    <table style="border-collapse:collapse;width:400px">
      <tbody>
        ${['Oslo', 'Bergen', 'Tromsø', 'Bodø'].map(
          (name, i) => html`
            <tr>
              <td style="padding:8px;border-bottom:1px solid">${name}</td>
              <td style="padding:8px;border-bottom:1px solid">${i * 14 + 3} departures</td>
            </tr>
          `,
        )}
      </tbody>
    </table>
  `);
  const body = table.tBodies[0]!;
  const stop = autoLayout(body);
  const [, second, third] = [...body.rows];
  const cells = [...second!.cells].map((cell) => cell.getBoundingClientRect());
  const place = top(third!);
  second!.remove();
  await Promise.resolve();
  expect(top(third!)).toBeCloseTo(place, 0);
  [...second!.cells].forEach((cell, i) => {
    const now = cell.getBoundingClientRect();
    expect(now.left).toBeCloseTo(cells[i]!.left, 0);
    expect(now.top).toBeCloseTo(cells[i]!.top, -0.5);
    expect(now.width).toBeCloseTo(cells[i]!.width, 0);
  });
  await rest(body);
  expect(second!.isConnected).toBe(false);
  expect(second!.cells[0]!.getAttribute('style')).toBe('padding:8px;border-bottom:1px solid');
  expect(top(third!)).toBeCloseTo(place - cells[0]!.height, 0);

  // Sorting.
  const rows = [...body.rows];
  const before = rows.map(top);
  body.append(...rows.toReversed());
  await Promise.resolve();
  rows.forEach((row, i) => expect(top(row)).toBeCloseTo(before[i]!, 0));
  stop();
});

for (const [name, style] of [
  ['zoom', 'zoom:1.5'],
  ['a transform', 'transform:scale(0.5);transform-origin:0 0'],
  ['right to left', 'direction:rtl'],
  ['a width with a fraction', 'width:333.4px'],
] as const) {
  test(`a grid can be shuffled with ${name}`, async () => {
    const outer = await fixture(html`
      <div style="width:360px;${style}">
        <div
          style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;border:3px solid;padding:5px"
        >
          ${Array.from({ length: 11 }, (_, i) => box(`n${i}`, 30 + (i % 3) * 10))}
        </div>
      </div>
    `);
    const grid = outer.firstElementChild as HTMLElement;
    const stop = autoLayout(grid);
    const items = [...grid.children];
    for (let round = 0; round < 3; round++) {
      const before = items.map((item) => item.getBoundingClientRect());
      const [first, ...others] = [...grid.children];
      grid.append(...others.toReversed(), first!);
      await Promise.resolve();
      hold(grid, 0);
      items.forEach((item, i) => {
        const now = item.getBoundingClientRect();
        for (const key of ['left', 'top', 'width', 'height'] as const) {
          expect(now[key], `${round} ${key} ${i}`).toBeCloseTo(before[i]![key], -0.3);
        }
      });
      hold(grid, 80);
    }
    release(grid);
    await rest(grid);
    // A removed element stays where it is while it fades.
    const gone = grid.children[5]!;
    const place = gone.getBoundingClientRect();
    gone.remove();
    await Promise.resolve();
    expect(left(gone)).toBeCloseTo(place.left, -0.3);
    expect(top(gone)).toBeCloseTo(place.top, -0.3);
    await rest(grid);
    const clean = [...grid.children].map((item) => item.getBoundingClientRect().left);
    stop();
    expect([...grid.children].map((item) => item.getBoundingClientRect().left)).toEqual(clean);
  });
}

test('containers in containers do not jump', async () => {
  const outer = await fixture(html`
    <div style="display:flex;flex-direction:column;gap:8px;width:200px">
      ${['x', 'y'].map(
        (name) => html`
          <div style="display:flex;flex-direction:column;gap:4px;padding:8px;border:1px solid">
            ${box(`${name}1`)}${box(`${name}2`)}${box(`${name}3`)}
          </div>
        `,
      )}
    </div>
  `);
  const [x, y] = [...outer.children] as HTMLElement[];
  const stops = [outer, x!, y!].map((el) => autoLayout(el));
  const seen = y!.children[1]!;
  for (let i = 0; i < 6; i++) {
    const before = top(seen);
    if (i % 2) x!.firstElementChild!.remove();
    else x!.prepend(make('new'));
    if (i === 3) y!.append(x!.children[1]!);
    // The outer one sees a new size of the inner one with the next frame, or at once if it is
    // animating that size already.
    if (i) await Promise.resolve();
    else await painted();
    hold(outer, 0);
    expect(top(seen), String(i)).toBeCloseTo(before, 0);
    hold(outer, 100);
    const now = top(seen);
    await painted();
    expect(top(seen), `${i} later`).toBeCloseTo(now, 0);
  }
  release(outer);
  await rest(outer);
  expect(x!.children).toHaveLength(2);
  expect(y!.children).toHaveLength(4);
  for (const stop of stops) stop();
});

for (const dir of ['ltr', 'rtl'] as const) {
  test(`content of what is resized starts where it was, ${dir}`, async () => {
    const el = await fixture(html`
      <div dir=${dir} style="display:grid;gap:8px;width:400px">
        ${[0, 1].map(
          () => html`
            <div class="outer" style="display:flex">
              <div class="part" style="display:flex">
                <div class="part" style="width:40px;height:30px"></div>
              </div>
              <div class="part" style="width:70px;height:20px"></div>
            </div>
          `,
        )}
      </div>
    `);
    const all = [...el.querySelectorAll<HTMLElement>('.outer, .part')];
    const outer = [...el.children] as HTMLElement[];
    const rects = () => all.map((item) => item.getBoundingClientRect());
    const same = (before: DOMRect[], tolerance: number) =>
      rects().forEach((rect, i) => {
        for (const side of ['left', 'top', 'right', 'bottom'] as const) {
          const text = `${i} ${side}: ${before[i]![side]} to ${rect[side]}`;
          expect(Math.abs(rect[side] - before[i]![side]), text).toBeLessThan(tolerance);
        }
      });
    const tall = () => {
      el.style.gridTemplateColumns = '1fr 1fr';
      for (const item of outer)
        item.style.cssText = 'display:flex;height:160px;align-items:start;justify-content:start';
    };
    const flat = () => {
      el.style.gridTemplateColumns = '';
      for (const item of outer)
        item.style.cssText = 'display:flex;height:50px;align-items:center;justify-content:center';
    };
    tall();
    for (const change of [flat, tall, flat]) {
      const before = rects();
      await animateLayout(el, change, { items: '.outer, .part' });
      hold(el, 0);
      same(before, 0.6);
      release(el);
      if (change === tall)
        hold(el, 60); // The next one interrupts it.
      else {
        await rest(el);
        const after = rects();
        change();
        same(after, 0.1);
      }
    }
  });
}

test('what moves next to a size that changes is in step with it, whoever animates that', async () => {
  for (const resize of [true, false]) {
    const { el, a, b, c } = await list({ resize });
    // A browser moves things ahead of the layout, but not if a move is added to another one.
    const ways = (item: Element) =>
      item.getAnimations().map(({ effect }) => (effect as KeyframeEffect).composite);
    (a as HTMLElement).style.height = '80px';
    await painted();
    await painted();
    expect(ways(b)).toEqual(['replace', 'add']);
    await rest(el);
    // Nothing changes its size here.
    el.append(b);
    await painted();
    expect(ways(c)).toEqual(['replace']);
    await rest(el);
  }
});

test('a square stays a square while its size changes', async () => {
  const el = await fixture(html`
    <div style="display:flex;width:400px;height:300px;align-items:start">
      <div style="width:200px;aspect-ratio:1"><div style="height:100%"></div></div>
    </div>
  `);
  const square = el.firstElementChild as HTMLElement;
  const inner = square.firstElementChild!;
  const sizes: number[] = [];
  const sample = (times: number[]) => {
    for (const ms of times) {
      hold(el, ms);
      const { width, height } = square.getBoundingClientRect();
      expect(Math.abs(width - height), `${width} x ${height} at ${ms}`).toBeLessThan(0.6);
      expect(Math.abs(inner.getBoundingClientRect().height - height)).toBeLessThan(0.6);
      sizes.push(width);
    }
    release(el);
  };
  const to = (width: number) => animateLayout(el, () => (square.style.width = `${width}px`));
  const whole = Array.from({ length: 22 }, (_, i) => i * 20);
  await to(48);
  sample(whole);
  await rest(el);
  expect(Math.min(...sizes)).toBeGreaterThan(47.4);
  expect(sizes.some((size) => size > 80 && size < 150)).toBe(true);
  await to(200);
  sample(whole);
  // Turning around on the way, in both directions.
  await to(48);
  sample([0, 20, 40, 60, 80]);
  await to(200);
  sample([0, 20, 40, 60, 80]);
  await to(48);
  sample(whole);
  await rest(el);
  expect(square.getBoundingClientRect().width).toBeCloseTo(48, 1);
});

test('lines do not break while a width gets smaller', async () => {
  const el = await fixture(html`
    <div style="display:grid;grid-template-columns:400px;justify-items:start">
      <span style="display:block;width:100%">Two words</span>
    </div>
  `);
  const text = el.firstElementChild as HTMLElement;
  const height = text.offsetHeight;
  autoLayout(el);
  await animateLayout(el, () => (text.style.width = 'max-content'));
  for (let ms = 0; ms < 440; ms += 20) {
    hold(el, ms);
    expect(text.offsetHeight, `${ms}`).toBe(height);
  }
  release(el);
  await rest(el);
});

test('a size that changes again on its way leaves nothing behind', async () => {
  const { el, a } = await list();
  for (const height of [120, 60, 200, 80]) {
    (a as HTMLElement).style.height = `${height}px`;
    await wait(60);
  }
  await rest(el);
  expect((a as HTMLElement).offsetHeight).toBe(80);
  expect(getComputedStyle(a).overflow).toBe('visible');
});

test('a shared element that is changed again on its way does not jump', async () => {
  const el = await fixture(html`<div style="position:relative;height:300px;width:300px"></div>`);
  const small = document.createElement('div');
  const large = document.createElement('div');
  small.dataset.layoutId = large.dataset.layoutId = 'x';
  small.style.cssText = 'position:absolute;left:0;top:0;width:50px;height:50px;background:#f00';
  large.style.cssText =
    'position:absolute;left:100px;top:100px;width:200px;height:200px;background:#00f';
  el.append(small);
  for (const next of [large, small, large, small]) {
    const before = el.firstElementChild!.getBoundingClientRect();
    await animateLayout(el, () => el.replaceChildren(next));
    hold(el, 0);
    const now = next.getBoundingClientRect();
    for (const key of ['left', 'top', 'width', 'height'] as const) {
      expect(now[key], key).toBeCloseTo(before[key], 0);
    }
    hold(el, 110);
  }
  release(el);
  await rest(el);
  expect(small.getBoundingClientRect().width).toBeCloseTo(50, 1);
});

test('shared elements in shared elements go along, and invisible ones do not count', async () => {
  const el = await fixture(html`
    <div style="position:relative;width:300px;height:300px">
      <div data-layout-id="card" style="width:100px;height:100px">
        <div data-layout-id="cover" style="width:100px;height:40px"></div>
        <p>Text</p>
      </div>
      <div data-layout-id="card" hidden style="position:absolute;inset:0">
        <div data-layout-id="cover" style="width:300px;height:200px"></div>
        <p>More</p>
      </div>
    </div>
  `);
  const [card, page] = [...el.children] as HTMLElement[];
  const toggle = async (open: boolean) => {
    await animateLayout(
      el,
      () => {
        page!.hidden = !open;
        // It keeps its room behind the page.
        card!.style.visibility = open ? 'hidden' : '';
      },
      { items: '[data-layout-id]' },
    );
    hold(el, 0);
  };
  const size = (element: Element) => {
    const { width, height } = element.getBoundingClientRect();
    return [Math.round(width), Math.round(height)];
  };
  await toggle(true);
  const [cover, text] = [...page!.children];
  expect(size(page!)).toEqual([100, 100]);
  expect(size(cover!)).toEqual([100, 40]);
  // The picture is there all the time, the text fades in.
  expect(getComputedStyle(cover!).opacity).toBe('1');
  expect(Number(getComputedStyle(text!).opacity)).toBeCloseTo(0, 1);
  release(el);
  await rest(el);
  await toggle(false);
  expect(size(card!)).toEqual([300, 300]);
  expect(size(card!.firstElementChild!)).toEqual([300, 200]);
  release(el);
  await rest(el);
  expect(size(card!)).toEqual([100, 100]);
});

test('an element that is dragged keeps its distance to its place', async () => {
  const { el, a, b, c } = await list();
  const start = top(a);
  (a as HTMLElement).style.translate = '0px 40px';
  // Something else changes while it is held: it stays in the hand.
  const more = document.createElement('div');
  more.style.height = '20px';
  c.after(more);
  await painted();
  hold(el, 0);
  expect(top(a) - start).toBeCloseTo(40, 0);
  release(el);
  await rest(el);
  expect(top(a) - start).toBeCloseTo(40, 0);
  // It is let go: the way starts there.
  await animateLayout(el, () => {
    (a as HTMLElement).style.translate = '';
    b.after(a);
  });
  hold(el, 0);
  expect(top(a) - start).toBeCloseTo(40, 0);
  release(el);
  await rest(el);
  expect(top(b)).toBeCloseTo(start, 0);
  expect(el.children[1]).toBe(a);
});

test('a single change does not end the motions of autoLayout', async () => {
  const { el, a, b, c } = await list({ spring: SLOW });
  const start = top(a);
  const height = (item: Element) => item.getBoundingClientRect().height;
  const options = { items: '#a, #b, #c', spring: SLOW };
  const first = () => {
    b.after(a);
    (c as HTMLElement).style.height = '80px';
  };
  void animateLayout(el, first, options);
  await painted();
  await painted();
  hold(el, 100);
  const before = [top(b), height(c)] as const;
  expect(before[0] - start).toBeGreaterThan(5);
  expect(before[1]).toBeLessThan(75);
  // The next one, while the others are on their way.
  await animateLayout(el, () => a.before(c), options);
  hold(el, 0);
  expect(Math.abs(top(b) - before[0])).toBeLessThan(2);
  expect(Math.abs(height(c) - before[1])).toBeLessThan(2);
  // Nothing goes back to a place or a size from the time in between.
  for (const animation of el.getAnimations({ subtree: true })) animation.finish();
  await painted();
  await painted();
  hold(el, 0);
  expect(top(b)).toBeCloseTo(start, 0);
  expect(height(c)).toBeCloseTo(80, 0);
});

test('an element that is dragged stays in the hand while it changes its place', async () => {
  const { el, a, b } = await list();
  const start = top(a);
  const other = top(b) - start;
  const held = a as HTMLElement;
  held.style.translate = '0px 40px';
  // The others make room, and the page corrects the distance for the pointer.
  b.after(a);
  held.style.translate = `0px ${40 - other}px`;
  await painted();
  hold(el, 0);
  expect(top(a) - start).toBeCloseTo(40, 0);
  expect(top(b) - start).toBeCloseTo(other, 0);
  release(el);
  await rest(el);
  expect(top(a) - start).toBeCloseTo(40, 0);
  expect(top(b)).toBeCloseTo(start, 0);
});

/** Cards that cover each other when one moves over the others. */
const cards = (count: number, style = '') =>
  Array.from({ length: count }, (_, i) => {
    const card = document.createElement('div');
    card.id = `card${i}`;
    card.style.cssText = `height:60px;background:hsl(${i * 50} 60% 70%);${style}`;
    return card;
  });

/** What people see in the middle of the place where two elements cover each other. */
function onTop(one: Element, other: Element) {
  const [a, b] = [one.getBoundingClientRect(), other.getBoundingClientRect()];
  const x = [Math.max(a.left, b.left), Math.min(a.right, b.right)] as const;
  const y = [Math.max(a.top, b.top), Math.min(a.bottom, b.bottom)] as const;
  expect(x[1] - x[0], 'they cover each other').toBeGreaterThan(2);
  expect(y[1] - y[0], 'they cover each other').toBeGreaterThan(2);
  return document.elementFromPoint((x[0] + x[1]) / 2, (y[0] + y[1]) / 2);
}

for (const [name, outer, inner] of [
  ['in a grid', 'display:grid;gap:8px', ''],
  ['in the normal flow', '', ''],
  ['with levels of their own', 'display:grid;gap:8px', 'position:relative;z-index:3'],
] as const) {
  test(`what takes the place of another is above its siblings ${name}`, async () => {
    const page = await fixture(html`
      <div style="position:relative">
        <div style="width:300px;min-height:400px;${outer}"></div>
        <div style="position:absolute;inset:70px 0 auto;height:20px"></div>
      </div>
    `);
    const [el, bar] = [...page.children] as [HTMLElement, HTMLElement];
    const style = el.style.cssText;
    const all = cards(4, inner);
    all.forEach((card) => (card.dataset.layoutId = card.id));
    const [detail] = cards(1, 'height:300px');
    detail!.dataset.layoutId = 'card1';
    el.append(detail!);
    const styles = all.map((card) => card.getAttribute('style'));
    await animateLayout(el, () => el.replaceChildren(...all), { items: '[data-layout-id]' });
    hold(el, 20);
    expect(onTop(all[1]!, all[2]!)).toBe(all[1]);
    // What is above all of them, such as a bar, stays there. With levels of its own, the page
    // has decided about that itself.
    if (!inner) expect(onTop(all[1]!, bar)).toBe(bar);
    // Turning around, and back again.
    await animateLayout(el, () => el.replaceChildren(detail!), { items: '[data-layout-id]' });
    await animateLayout(el, () => el.replaceChildren(...all), { items: '[data-layout-id]' });
    hold(el, 5);
    expect(onTop(all[1]!, all[2]!)).toBe(all[1]);
    release(el);
    await rest(el);
    expect(all.map((card) => card.getAttribute('style'))).toEqual(styles);
    expect(getComputedStyle(all[1]!).zIndex).toBe(inner ? '3' : 'auto');
    expect(el.style.cssText).toBe(style);
  });
}

test('a view that comes with a container of its own does the same', async () => {
  const el = await fixture(html`<div style="width:300px;min-height:400px"></div>`);
  const [detail] = cards(1, 'height:300px');
  detail!.dataset.layoutId = 'card0';
  el.append(detail!);
  const all = cards(3);
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;gap:8px';
  for (const card of all) {
    card.dataset.layoutId = card.id;
    const picture = document.createElement('div');
    picture.dataset.layoutId = `${card.id}-picture`;
    card.append(picture);
  }
  grid.append(...all);
  let stop = () => {};
  const change = async () => {
    el.replaceChildren(grid);
    stop = autoLayout(grid);
    await Promise.resolve();
    // Elements with a shadow root get their size later.
    for (const card of all) card.style.height = '80px';
  };
  await animateLayout(el, change, { items: '[data-layout-id]' });
  hold(el, 20);
  expect(all.map((card) => getComputedStyle(card).zIndex)).toEqual(['1', 'auto', 'auto']);
  expect(onTop(all[0]!, all[1]!)).toBe(all[0]);
  expect(all[1]!.offsetHeight).toBe(80);
  // The others appear, each of them as a whole.
  expect(+getComputedStyle(all[1]!).opacity).toBeLessThan(0.9);
  expect(getComputedStyle(all[1]!.firstElementChild!).opacity).toBe('1');
  release(el);
  await rest(el);
  stop();
});

test('one element that moves alone is above the others', async () => {
  const el = await fixture(html`<div style="display:grid;gap:8px;width:200px"></div>`);
  const all = cards(5);
  el.append(...all);
  const stop = autoLayout(el);
  el.prepend(all[4]!);
  await Promise.resolve();
  hold(el, 70);
  const covered = all.slice(0, 4).find((card) => {
    const [a, b] = [card.getBoundingClientRect(), all[4]!.getBoundingClientRect()];
    return a.bottom > b.top + 4 && a.top < b.bottom - 4;
  });
  expect(onTop(all[4]!, covered!)).toBe(all[4]);
  // It leaves on its way: what leaves is below the others.
  all[4]!.remove();
  await Promise.resolve();
  expect(getComputedStyle(all[4]!).zIndex).toBe('-1');
  release(el);
  await rest(el);
  expect(all[4]!.style.position).toBe('');

  // The order of the page counts for the rest, such as for many that move, and for neighbours.
  for (const change of [
    () => el.append(...[...el.children].toReversed()),
    () => el.children[1]!.after(el.children[0]!),
    () => el.prepend(all[4]!),
  ]) {
    change();
    await Promise.resolve();
    for (const card of el.children) expect(getComputedStyle(card).zIndex).toBe('auto');
  }
  await rest(el);
  stop();
});

test('an element that comes from another container is above both', async () => {
  const el = await fixture(html`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:300px">
      <div style="display:grid;gap:8px;align-content:start"></div>
      <div style="display:grid;gap:8px;align-content:start"></div>
    </div>
  `);
  const [left_, right] = [...el.children] as HTMLElement[];
  const [a, b, c, d] = cards(4);
  left_!.append(a!, b!);
  right!.append(d!, c!);
  const stops = [autoLayout(left_!), autoLayout(right!)];
  const before = [left_!.style.cssText, el.style.cssText];
  left_!.append(d!); // It crosses the other card, which moves up and is in the later column.
  await Promise.resolve();
  hold(el, 80);
  expect(onTop(d!, c!)).toBe(d);
  release(el);
  await rest(el);
  expect([left_!.style.cssText, el.style.cssText]).toEqual(before);
  expect(getComputedStyle(left_!).zIndex).toBe('auto');
  for (const stop of stops) stop();
});

test('animateLayout and autoLayout do not both move an element', async () => {
  const { el, a, b, c } = await list();
  for (const item of [a, b, c]) (item as HTMLElement).dataset.layoutId = item.id;
  const before = [a, b, c].map(top);
  await animateLayout(document.body, () => el.append(a), { items: '[data-layout-id]' });
  [a, b, c].forEach((item, i) => expect(top(item)).toBeCloseTo(before[i]!, 0));
  await rest(el);
  expect(top(a)).toBeCloseTo(before[2]!, 0);
  // It still knows where everything is.
  el.prepend(a);
  await Promise.resolve();
  expect(top(a)).toBeCloseTo(before[2]!, 0);
});

test('a change that fails does not block others', async () => {
  const { el, a, c } = await list();
  await expect(
    animateLayout(el, () => {
      throw new Error('no');
    }),
  ).rejects.toThrow('no');
  await expect(
    animateLayout(document.body, () => Promise.reject(new Error('no')), { items: 'div' }),
  ).rejects.toThrow('no');
  const before = top(c);
  a.remove();
  await Promise.resolve();
  expect(top(c)).toBeCloseTo(before, 0);
  await rest(el);
  expect(top(c)).toBeCloseTo(before - 48, 0);
});

test('stopping in the middle cleans up', async () => {
  const { el, stop, b } = await list();
  b.remove();
  await wait(40);
  stop();
  await Promise.resolve();
  expect(b.isConnected).toBe(false);
  expect(b.getAttribute('style')).toBe('height:40px;flex:none;background:#ddd');
  expect(el.style.position).toBe('');
  expect(el.style.isolation).toBe('');
  el.append(b);
  await Promise.resolve();
  expect(b.getAnimations()).toHaveLength(0);
});

// The bubbles of a chat, say, grow from their corner. The next one comes while they still do.
test.for([
  ['100% 100%', 'none'],
  ['0 0', 'none'],
  ['0 100%', '20deg'],
] as const)(
  'an item that grows from %s and is turned by %s stays in its column',
  async ([origin, rotate]) => {
    const { el } = await list({ enter: 'scale', spring: SLOW });
    await rest(el);
    const item = make('d');
    item.style.transformOrigin = origin;
    item.style.rotate = rotate;
    el.append(item);
    do await painted();
    while (parseFloat(getComputedStyle(item).scale) < 0.9);
    el.prepend(make('e'));
    await painted();
    // It makes room for the new one, but does not move sideways.
    const { values } = currentMotion(item, 'translate')!;
    expect(Math.abs(values[1]!)).toBeGreaterThan(5);
    expect(Math.abs(values[0]!)).toBeLessThan(0.5);
  },
);
