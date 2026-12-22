import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface RovingOptions<T extends HTMLElement> {
  /** The items in order. Ones that cannot be focused are left out. */
  items: () => T[];
  /** Arrow keys that move the focus. Default: `both`. */
  orientation?: () => 'horizontal' | 'vertical' | 'both';
  /** Go from the last item to the first. Default: `true`. */
  wrap?: boolean;
  /** Item that Tab enters, if no item has been focused yet. Default: the first. */
  current?: () => T | undefined;
  /** The focus moves to an item by key. For groups where it also selects. */
  onMove?: (item: T, event: KeyboardEvent) => void;
  /** Text for finding an item by typing. Without it typing does nothing. */
  text?: (item: T) => string;
}

/**
 * One tab stop for a group of items, with arrow keys, Home, End and typing to move inside.
 * Left and right follow the reading direction.
 */
export class RovingController<T extends HTMLElement> implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  readonly #options: RovingOptions<T>;
  #last: T | undefined;
  #typed = '';
  #typing = 0;

  constructor(host: ReactiveControllerHost & HTMLElement, options: RovingOptions<T>) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
    if (typeof host.addEventListener !== 'function') return; // On a server.
    host.addEventListener('keydown', this.#keydown);
    host.addEventListener('focusin', this.#focusin);
  }

  hostUpdated() {
    this.sync();
  }

  /** Call it when the items or the current one have changed. */
  sync() {
    const items = this.#options.items();
    const stop =
      this.#last && items.includes(this.#last) && this.#last.matches(':focus-within, :focus')
        ? this.#last
        : (this.#options.current?.() ?? (items.includes(this.#last!) ? this.#last : items[0]));
    for (const item of items) {
      const value = item === stop ? '0' : '-1';
      if (item.getAttribute('tabindex') !== value) item.setAttribute('tabindex', value);
    }
  }

  /** Move the focus to an item. */
  focus(item: T | undefined, options?: FocusOptions) {
    if (!item) return;
    this.#last = item;
    this.sync();
    item.focus(options);
  }

  focusFirst() {
    this.focus(this.#options.items()[0]);
  }

  focusLast() {
    this.focus(this.#options.items().at(-1));
  }

  readonly #focusin = (event: FocusEvent) => {
    const path = event.composedPath();
    const item = this.#options.items().find((candidate) => path.includes(candidate));
    if (!item || item === this.#last) return;
    this.#last = item;
    this.sync();
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const items = this.#options.items();
    const path = event.composedPath();
    const index = items.findIndex((item) => path.includes(item));
    if (index < 0) return;
    const next = this.#target(event, items, index);
    if (!next) return;
    event.preventDefault();
    if (next === items[index]) return;
    this.focus(next);
    this.#options.onMove?.(next, event);
  };

  #target({ key }: KeyboardEvent, items: T[], index: number): T | undefined {
    const { orientation, wrap = true, text } = this.#options;
    const axis = orientation?.() ?? 'both';
    const rtl = getComputedStyle(this.#host).direction === 'rtl';
    const steps: Record<string, number> = {
      ...(axis !== 'horizontal' && { ArrowDown: 1, ArrowUp: -1 }),
      ...(axis !== 'vertical' && { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }),
    };
    const step = steps[key];
    if (step) {
      const to = index + step;
      return wrap ? items.at(to % items.length) : (items[to] ?? items[index]);
    }
    if (key === 'Home') return items[0];
    if (key === 'End') return items.at(-1);
    if (text && key.length === 1 && (key !== ' ' || this.#typed)) {
      return this.#find(key, items, index, text) ?? items[index];
    }
    return undefined;
  }

  /** Typing finds the next item that starts with the letters typed in quick succession. */
  #find(key: string, items: T[], index: number, text: (item: T) => string) {
    clearTimeout(this.#typing);
    this.#typing = window.setTimeout(() => (this.#typed = ''), 700);
    this.#typed += key.toLocaleLowerCase();
    // The same letter again and again goes through all items that start with it.
    const same = [...this.#typed].every((letter) => letter === this.#typed[0]);
    const query = same ? this.#typed[0]! : this.#typed;
    const from = same ? index + 1 : index;
    const order = [...items.slice(from), ...items.slice(0, from)];
    return order.find((item) => text(item).trim().toLocaleLowerCase().startsWith(query));
  }
}
