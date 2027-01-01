import type { ReactiveController } from 'lit';

const callbacks = new WeakMap<Element, (visible: boolean, width: number) => void>();
let observer: IntersectionObserver | undefined;

/**
 * Knows whether an element is on screen, so that endless motion only runs while someone can see
 * it. Hidden elements and ones that are scrolled away are not. Browsers stop hidden tabs alone.
 * Hand it to `addController()`.
 */
export class VisibleController implements ReactiveController {
  readonly #host: HTMLElement;
  readonly #onChange: (visible: boolean) => void;
  #visible = false;
  #width = 0;

  constructor(host: HTMLElement, onChange: (visible: boolean) => void) {
    this.#host = host;
    this.#onChange = onChange;
  }

  get visible() {
    return this.#visible;
  }

  /** How wide it was on screen when it came into view. To know it takes no layout. */
  get width() {
    return this.#width;
  }

  hostConnected() {
    if (typeof IntersectionObserver !== 'function') return;
    observer ??= new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries)
        callbacks.get(target)?.(isIntersecting, boundingClientRect.width);
    });
    callbacks.set(this.#host, (visible, width) => {
      this.#width = width;
      this.#set(visible);
    });
    observer.observe(this.#host);
  }

  hostDisconnected() {
    observer?.unobserve(this.#host);
    this.#set(false);
  }

  #set(visible: boolean) {
    if (visible === this.#visible) return;
    this.#visible = visible;
    this.#onChange(visible);
  }
}
