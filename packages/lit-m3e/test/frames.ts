/** Waiting for motion, without assumptions about how fast the machine is. */
import { wait } from './helpers.js';

const poker = document.createElement('hr');

/**
 * Wait for something that comes with a frame. WebKit stops drawing now and then if the machine is
 * busy, and does not go on until something in the page changes.
 */
export async function drawn<T>(promise: Promise<T>): Promise<T> {
  const poke = setInterval(() => {
    if (poker.isConnected) poker.remove();
    else document.body.append(poker);
  }, 700);
  try {
    return await promise;
  } finally {
    clearInterval(poke);
    poker.remove();
  }
}

export const frame = () => drawn(new Promise<number>((resolve) => requestAnimationFrame(resolve)));

/** Until after the next frame is painted. Sizes are observed between frame callbacks and that. */
export async function painted() {
  await frame();
  await wait(0);
}

/** Read something right before the next frame is painted, after all sizes have been observed. */
export const shown = <T>(read: () => T) =>
  drawn(
    new Promise<T>((resolve) => {
      const observer = new ResizeObserver(() => {
        observer.disconnect();
        const value = read();
        setTimeout(() => resolve(value));
      });
      observer.observe(document.body);
    }),
  );

/** Stop the clock of all motions, at a time after their start and before their end. */
export function hold(el: Element, ms: number) {
  for (const animation of el.getAnimations({ subtree: true })) {
    animation.pause();
    animation.currentTime = ms;
  }
}

export function release(el: Element) {
  for (const animation of el.getAnimations({ subtree: true })) animation.play();
}

/** What is in motion, for the message of a test that waits for too long. */
function describe(animation: Animation) {
  const effect = animation.effect as KeyframeEffect;
  const { playState, pending, currentTime, startTime } = animation;
  return JSON.stringify([
    [effect.target?.id, effect.target?.isConnected, playState, pending],
    [currentTime, startTime, document.timeline.currentTime],
    effect.getKeyframes()[0],
  ]);
}

/** Until nothing moves any more. */
export async function rest(el: Element) {
  const end = performance.now() + 9000;
  // One motion can be the reason for the next.
  for (let quiet = 0; quiet < 2;) {
    await painted();
    const running = el.getAnimations({ subtree: true });
    quiet = running.length ? 0 : quiet + 1;
    if (performance.now() > end)
      throw new Error(`Still moving: ${running.map(describe).join(' ')}`);
  }
}
