import { expect } from 'vitest';
import { frame } from './helpers.js';

/** All animations that run in the page, also in shadow roots. */
function running(root: Document | ShadowRoot = document): Animation[] {
  const all = root.getAnimations();
  for (const el of root.querySelectorAll('*')) {
    if (el.shadowRoot) all.push(...running(el.shadowRoot));
  }
  return all.filter((animation) => animation.playState !== 'finished');
}

/** Look at a motion that has just started, at exact times, however busy the machine is. */
export function film<T>(read: () => T, times: number[]): T[] {
  const all = running();
  for (const animation of all) animation.pause();
  const shots = times.map((time) => {
    for (const animation of all) animation.currentTime = time;
    return read();
  });
  for (const animation of all) animation.play();
  return shots;
}

/** Wait until nothing moves any more. */
export async function still() {
  const end = performance.now() + 8000;
  for (let quiet = 0; quiet < 3;) {
    await frame();
    const all = running();
    quiet = all.length ? 0 : quiet + 1;
    if (performance.now() > end) {
      const names = all.map(({ effect, playState, currentTime }) => {
        const { target } = effect as KeyframeEffect;
        const [keyframe] = (effect as KeyframeEffect).getKeyframes();
        return `${target?.localName}.${target?.className} ${playState} ${currentTime} ${JSON.stringify(keyframe)}`;
      });
      throw new Error(`Still moving after 8s: ${names.join(', ')}`);
    }
  }
}

/** Wait for a value, also on a machine that is busy with other things. */
export const eventually = <T>(read: () => T) => expect.poll(read, { timeout: 8000 });
