import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** Knows which slots of an element have content, and updates it when that changes. */
export class SlotController implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  #listening = false;

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.#host = host;
    host.addController(this);
  }

  hostUpdated() {
    if (this.#listening || !this.#host.shadowRoot) return;
    this.#listening = true;
    this.#host.shadowRoot.addEventListener('slotchange', () => this.#host.requestUpdate());
  }

  /** Whether a named slot has an element, or the default slot has an element or text. */
  has(name = ''): boolean {
    const { childNodes } = this.#host;
    if (!childNodes) return false; // On a server.
    for (const node of childNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if ((node as Element).slot === name && !ghostly(node as Element)) return true;
      } else if (!name && node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) return true;
    }
    return false;
  }

  /** The elements in a slot, without ones that are only fading out. */
  elements<T extends HTMLElement = HTMLElement>(name = ''): T[] {
    const { children } = this.#host;
    return children
      ? ([...children].filter((child) => child.slot === name && !ghostly(child)) as T[])
      : [];
  }
}

/** Elements that `autoLayout` keeps on screen until they have faded. */
const ghostly = (element: Element) => element.hasAttribute('data-leaving');
