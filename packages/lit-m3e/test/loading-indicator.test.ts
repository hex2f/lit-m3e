import { html } from 'lit';
import { page } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/loading-indicator/loading-indicator.js';
import type { M3eLoadingIndicator } from '../src/loading-indicator/loading-indicator.js';
import { expectAccessible, fixture, record, wait } from './helpers.js';

const shape = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.shape')!;
const running = (el: Element) =>
  shape(el)
    .getAnimations()
    .filter(({ playState }) => playState === 'running').length;

test('is 48px wide with a shape of 38px, in every size', async () => {
  const el = await fixture(html`<m3e-loading-indicator></m3e-loading-indicator>`);
  expect([el.offsetWidth, el.offsetHeight, shape(el).offsetWidth]).toEqual([48, 48, 38]);
  el.style.width = '240px';
  expect([el.offsetWidth, el.offsetHeight, shape(el).offsetWidth]).toEqual([240, 240, 190]);
});

test('has a container on demand', async () => {
  const el = await fixture<M3eLoadingIndicator>(
    html`<m3e-loading-indicator></m3e-loading-indicator>`,
  );
  const background = () => getComputedStyle(el).backgroundColor;
  expect(background()).toBe('rgba(0, 0, 0, 0)');
  el.contained = true;
  await el.updateComplete;
  expect(background()).not.toBe('rgba(0, 0, 0, 0)');
});

test('is a progress bar with a name', async () => {
  const el = await fixture(html`
    <div>
      <m3e-loading-indicator></m3e-loading-indicator>
      <m3e-loading-indicator label="Refreshing page" value="0.5"></m3e-loading-indicator>
    </div>
  `);
  await expectAccessible(el);
  const endless = page.getByRole('progressbar', { name: 'Loading' }).element();
  expect(endless.hasAttribute('aria-valuenow')).toBe(false);
  const pulled = page.getByRole('progressbar', { name: 'Refreshing page' }).element();
  expect(pulled.getAttribute('aria-valuenow')).toBe('0.5');
});

test('runs without an end, but only while it can be seen', async () => {
  const el = await fixture(html`
    <div style="height:100px;overflow:auto">
      <div style="height:1000px"></div>
      <m3e-loading-indicator></m3e-loading-indicator>
    </div>
  `);
  const indicator = el.querySelector('m3e-loading-indicator')!;
  await wait(100);
  expect(running(indicator)).toBe(0);
  el.scrollTop = 1000;
  await wait(150);
  expect(running(indicator)).toBe(4);
  el.scrollTop = 0;
  await wait(150);
  expect(running(indicator)).toBe(0);
  el.scrollTop = 1000;
  await wait(150);
  indicator.remove();
  await wait(50);
  expect(running(indicator)).toBe(0);
  el.append(indicator);
  await wait(150);
  expect(running(indicator)).toBe(4);
});

test('turns by seven quarters more than one turn in a loop, without a jump at the end', async () => {
  const el = await fixture(html`<m3e-loading-indicator></m3e-loading-indicator>`);
  await wait(100);
  const animations = shape(el).getAnimations();
  for (const animation of animations) animation.pause();
  const angleAt = (ms: number) => {
    for (const animation of animations) animation.currentTime = ms;
    const { rotate, transform } = getComputedStyle(shape(el));
    const { a, b } = new DOMMatrix(transform);
    return ((((parseFloat(rotate) || 0) + (Math.atan2(b, a) * 180) / Math.PI) % 360) + 360) % 360;
  };
  const loop = 4667;
  // 360° at a steady pace and 7 × 90°: a loop ends a quarter short of where it began.
  expect((angleAt(5000 + loop) - angleAt(5000) + 720) % 360).toBeCloseTo(270, 0);
  const before = angleAt(loop - 1);
  const after = angleAt(loop + 1);
  expect(Math.abs(((after - before + 540) % 360) - 180)).toBeLessThan(2);
});

test('follows a pull, and goes on from there when it is released', async () => {
  const el = await fixture<M3eLoadingIndicator>(
    html`<m3e-loading-indicator contained value="0"></m3e-loading-indicator>`,
  );
  await wait(80);
  expect(running(el)).toBe(0);
  expect(getComputedStyle(el).opacity).toBe('0');
  const widths = [];
  for (const value of [0.1, 0.3, 0.6, 1]) {
    el.value = value;
    await el.updateComplete;
    widths.push(el.getBoundingClientRect().width);
  }
  expect(widths).toEqual([...widths].toSorted((a, b) => a - b));
  expect(widths.at(-1)).toBeCloseTo(48, 1);
  expect(widths[0]).toBeLessThan(36);

  el.value = 0.5;
  await el.updateComplete;
  const start = el.getBoundingClientRect().width;
  el.value = undefined;
  const sizes = await record(() => el.getBoundingClientRect().width, 400);
  expect(Math.abs(sizes[0]! - start)).toBeLessThan(0.5);
  expect(sizes.at(-1)).toBeCloseTo(48, 1);
  expect(running(el)).toBe(4);
  expect(getComputedStyle(el).opacity).toBe('1');
});

test('goes on where it was after a move, and keeps nothing running once it is gone', async () => {
  const root = await fixture(html`
    <div>
      <div><m3e-loading-indicator></m3e-loading-indicator></div>
      <div></div>
    </div>
  `);
  const el = root.querySelector('m3e-loading-indicator')!;
  await expect.poll(() => running(el)).toBe(4);
  await wait(300);
  const time = Number(shape(el).getAnimations()[0]!.currentTime);
  root.children[1]!.append(el);
  await expect.poll(() => running(el)).toBe(4);
  for (const animation of shape(el).getAnimations())
    expect(Number(animation.currentTime)).toBeGreaterThanOrEqual(time);
  const [animation] = shape(el).getAnimations();
  el.remove();
  expect(animation!.playState).toBe('idle');
});
