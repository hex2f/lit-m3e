import { expect } from 'vitest';
import { frame, settled } from './helpers.js';

/** An element in the shadow root of another one. */
export const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

export const box = (el: Element) => el.getBoundingClientRect();

export const once = (el: EventTarget, type: string) =>
  new Promise<Event>((resolve) => el.addEventListener(type, resolve, { once: true }));

/** Wait until something is true, and fail if it does not happen. */
export async function until(condition: () => boolean, ms = 5000) {
  const end = performance.now() + ms;
  while (!condition() && performance.now() < end) await frame();
  expect(condition()).toBe(true);
}

/**
 * The highest speed of a value in units per second. A jump would be far above all others. Steps
 * from frame to frame would say less, because frames can be late.
 */
export async function topSpeed(read: () => number, ms: number) {
  const now = () => Number(document.timeline.currentTime);
  let [time, value] = [now(), read()];
  let top = 0;
  let before = 0;
  const end = time + ms;
  while (time < end) {
    await frame();
    const [t, v] = [now(), read()];
    // The motion may run after this in each frame. Then the value is still that of the last one.
    const passed = Math.max(t - time, before, 16);
    top = Math.max(top, (Math.abs(v - value) / passed) * 1000);
    before = t - time;
    [time, value] = [t, v];
  }
  return top;
}

const moves = (root: Element | ShadowRoot): boolean =>
  root.getAnimations().length > 0 ||
  [...root.querySelectorAll('*')].some((el) => el.shadowRoot && moves(el.shadowRoot));

/** Wait until nothing moves in an element, and what follows from that is on screen. */
export async function atRest(el: Element) {
  await settled();
  await until(() => !moves(el.shadowRoot!));
  await settled();
}
