import {
  animate,
  isMoving,
  resolveSpring,
  type MotionHandle,
  type MotionOptions,
} from './motion.js';
import { solveSpring, type SpringToken } from './spring.js';

export type Side = 'top' | 'bottom' | 'left' | 'right';

/** Room for the shadow around a clipped popup. */
const BLEED = 32;

/**
 * Open a container away from its anchor, as Material does on the web and on Android: it expands
 * along one axis and does not scale.
 */
export function unfold(container: HTMLElement, side: Side, radius = 0): MotionHandle {
  const { closed, whole } = clips(container, side, radius);
  const turns = isMoving(container, 'clip-path') && isMoving(container, 'opacity');
  animate(
    container,
    { opacity: [turns ? null : 0, 1] },
    { spring: 'fast-effects', essential: true },
  );
  return animate(
    container,
    { clipPath: [turns ? null : closed, whole] },
    { spring: 'fast-spatial' },
  );
}

/** The way back of `unfold`. */
export function fold(container: HTMLElement, side: Side, radius = 0): MotionHandle {
  const { closed, whole } = clips(container, side, radius);
  const start = isMoving(container, 'clip-path') ? null : whole;
  animate(container, { clipPath: [start, closed] }, { spring: 'fast-spatial' });
  return animate(container, { opacity: [null, 0] }, { spring: 'fast-effects', essential: true });
}

function clips(container: HTMLElement, side: Side, radius: number) {
  const out = `${-BLEED}px`;
  const { offsetWidth, offsetHeight } = container;
  const size = side === 'top' || side === 'bottom' ? offsetHeight : offsetWidth;
  const far = `${Math.round(size * 0.7)}px`;
  const edges = { top: out, right: out, bottom: out, left: out };
  edges[({ top: 'top', bottom: 'bottom', left: 'left', right: 'right' } as const)[side]] = far;
  const inset = (e: typeof edges, r: number) =>
    `inset(${e.top} ${e.right} ${e.bottom} ${e.left} round ${r}px)`;
  return {
    closed: inset(edges, radius),
    whole: inset({ top: out, right: out, bottom: out, left: out }, radius),
  };
}

/**
 * Move one edge of a surface that lies behind its content, and cut the content with it. Unlike with
 * `unfold`, the corners and the shadow stay whole at any size. The numbers say how much is hidden.
 */
export function moveEdge(
  surface: HTMLElement,
  content: HTMLElement,
  edge: Side,
  [from, to]: readonly [number | null, number],
  options?: MotionOptions,
): MotionHandle {
  const radius = getComputedStyle(surface).borderRadius;
  const clip = (hidden: number) => {
    const inset = { top: 0, right: 0, bottom: 0, left: 0, [edge]: hidden };
    return `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px round ${radius})`;
  };
  animate(content, { clipPath: [from === null ? null : clip(from), clip(to)] }, options);
  return animate(surface, { [edge]: [from, to] }, options);
}

/**
 * Ends when a spring reaches its target for the first time. For an exit over the edge of the
 * screen: how it swings there is not worth waiting for.
 */
export function arrival(
  element: Element,
  spring: SpringToken,
  distance: number,
  velocity = 0,
): MotionHandle {
  const at = solveSpring(resolveSpring(element, spring), distance, velocity);
  let t = 0;
  while (t < 1 && at(t)[0] * Math.sign(distance) > 0.5) t += 1 / 240;
  // As an animation, so that it keeps in step with the others when they are slowed down.
  const timer = element.animate([], { duration: t * 1000 });
  return {
    finished: timer.finished.then(
      () => true,
      () => false,
    ),
    cancel: () => timer.cancel(),
  };
}

/** Several motions as one. */
export const together = (...motions: MotionHandle[]): MotionHandle => ({
  finished: Promise.all(motions.map((motion) => motion.finished)).then((all) => all.every(Boolean)),
  cancel: () => motions.forEach((motion) => motion.cancel()),
});
