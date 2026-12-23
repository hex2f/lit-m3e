import {
  prefersReducedMotion,
  resolveSpring,
  type Spring,
  type SpringToken,
} from '../core/motion.js';
import { solveSpring, type Solution } from '../core/spring.js';

/**
 * One number that moves with a spring. For values that no CSS property holds, such as a scroll
 * position. A new target continues with the current speed.
 */
export class SpringValue {
  readonly #element: Element;
  readonly #changed: (value: number, moving: boolean) => void;
  /** Distance and speed at which it counts as arrived. */
  readonly #precision: number;
  #value: number;
  #target: number;
  #at: Solution | null = null;
  #start = 0;
  #frame = 0;

  constructor(
    element: Element,
    value: number,
    precision: number,
    changed: (value: number, moving: boolean) => void,
  ) {
    this.#element = element;
    this.#value = this.#target = value;
    this.#precision = precision;
    this.#changed = changed;
  }

  get value() {
    return this.#value;
  }

  get target() {
    return this.#target;
  }

  get moving() {
    return this.#frame !== 0;
  }

  get #speed() {
    return this.#at ? this.#at((performance.now() - this.#start) / 1000)[1] : 0;
  }

  /** Move there. Starts on the next frame, also if it is there already. */
  to(
    target: number,
    spring: SpringToken | Spring,
    { from = this.#value, velocity = this.#speed }: { from?: number; velocity?: number } = {},
  ) {
    this.#value = from;
    this.#target = target;
    if (prefersReducedMotion()) {
      this.set(target);
      return;
    }
    this.#at = solveSpring(resolveSpring(this.#element, spring), this.#value - target, velocity);
    this.#start = performance.now();
    this.#frame ||= requestAnimationFrame(this.#step);
  }

  /** Be there at once. */
  set(value: number) {
    this.stop();
    this.#value = this.#target = value;
    this.#changed(value, false);
  }

  /** Stay where it is. */
  stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#at = null;
  }

  readonly #step = (now: number) => {
    // The time of the frame, which is even. The first one may have begun before the start.
    const [distance, speed] = this.#at!(Math.max(0, now - this.#start) / 1000);
    if (Math.abs(distance) < this.#precision && Math.abs(speed) < this.#precision * 20) {
      this.set(this.#target);
      return;
    }
    this.#value = this.#target + distance;
    this.#frame = requestAnimationFrame(this.#step);
    this.#changed(this.#value, true);
  };
}
