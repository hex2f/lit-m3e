import { expect } from 'vitest';
import { frame, record, wait } from './helpers.js';

/** Time for tests with many real clicks, which wait for frames that a busy machine is short of. */
export const SLOW = 60000;

function moving(root: Document | ShadowRoot): boolean {
  if (root.getAnimations().some((animation) => animation.playState === 'running')) return true;
  return [...root.querySelectorAll('*')].some((el) => el.shadowRoot && moving(el.shadowRoot));
}

/** Wait, and longer if something still moves, because the machine is slow. */
export async function still(ms = 0) {
  await wait(ms);
  const end = performance.now() + 5000;
  do await frame();
  while (moving(document) && performance.now() < end);
  await frame();
}

/** Stop everything that moves in an element at a point in time, however slow the machine is. */
export function holdAt(root: Element, ms: number): Animation[] {
  const motions = root.getAnimations({ subtree: true });
  for (const motion of motions) {
    motion.pause();
    motion.currentTime = ms;
  }
  return motions;
}

/**
 * Watch a value while it moves. No step may be larger than `limit` in a frame of 60 per second. A
 * busy machine drops frames, so what counts is the time between two readings: the real one, or that
 * of the animations, which catch up after a pause. The last value is the one at rest.
 */
export async function recordSmooth(read: () => number, ms: number, limit: number) {
  // Outside of a frame, Safari has values of the last one.
  await frame();
  const clock = () => [performance.now(), Number(document.timeline.currentTime)] as const;
  let times = clock();
  let last = read();
  const values = await record(() => {
    const now = clock();
    const value = read();
    const frames = Math.max(1, (now[0] - times[0]) / 16, (now[1] - times[1]) / 16);
    expect(Math.abs(value - last)).toBeLessThan(limit * frames);
    times = now;
    last = value;
    return value;
  }, ms);
  await still();
  return [...values, read()];
}
