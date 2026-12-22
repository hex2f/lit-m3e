import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { beginTransition, transition, type MotionHandle, type MotionOptions } from './motion.js';

/**
 * Gives a rendered element spring motion whenever its CSS end state changes with an update.
 *
 * ```ts
 * // Any property change that leads to another corner radius now morphs.
 * readonly shape = new StyleMotion(this, () => this.surface, ['border-radius'], {
 *   spring: 'fast-spatial',
 * });
 * ```
 */
export class StyleMotion implements ReactiveController {
  readonly #host: ReactiveControllerHost & { hasUpdated: boolean };
  readonly #target: () => Element | null | undefined;
  readonly #properties: readonly string[];
  readonly #options: MotionOptions;
  #change: ((options?: MotionOptions) => MotionHandle) | null = null;

  constructor(
    host: ReactiveControllerHost & { hasUpdated: boolean },
    target: () => Element | null | undefined,
    properties: readonly string[],
    options: MotionOptions = {},
  ) {
    this.#host = host;
    this.#target = target;
    this.#properties = properties;
    this.#options = options;
    host.addController(this);
  }

  hostUpdate() {
    const target = this.#host.hasUpdated ? this.#target() : null;
    this.#change = target?.isConnected ? beginTransition(target, this.#properties) : null;
  }

  hostUpdated() {
    this.#change?.(this.#options);
    this.#change = null;
  }

  /** For a change outside of an update, such as a custom state. */
  run(mutate: () => void): MotionHandle | undefined {
    const target = this.#host.hasUpdated ? this.#target() : null;
    if (target?.isConnected) return transition(target, this.#properties, mutate, this.#options);
    mutate();
    return undefined;
  }
}
