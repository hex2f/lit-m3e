import { html } from 'lit';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { expect, onTestFinished, test, vi } from 'vitest';
import '../src/fab/fab.js';
import type { M3eFab } from '../src/fab/fab.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { holdAt } from './overlay-helpers.js';
import { rest } from './selection-helpers.js';

// The machine may be busy, and real clicks wait for frames.
vi.setConfig({ testTimeout: 60000 });

const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const boxOf = (el: Element) => part(el, '.surface').getBoundingClientRect();

const icon = html`<svg slot="icon" viewBox="0 0 24 24"></svg>`;
const compose = (extended = false) => html`
  <div style="display: flex; justify-content: flex-end; width: 400px">
    <m3e-fab ?extended=${extended}>${icon}Compose</m3e-fab>
  </div>
`;

test('has the measurements of each size', async () => {
  const el = await fixture<M3eFab>(html`<m3e-fab aria-label="Compose">${icon}</m3e-fab>`);
  for (const [size, px, radius, iconSize] of [
    ['s', 56, 16, 24],
    ['m', 80, 20, 28],
    ['l', 96, 28, 36],
  ] as const) {
    el.size = size;
    await settled(el);
    await rest(100);
    const box = boxOf(el);
    const inner = el.querySelector('svg')!.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([px, px]);
    expect(getComputedStyle(part(el, '.surface')).borderTopLeftRadius).toBe(`${radius}px`);
    expect(inner.width).toBe(iconSize);
    expect(inner.left - box.left).toBeCloseTo((px - iconSize) / 2, 1);
    expect(inner.top - box.top).toBeCloseTo((px - iconSize) / 2, 1);
    expect(el.offsetWidth).toBe(px);
  }
});

test('extended: paddings, gap and a smallest width', async () => {
  const el = await fixture<M3eFab>(html`<m3e-fab extended>${icon}<b>Compose</b></m3e-fab>`);
  for (const [size, start, gap] of [
    ['s', 16, 8],
    ['m', 26, 12],
    ['l', 28, 16],
  ] as const) {
    el.size = size;
    await settled(el);
    await rest(100);
    const box = boxOf(el);
    const inner = el.querySelector('svg')!.getBoundingClientRect();
    const label = el.querySelector('b')!.getBoundingClientRect();
    expect(inner.left - box.left).toBeCloseTo(start, 1);
    expect(label.left - inner.right).toBeCloseTo(gap, 1);
    expect(box.right - label.right).toBeCloseTo(start, 1);
  }
  const short = await fixture<M3eFab>(html`<m3e-fab>Go</m3e-fab>`);
  expect(boxOf(short).width).toBe(80);
});

test('collapses to the trailing edge and expands again', async () => {
  const wrapper = await fixture(compose(true));
  const el = wrapper.querySelector('m3e-fab')!;
  const { right, width } = boxOf(el);
  const svg = el.querySelector('svg')!;
  const { height } = part(el, '.label').getBoundingClientRect();
  el.extended = false;
  await el.updateComplete;
  for (let i = 0; i < 15; i++) {
    await frame();
    const box = boxOf(el);
    expect(box.right).toBeCloseTo(right, 0);
    // The icon keeps its distance to the start.
    expect(svg.getBoundingClientRect().left - box.left).toBeCloseTo(16, 0);
    // The label never wraps.
    expect(part(el, '.label').getBoundingClientRect().height).toBeCloseTo(height, 0);
  }
  await rest(100);
  expect(boxOf(el).width).toBe(56);
  expect(getComputedStyle(part(el, '.label')).opacity).toBe('0');
  el.extended = true;
  await el.updateComplete;
  await rest(100);
  expect(boxOf(el).width).toBeCloseTo(width, 1);
  expect(boxOf(el).right).toBeCloseTo(right, 1);
  expect(svg.getBoundingClientRect().left - boxOf(el).left).toBeCloseTo(16, 1);
});

test('can turn around at any time without a jump', async () => {
  const wrapper = await fixture(compose(true));
  const el = wrapper.querySelector('m3e-fab')!;
  const { width } = boxOf(el);
  const surface = part(el, '.surface');
  let motions: Animation[] = [];
  for (const time of [35, 20, 60, 10, 90, 35, 150, 5, 45, 30]) {
    const before = boxOf(el).width;
    el.extended = !el.extended;
    await el.updateComplete;
    // It goes on from where it was: the browser draws a spring as short straight lines, which are
    // up to 0.6px off. And it has gone somewhere when it turns the next time.
    holdAt(surface, 0);
    expect(Math.abs(boxOf(el).width - before)).toBeLessThan(1);
    motions = holdAt(surface, time);
    expect(boxOf(el).width).not.toBeCloseTo(before, 1);
  }
  for (const motion of motions) motion.play();
  await rest(100);
  expect(boxOf(el).width).toBeCloseTo(width, 1);
  expect(el.querySelector('svg')!.getBoundingClientRect().left - boxOf(el).left).toBeCloseTo(16, 1);
  // And without a trace if it is removed on the way.
  el.extended = false;
  await wait(30);
  wrapper.remove();
  await wait(30);
});

test('mirrors in a right-to-left page', async () => {
  const wrapper = await fixture(html`<div dir="rtl">${compose(true)}</div>`);
  const el = wrapper.querySelector('m3e-fab')!;
  const svg = el.querySelector('svg')!;
  const { left } = boxOf(el);
  expect(boxOf(el).right - svg.getBoundingClientRect().right).toBeCloseTo(16, 1);
  el.extended = false;
  await rest(100);
  expect(boxOf(el).left).toBeCloseTo(left, 1);
  expect(svg.getBoundingClientRect().left - boxOf(el).left).toBeCloseTo(16, 1);
});

test('the icon stands still if the edge at the start does, as in a navigation rail', async () => {
  for (const dir of ['ltr', 'rtl']) {
    for (const size of ['s', 'l'] as const) {
      const wrapper = await fixture(html`
        <div dir=${dir}>
          <m3e-fab size=${size}>${icon}<b>Compose</b></m3e-fab>
        </div>
      `);
      const el = wrapper.querySelector('m3e-fab')!;
      const svg = el.querySelector('svg')!;
      const { left } = svg.getBoundingClientRect();
      const expectStill = () => {
        for (const time of [0, 30, 70, 120, 200, 300]) {
          const motions = holdAt(part(el, '.surface'), time);
          expect(motions.length).toBeGreaterThan(0);
          // In the large size the two places are 2px apart.
          expect(Math.abs(svg.getBoundingClientRect().left - left)).toBeLessThan(2.6);
        }
      };
      for (const extended of [true, false, true]) {
        el.extended = extended;
        await el.updateComplete;
        expectStill();
      }
      el.querySelector('b')!.textContent = 'Compose a message';
      await frame();
      await frame();
      expectStill();
    }
  }
});

test('extended: gets narrower to leave, keeps its height and its space', async () => {
  const wrapper = await fixture(html`
    <div style="display: flex; justify-content: flex-end; width: 400px">
      <span>Before</span>
      <m3e-fab extended>${icon}Compose</m3e-fab>
    </div>
  `);
  const el = wrapper.querySelector('m3e-fab')!;
  const text = wrapper.querySelector('span')!;
  const before = boxOf(el);
  const place = text.getBoundingClientRect().left;
  for (const [exited, from, to] of [
    [true, before.width, 56],
    [false, 56, before.width],
  ] as const) {
    el.exited = exited;
    await el.updateComplete;
    // At points of the motion, however late the machine is.
    const surface = part(el, '.surface');
    for (const time of [0, 20, 50, 90, 150, 250]) {
      const motions = holdAt(surface, time);
      const box = boxOf(el);
      if (time === 0) expect(box.width).toBeCloseTo(from, 0);
      if (time === 250) expect(Math.abs(box.width - to)).toBeLessThan(8);
      expect(box.height).toBeCloseTo(56, 1);
      expect(box.right).toBeCloseTo(before.right, 0);
      expect(text.getBoundingClientRect().left).toBeCloseTo(place, 0);
      if (time === 250) for (const motion of motions) motion.play();
    }
    await rest(100);
    expect(el.offsetWidth).toBeCloseTo(before.width, 0);
  }
  expect(boxOf(el).width).toBeCloseTo(before.width, 1);
});

test('another label while it is moving does not make it jump', async () => {
  const wrapper = await fixture(html`
    <div style="display: flex; justify-content: flex-end; width: 400px">
      <m3e-fab>${icon}<span>Go</span></m3e-fab>
    </div>
  `);
  const el = wrapper.querySelector('m3e-fab')!;
  const svg = el.querySelector('svg')!;
  await frame();
  await frame();
  el.extended = true;
  await settled(wrapper);
  holdAt(part(el, '.surface'), 60);
  const before = svg.getBoundingClientRect().left;
  el.querySelector('span')!.textContent = 'Create a new event';
  await frame();
  await frame();
  // The motion to the new width starts where the icon was.
  const motions = holdAt(part(el, '.surface'), 0);
  expect(svg.getBoundingClientRect().left).toBeCloseTo(before, 0);
  for (const motion of motions) motion.play();
  const whole = part(el, '.content').offsetWidth;
  await expect.poll(() => boxOf(el).width).toBeCloseTo(whole, 0);
  await rest(100);
  expect(svg.getBoundingClientRect().left - boxOf(el).left).toBeCloseTo(16, 1);
});

test('another label changes the width in place', async () => {
  const wrapper = await fixture(html`
    <div style="display: flex; justify-content: flex-end; width: 400px">
      <m3e-fab extended>${icon}<span>Compose</span></m3e-fab>
    </div>
  `);
  const el = wrapper.querySelector('m3e-fab')!;
  await frame();
  await frame();
  const { width } = boxOf(el);
  el.querySelector('span')!.textContent = 'Create a new event';
  await frame();
  await frame();
  const motions = holdAt(part(el, '.surface'), 0);
  expect(boxOf(el).width).toBeCloseTo(width, 0);
  for (const motion of motions) motion.play();
  await rest(100);
  expect(boxOf(el).width).toBeGreaterThan(width + 60);
});

test('exits out of reach and enters again', async () => {
  const el = await fixture<M3eFab>(html`<m3e-fab aria-label="Compose">${icon}</m3e-fab>`);
  const click = vi.fn();
  el.addEventListener('click', click);
  el.exited = true;
  await settled(el);
  await rest(100);
  expect(getComputedStyle(el).visibility).toBe('hidden');
  expect(el.offsetWidth).toBe(56);
  expect(page.getByRole('button', { name: 'Compose' }).elements()).toHaveLength(0);
  el.focus();
  expect(document.activeElement).not.toBe(el);
  el.exited = false;
  await settled(el);
  await rest(100);
  expect(boxOf(el).width).toBeCloseTo(56, 1);
  await userEvent.click(el);
  expect(click).toHaveBeenCalledTimes(1);
});

// The styles and the script have to agree, so the browser itself has to say it.
test.runIf(server.browser === 'chromium')('with reduced motion it only fades away', async () => {
  const session = cdp() as unknown as { send(method: string, options: object): Promise<void> };
  const reduce = (value: string) =>
    session.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value }],
    });
  await reduce('reduce');
  onTestFinished(() => reduce(''));
  const el = await fixture<M3eFab>(html`<m3e-fab aria-label="Compose">${icon}</m3e-fab>`);
  el.exited = true;
  await el.updateComplete;
  const surface = part(el, '.surface');
  const [fade] = holdAt(surface, 50);
  expect(boxOf(el).width).toBe(56);
  expect(getComputedStyle(surface).borderTopLeftRadius).toBe('16px');
  const opacity = Number(getComputedStyle(surface).opacity);
  expect(opacity).toBeGreaterThan(0);
  expect(opacity).toBeLessThan(1);
  fade!.play();
  await rest(100);
  expect(getComputedStyle(el).visibility).toBe('hidden');
});

test('keeps the label as its name while collapsed', async () => {
  const wrapper = await fixture(html`
    <div>
      <m3e-fab>${icon}Compose</m3e-fab>
      <m3e-fab variant="primary" extended>${icon}Create</m3e-fab>
      <m3e-fab variant="tertiary" href="#map">${icon}Navigate</m3e-fab>
      <m3e-fab variant="secondary" aria-label="Add">${icon}</m3e-fab>
    </div>
  `);
  await expectAccessible(wrapper);
  for (const name of ['Compose', 'Create', 'Add'])
    expect(page.getByRole('button', { name }).elements()).toHaveLength(1);
  expect(page.getByRole('link', { name: 'Navigate' }).elements()).toHaveLength(1);
});
