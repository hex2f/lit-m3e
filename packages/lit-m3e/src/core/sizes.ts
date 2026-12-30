/**
 * A `ResizeObserver` for sizes that depend on each other. If its callback changes one that it
 * observes, for example because a scroll bar takes up room, browsers report the loop as an error of
 * the page. So do that in `change`.
 */
export class SizeObserver {
  readonly #observer: ResizeObserver;
  readonly #elements = new Set<Element>();
  #frame = 0;

  constructor(callback: () => void) {
    this.#observer = new ResizeObserver(callback);
  }

  observe(...elements: Element[]) {
    for (const element of elements) {
      this.#elements.add(element);
      this.#observer.observe(element);
    }
  }

  disconnect() {
    cancelAnimationFrame(this.#frame);
    this.#elements.clear();
    this.#observer.disconnect();
  }

  /** Look away until the next frame. Then the callback runs again, so it has to come to an end. */
  change(update: () => void) {
    this.#observer.disconnect();
    update();
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.observe(...this.#elements));
  }
}
