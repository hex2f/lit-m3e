import type { Solution, Spring } from '../core/spring.js';
import { settleTime, solveSpring } from '../core/spring.js';

/** The clock of all animations on the page, in milliseconds. */
export const now = () => Number(document.timeline.currentTime ?? 0);

/**
 * Run an animation as if it had started at a time of that clock. Setting its `currentTime` instead
 * would lose the time until the next frame, which can be long on a busy page.
 */
export function startAt(animation: Animation, time: number) {
  animation.startTime = time;
  return animation;
}

/**
 * A number that follows its target on a spring. For drawings that are computed from several moving
 * numbers, where no CSS property could be animated instead.
 */
export class Glide {
  value: number;
  velocity = 0;
  target: number;
  #path: Solution | undefined;
  #start = 0;
  #duration = 0;

  constructor(value: number) {
    this.value = this.target = value;
  }

  get moving() {
    return this.#path !== undefined;
  }

  /** Be there at once. */
  set(value: number) {
    this.value = this.target = value;
    this.velocity = 0;
    this.#path = undefined;
  }

  /** Go there from the current value, with the current velocity. */
  to(target: number, spring: Spring, velocity = this.velocity) {
    const there = this.#path !== undefined || this.value === target;
    if (there && target === this.target && velocity === this.velocity) return;
    this.target = target;
    const distance = this.value - target;
    const size = Math.max(Math.abs(distance), Math.abs(velocity) / Math.sqrt(spring.stiffness));
    if (size < 1e-6) return this.set(target);
    this.velocity = velocity;
    this.#path = solveSpring(spring, distance, velocity);
    this.#start = now();
    this.#duration = settleTime(spring, distance, velocity, size * 0.001);
  }

  step(time: number) {
    if (!this.#path) return;
    const seconds = Math.max(0, time - this.#start) / 1000;
    if (seconds >= this.#duration) return this.set(this.target);
    const [distance, velocity] = this.#path(seconds);
    this.value = this.target + distance;
    this.velocity = velocity;
  }
}
