import { steady } from './frames.js';
import { frame, wait } from './helpers.js';

/** Whether an animation runs in the document, also inside of shadow roots. */
const moves = () =>
  [document, ...[...document.querySelectorAll('*')].flatMap((el) => el.shadowRoot ?? [])].some(
    (root) => root.getAnimations().some((animation) => animation.playState === 'running'),
  );

/** Wait for some time, and then until nothing moves any more: a busy machine is late. */
export async function rest(ms: number) {
  await wait(ms);
  for (let still = 0; still < 3; still = moves() ? 0 : still + 1) await frame();
}

/**
 * Read a value at every 10ms of the animations that run in an element, however late the machine is.
 * They run on afterwards.
 */
export function steps<T>(el: Element, read: () => T, ms: number): T[] {
  const motions = el.shadowRoot!.getAnimations();
  for (const motion of motions) motion.pause();
  const values: T[] = [];
  for (let time = 0; time <= ms; time += 10) {
    for (const motion of motions) motion.currentTime = time;
    values.push(read());
  }
  for (const motion of motions) {
    motion.currentTime = 0;
    motion.play();
  }
  return values;
}

/**
 * Reads a value together with the clock of the animations, to find jumps. A slow frame moves things
 * further than a fast one, so a step counts per 1/60 s.
 */
export function watch(read: () => number) {
  const samples: (readonly [value: number, ...times: number[]])[] = [];
  return {
    read() {
      const value = steady(read);
      // Moves on the compositor go on during a frame that takes long, all others do not.
      samples.push([value, Number(document.timeline.currentTime), performance.now()]);
      return value;
    },
    /** The largest step so far. */
    jump() {
      const sizes = samples.slice(1).map(([value, ...times], i) => {
        const [from, ...before] = samples[i]!;
        const frames = times.map((time, clock) => ((time - before[clock]!) * 60) / 1000);
        return Math.abs(value - from) / Math.max(1, ...frames);
      });
      return Math.max(0, ...sizes);
    },
  };
}
