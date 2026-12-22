import type { ReactiveControllerHost } from 'lit';
import { transition } from './motion.js';
import { PressController } from './press.js';

export interface PartsOptions {
  isDisabled?: () => boolean;
  /** The corners of the parts have another shape while `[data-pressed]` is set. */
  morph?: boolean;
}

/**
 * Press state and ripple for the controls inside of a bigger element, such as the dates of a
 * calendar. One controller serves all of them, so that they can be plain elements.
 *
 * `part.css` styles them: `.part` is the visible surface. If the target is larger, the element
 * around it has the class `target`.
 */
export class PartsController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  readonly #options: PartsOptions;
  #part: HTMLElement | null = null;

  constructor(host: ReactiveControllerHost & HTMLElement, options: PartsOptions = {}) {
    this.#host = host;
    this.#options = options;
    if (typeof host.addEventListener !== 'function') return; // On a server.
    new PressController(host, {
      surface: () => this.#part,
      isDisabled: () => false,
      ignore: (event) => !this.#find(event),
      onChange: (pressed) => this.#mark(this.#part, pressed),
    });
  }

  /** Find out which part was hit. */
  #find(event: Event): boolean {
    if (this.#options.isDisabled?.()) return false;
    for (const node of event.composedPath()) {
      if (node === this.#host.shadowRoot) break;
      if (!(node instanceof HTMLElement)) continue;
      const part = node.matches('.part')
        ? node
        : node.matches('.target')
          ? node.querySelector<HTMLElement>('.part')
          : null;
      if (!part) continue;
      if (part.closest('[aria-disabled="true"], :disabled')) return false;
      const before = this.#part;
      this.#part = part;
      // The last press may still be on show. It moves on to this part.
      if (before && before !== part && before.hasAttribute('data-pressed')) {
        this.#mark(before, false);
        this.#mark(part, true);
      }
      return true;
    }
    return false;
  }

  #mark(part: HTMLElement | null, pressed: boolean) {
    if (!part) return;
    const change = () => part.toggleAttribute('data-pressed', pressed);
    if (this.#options.morph && part.isConnected) {
      transition(part, ['border-radius'], change, { spring: 'fast-spatial' });
    } else change();
  }
}
