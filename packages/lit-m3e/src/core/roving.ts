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
  /** Leave a key alone, for example because it moves the cursor in a text field. */
  ignore?: (event: KeyboardEvent) => boolean;
}

/** Typing finds the next item that starts with the letters typed in quick succession. */
export class TypeAhead {
  #typed = '';
  #timer = 0;

  /** Whether a space belongs to what is being typed. */
  get running() {
    return this.#typed !== '';
  }

  find<T>(key: string, items: readonly T[], index: number, text: (item: T) => string) {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => (this.#typed = ''), 700);
    this.#typed += key.toLocaleLowerCase();
    // The same letter again and again goes through all items that start with it.
    const same = [...this.#typed].every((letter) => letter === this.#typed[0]);
    const query = same ? this.#typed[0]! : this.#typed;
    const from = same ? index + 1 : Math.max(0, index);
    const order = [...items.slice(from), ...items.slice(0, from)];
    return order.find((item) => text(item).trim().toLocaleLowerCase().startsWith(query));
  }
}

/**
 * One tab stop for a group of items, with arrow keys, Home, End and typing to move inside.
 * Left and right follow the reading direction.
 */
export class RovingController<T extends HTMLElement> implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  readonly #options: RovingOptions<T>;
  #last: T | undefined;
  readonly #typeAhead = new TypeAhead();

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
      const value = item === stop ? 0 : -1;
      // Elements that let a control inside take the focus have no attribute.
      if (item.tabIndex !== value || !item.hasAttribute('tabindex')) item.tabIndex = value;
    }
  }

  /** Move the focus to an item. */
  focus(item: T | undefined, options?: FocusOptions) {
    if (!item) return;
    this.#last = item;
    item.focus(options);
    this.sync();
  }

  focusFirst() {
    this.focus(this.#options.items()[0]);
  }

  focusLast() {
    this.focus(this.#options.items().at(-1));
  }

  /** Index of the item that an event comes from. Items can be inside of each other. */
  #hit(items: T[], event: Event) {
    for (const node of event.composedPath()) {
      const index = items.indexOf(node as T);
      if (index >= 0) return index;
      if (node === this.#host) break;
    }
    return -1;
  }

  readonly #focusin = (event: FocusEvent) => {
    const items = this.#options.items();
    const item = items[this.#hit(items, event)];
    if (!item || item === this.#last) return;
    this.#last = item;
    this.sync();
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.#options.ignore?.(event)) return;
    const items = this.#options.items();
    const index = this.#hit(items, event);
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
    if (text && key.length === 1 && (key !== ' ' || this.#typeAhead.running)) {
      return this.#typeAhead.find(key, items, index, text) ?? items[index];
    }
    return undefined;
  }
}
