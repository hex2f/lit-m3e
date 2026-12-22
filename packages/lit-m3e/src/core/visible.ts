import type { ReactiveController } from 'lit';

const callbacks = new WeakMap<Element, (visible: boolean) => void>();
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

  constructor(host: HTMLElement, onChange: (visible: boolean) => void) {
    this.#host = host;
    this.#onChange = onChange;
  }

  get visible() {
    return this.#visible;
  }

  hostConnected() {
    if (typeof IntersectionObserver !== 'function') return;
    observer ??= new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) callbacks.get(target)?.(isIntersecting);
    });
    callbacks.set(this.#host, (visible) => this.#set(visible));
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
