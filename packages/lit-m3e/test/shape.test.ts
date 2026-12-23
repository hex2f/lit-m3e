import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import {
  boom,
  bun,
  circle,
  heart,
  mixShapes,
  morphKeyframes,
  morphShape,
  pill,
  shapes,
  softBoom,
  softBurst,
  sunny,
  type M3eShape,
  type Shape,
  type ShapeName,
} from '../src/shape/shape.js';
import { expectAccessible, fixture, record, wait } from './helpers.js';

const names = Object.keys(shapes) as ShapeName[];
const numbers = (css: string) => (css.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
const clip = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.shape')!;
const outline = (el: Element) => numbers(getComputedStyle(el).clipPath);
const supported = CSS.supports('clip-path', circle.css);

/** Points all along an outline. */
function along(values: number[]) {
  const points: [number, number][] = [[values[0]!, values[1]!]];
  for (let i = 2; i + 5 < values.length; i += 6) {
    const [x, y, ax, ay, bx, by] = values.slice(i, i + 6) as [
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const [px, py] = points.at(-1)!;
    for (let t = 0.05; t < 1.01; t += 0.05) {
      const s = 1 - t;
      const at = (a: number, b: number, c: number, d: number) =>
        s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d;
      points.push([at(px, ax, bx, x), at(py, ay, by, y)]);
    }
  }
  return points.map((point, i) => [point, points[(i + 1) % points.length]!] as const);
}

/** The area of an outline in percent of its box. */
const area = (values: number[]) =>
  Math.abs(along(values).reduce((sum, [[x, y], [nx, ny]]) => sum + x * ny - nx * y, 0)) / 2 / 100;

/** The length of an outline. */
const length = (values: number[]) =>
  along(values).reduce((sum, [[x, y], [nx, ny]]) => sum + Math.hypot(nx - x, ny - y), 0);

test('has the 35 official shapes, each in its box', () => {
  expect(names).toHaveLength(35);
  for (const name of names) {
    expect(shapes[name].name).toBe(name);
    if (supported) expect(CSS.supports('clip-path', shapes[name].css), name).toBe(true);
    const values = numbers(shapes[name].css);
    expect(Math.min(...values), name).toBeGreaterThan(-15);
    expect(Math.max(...values), name).toBeLessThan(115);
    // The one with the thinnest rays is `boom`.
    expect(area(values), name).toBeGreaterThan(35);
    expect(area(values), name).toBeLessThan(101);
  }
  expect(area(numbers(circle.css))).toBeCloseTo(78.5, 0);
});

test('morphs between any two shapes without folding over', () => {
  for (const from of names) {
    for (const to of names) {
      const [a, b] = morphKeyframes(shapes[from], shapes[to]);
      expect(numbers(a).length, `${from} to ${to}`).toBe(numbers(b).length);
      // The same outlines, only cut into more curves.
      expect(area(numbers(a)), from).toBeCloseTo(area(numbers(shapes[from].css)), 0);
      expect(area(numbers(b)), to).toBeCloseTo(area(numbers(shapes[to].css)), 0);
      if (from === to) continue;
      // An outline that turns inside out would lose its area on the way.
      const least = Math.min(area(numbers(a)), area(numbers(b)));
      expect(
        area(numbers(mixShapes(shapes[from], shapes[to], 0.5))),
        `${from} to ${to}`,
      ).toBeGreaterThan(least * 0.85);
    }
  }
});

test('a ray becomes a ray', () => {
  for (const [a, b] of [
    [softBoom, boom],
    [boom, softBoom],
  ] as const) {
    // Without its rays the outline would be much shorter on the way.
    const least = Math.min(length(numbers(a.css)), length(numbers(b.css)));
    expect(length(numbers(mixShapes(a, b, 0.5)))).toBeGreaterThan(least * 0.9);
  }
});

test('is the shape from the first moment, and any other one after a change', async () => {
  const el = await fixture<M3eShape>(
    html`<m3e-shape name="heart" style="width:120px"></m3e-shape>`,
  );
  const { width, height } = el.getBoundingClientRect();
  expect([width, height]).toEqual([120, 120]);
  if (!supported) return;
  const close = (shape: Shape) => {
    const [now, wanted] = [outline(clip(el)), numbers(shape.css)];
    expect(now.length).toBe(wanted.length);
    now.forEach((n, i) => expect(n).toBeCloseTo(wanted[i]!, 1));
  };
  close(heart);
  expect(clip(el).getAnimations()).toHaveLength(0);
  el.name = 'sunny';
  await el.updateComplete;
  expect(clip(el).getAnimations()).toHaveLength(1);
  await wait(900);
  expect(clip(el).getAnimations()).toHaveLength(0);
  close(sunny);
});

test('follows a new shape in the middle of a morph without a jump', async () => {
  if (!supported) return;
  const box = await fixture(html`<div style="width:200px;height:200px;background:red"></div>`);
  morphShape(box, circle);
  const change = (async () => {
    for (const shape of [boom, pill, boom, softBurst, bun, pill, circle]) {
      morphShape(box, shape);
      await wait(70);
    }
  })();
  let fastest = 0;
  let last: [number, number] | undefined;
  await record(() => {
    const time = Number(document.timeline.currentTime);
    const now = area(outline(box));
    if (last && time > last[0]) {
      fastest = Math.max(fastest, Math.abs(now - last[1]) / Math.max(16, time - last[0]));
    }
    last = [time, now];
    return now;
  }, 1400);
  await change;
  // Percent of the box in a millisecond. A jump from boom to a circle would be 2 and more.
  expect(fastest).toBeLessThan(0.75);
  expect(box.getAnimations()).toHaveLength(0);
  expect(area(outline(box))).toBeCloseTo(78.5, 0);
});

test('tells when a morph has ended or was replaced', async () => {
  if (!supported) return;
  const box = await fixture(html`<div style="width:100px;height:100px"></div>`);
  morphShape(box, circle);
  const first = morphShape(box, sunny);
  await wait(50);
  const second = morphShape(box, heart);
  expect(await first.finished).toBe(false);
  expect(await second.finished).toBe(true);
  expect(morphShape(box, heart)).toHaveProperty('finished');
});

test('reacts with the control around it', async () => {
  const el = await fixture(html`
    <button style="padding:20px">
      Leo <m3e-shape name="circle" hover="sunny" press="heart" style="width:80px"></m3e-shape>
    </button>
  `);
  const shape = el.querySelector('m3e-shape')!;
  const wanted = () => clip(shape).style.clipPath;
  const at = (s: Shape) =>
    numbers(s.css)
      .slice(0, 8)
      .map((n) => Math.round(n));
  const now = () =>
    numbers(wanted())
      .slice(0, 8)
      .map((n) => Math.round(n));
  if (!supported) return;
  await userEvent.hover(el);
  await shape.updateComplete;
  expect(now()).toEqual(at(sunny));
  el.dispatchEvent(new PointerEvent('pointerdown'));
  await shape.updateComplete;
  expect(now()).toEqual(at(heart));
  el.dispatchEvent(new PointerEvent('pointerup'));
  await shape.updateComplete;
  expect(now()).toEqual(at(sunny));
  await userEvent.unhover(el);
  await shape.updateComplete;
  expect(now()).toEqual(at(circle));
});

test('turns only its outline', async () => {
  const el = await fixture<M3eShape>(
    html`<m3e-shape name="pill" style="width:100px"><b>A</b></m3e-shape>`,
  );
  el.rotation = 45;
  const text = el.querySelector('b')!;
  const before = text.getBoundingClientRect();
  const places = await record(() => text.getBoundingClientRect().left - before.left, 700);
  expect(Math.max(...places.map(Math.abs))).toBeLessThan(0.6);
  expect(getComputedStyle(clip(el)).rotate).toBe('45deg');
});

test('is decoration, or an image if it has a name', async () => {
  const el = await fixture(html`
    <div>
      <m3e-shape name="boom"></m3e-shape>
      <m3e-shape name="heart" aria-label="Favourite"></m3e-shape>
      <m3e-shape name="arch"
        ><img
          alt="A door"
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='9' height='9'/%3E"
      /></m3e-shape>
    </div>
  `);
  await expectAccessible(el);
  expect(page.getByRole('img', { name: 'Favourite' }).elements()).toHaveLength(1);
  expect(page.getByRole('img', { name: 'A door' }).elements()).toHaveLength(1);

  const [first, second] = el.querySelectorAll('m3e-shape');
  first!.setAttribute('aria-label', 'New');
  second!.removeAttribute('aria-label');
  await second!.updateComplete;
  expect(first!.role).toBe('img');
  expect(second!.role).toBeNull();
});

test('can be removed in the middle of a morph', async () => {
  const el = await fixture<M3eShape>(html`<m3e-shape style="width:80px"></m3e-shape>`);
  const parent = el.parentElement!;
  el.name = 'boom';
  await wait(60);
  el.remove();
  el.name = 'flower';
  await wait(60);
  parent.append(el);
  await el.updateComplete;
  await wait(900);
  expect(clip(el).getAnimations()).toHaveLength(0);
  if (supported) expect(area(outline(clip(el)))).toBeCloseTo(area(numbers(shapes.flower.css)), 0);
});
