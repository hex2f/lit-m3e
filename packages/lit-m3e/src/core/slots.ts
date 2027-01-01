import { isServer, type ReactiveController, type ReactiveControllerHost } from 'lit';

/** Elements that have not taken over the markup of a server yet. */
const served = new WeakSet<Element>();

/**
 * Call it for an element whose shadow root comes from a server. The slots there have reported their
 * content before anyone could listen, so they do it again after the first update.
 */
export const takeOver = (host: ReactiveControllerHost & HTMLElement) => {
  served.add(host);
  // An empty text leaves no node behind. Lit would write the next text into the comment there.
  const comments = document.createTreeWalker(host.shadowRoot!, NodeFilter.SHOW_COMMENT);
  while (comments.nextNode()) {
    const { data, nextSibling } = comments.currentNode as Comment;
    if (data === 'lit-part' && (nextSibling as Comment | null)?.data === '/lit-part')
      nextSibling!.before('');
  }
  void host.updateComplete.then(() => {
    served.delete(host);
    host.requestUpdate();
    for (const slot of host.shadowRoot!.querySelectorAll('slot'))
      slot.dispatchEvent(new Event('slotchange', { bubbles: true }));
  });
};

/**
 * Whether the next update has to give what a server renders, which knows neither the content nor
 * the language of the page. Another update follows, with all that the browser knows.
 */
export const isServed = (host: Element) => isServer || served.has(host);

/** Knows which slots of an element have content, and updates it when that changes. */
export class SlotController implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  #listening = false;
  /** What there was at the last update. */
  #content: unknown[] = [];

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.#host = host;
    host.addController(this);
  }

  hostUpdated() {
    this.#content = this.#look();
    if (this.#listening || !this.#host.shadowRoot) return;
    this.#listening = true;
    this.#host.shadowRoot.addEventListener('slotchange', (event) => {
      // Slots also report what was there when they were rendered, which would be a second update for
      // every element. In a slot in a slot, it is the content of another element.
      const now = this.#look();
      const isOwn = (event.target as Node).getRootNode() === this.#host.shadowRoot;
      const isSame = now.length === this.#content.length;
      if (isOwn && isSame && now.every((part, i) => part === this.#content[i])) return;
      this.#host.requestUpdate();
    });
  }

  /** All that the answers below depend on. */
  #look() {
    return [...this.#host.childNodes].flatMap<unknown>((node) =>
      node instanceof Element
        ? [node, node.slot, ghostly(node)]
        : [node, Boolean(node.textContent!.trim())],
    );
  }

  /**
   * A server cannot look into the slots. The first update in the browser has to give the same
   * result, because Lit does not correct attributes while it takes over the markup.
   */
  get known(): boolean {
    return !isServed(this.#host);
  }

  /** Whether a named slot has an element, or the default slot has an element or text. */
  has(name = ''): boolean {
    if (!this.known) return false;
    const { childNodes } = this.#host;
    for (const node of childNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if ((node as Element).slot === name && !ghostly(node as Element)) return true;
      } else if (!name && node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) return true;
    }
    return false;
  }

  /** The elements in a slot, without ones that are only fading out. */
  elements<T extends HTMLElement = HTMLElement>(name = ''): T[] {
    if (!this.known) return [];
    const children = [...this.#host.children] as T[];
    return children.filter((child) => child.slot === name && !ghostly(child));
  }
}

/** Elements that `autoLayout` keeps on screen until they have faded. */
const ghostly = (element: Element) => element.hasAttribute('data-leaving');
