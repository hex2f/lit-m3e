import { html } from 'lit';
import { expect, test } from 'vitest';
import { animateLayout, autoLayout, collapseInto, expandFrom } from '../src/core/layout.js';
import { fixture, wait } from './helpers.js';

const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
const box = (id: string, height = 40) =>
  html`<div id=${id} style="height:${height}px;flex:none;background:#ddd"></div>`;
const top = (el: Element) => el.getBoundingClientRect().top;

function make(id: string) {
  const el = document.createElement('div');
  el.id = id;
  el.style.cssText = 'height:40px;flex:none;background:#ccf';
  return el;
}

async function list() {
  const el = await fixture(
    html`<div style="display:flex;flex-direction:column;gap:8px;width:200px">
      ${box('a')}${box('b')}${box('c')}
    </div>`,
  );
  return { el, stop: autoLayout(el), a: el.children[0]!, b: el.children[1]!, c: el.children[2]! };
}

test('children glide from where they were when one is added', async () => {
  const { el, a, c } = await list();
  const before = top(c);
  el.prepend(make('new'));
  await Promise.resolve();
  expect(top(c)).toBeCloseTo(before, 0); // The first painted frame looks as before.
  await wait(700);
  expect(top(c)).toBeCloseTo(before + 48, 0);
  expect(a.getAnimations()).toHaveLength(0);
  expect((a as HTMLElement).style.cssText).not.toContain('translate');
});

test('an interrupted motion does not jump', async () => {
  const { el, c } = await list();
  let last = top(c);
  let worst = 0;
  const watch = async (ms: number) => {
    const end = performance.now() + ms;
    let time = performance.now();
    while (performance.now() < end) {
      await frame();
      const now = performance.now();
      const speed = Math.abs(top(c) - last) / Math.max(now - time, 8);
      worst = Math.max(worst, speed);
      last = top(c);
      time = now;
    }
  };
  for (let i = 0; i < 6; i++) {
    if (i % 2) el.firstElementChild!.remove();
    else el.prepend(make('new'));
    await Promise.resolve();
    expect(top(c)).toBeCloseTo(last, -1);
    await watch(90);
  }
  await watch(700);
  // 48px on this spring never move faster than about 0.5px/ms. A jump would be far above.
  expect(worst).toBeLessThan(1.5);
  expect(el.children).toHaveLength(3);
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
  await wait(700);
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
  await wait(700);
  expect(el.lastElementChild).toBe(b);
  expect((b as HTMLElement).inert).toBe(false);
  expect(getComputedStyle(b).position).toBe('static');
});

test('a resized child springs while its siblings are already in place in the flow', async () => {
  const { a, b, c } = await list();
  const before = top(c);
  (a as HTMLElement).style.height = '140px';
  await frame();
  await frame();
  expect((a as HTMLElement).offsetHeight).toBeLessThan(120);
  expect(top(c)).toBeLessThan(before + 80);
  // The flow position is final: only `translate` differs.
  expect((c as HTMLElement).offsetTop).toBeGreaterThan(190);
  await wait(800);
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
  await wait(700);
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
  await wait(900);
  expect(next.getBoundingClientRect().width).toBe(200);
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
  await wait(120);
  const mid = parseFloat(getComputedStyle(dialog!).translate);
  const back = collapseInto(dialog!, origin!);
  expect(parseFloat(getComputedStyle(dialog!).translate)).toBeCloseTo(mid, -1);
  expect(await back.finished).toBe(true);
});
