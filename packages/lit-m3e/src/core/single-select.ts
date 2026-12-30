import type { ReactiveController, ReactiveControllerHost } from 'lit';

/** One of several items of which one is selected: a destination, a tab. */
export interface SelectItem extends HTMLElement {
  value: string;
  selected: boolean;
  disabled: boolean;
  href?: string;
}

/** The element around the items. Its `value` says which one is selected. */
export type SelectHost = ReactiveControllerHost &
  HTMLElement & { value: string; hasUpdated: boolean };

/**
 * What an item tells the group around it. It bubbles, so that the item can be inside of other
 * elements, such as a list item.
 */
export class SelectItemEvent extends Event {
  static readonly type = 'm3e-select-item';

  constructor(
    readonly cause:
      | 'chosen' // By the user. Cancelled if a listener of the group refused.
      | 'selected' // `selected` was set by the page.
      | 'deselected'
      | 'changed', // The item is new, or its value is another.
  ) {
    super(SelectItemEvent.type, { bubbles: true, cancelable: true });
  }
}

/** What has changed in an item, as an event for the group. Call it in `updated`. */
export function announce(item: SelectItem, changed: Map<PropertyKey, unknown>) {
  const selected = changed.has('selected')
    ? item.selected
      ? 'selected'
      : changed.get('selected')
        ? 'deselected'
        : null
    : null;
  if (selected) item.dispatchEvent(new SelectItemEvent(selected));
  else if (changed.has('value') || changed.has('href')) {
    item.dispatchEvent(new SelectItemEvent('changed'));
  }
}

export interface SelectOptions<T extends SelectItem> {
  items: () => T[];
  /**
   * One item is always selected: the first, as long as nobody says something else, and the next one
   * if the selected one goes away.
   */
  required?: boolean;
  /** The user has chosen an item, also if it was selected already. Not called if cancelled. */
  onChoose?: (item: T) => void;
}

/**
 * Keeps `selected` of the items and `value` of the group in line, whichever of the two the page
 * sets. The value stands for the `value` of an item, else its `href`, else its position.
 */
export class SingleSelect<T extends SelectItem> implements ReactiveController {
  readonly #host: SelectHost;
  readonly #options: SelectOptions<T>;
  #observer: MutationObserver | null = null;
  /** The item that was selected at last, where it was, and the value that it stood for. */
  #last: { item: T; index: number; value: string } | null = null;

  constructor(host: SelectHost, options: SelectOptions<T>) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
    if (typeof host.addEventListener !== 'function') return; // On a server.
    host.addEventListener(SelectItemEvent.type, this.#hear as EventListener);
  }

  /** What the group has as its `value` while this item is selected. */
  valueOf(item: T): string {
    return item.value || item.href || String(this.#options.items().indexOf(item));
  }

  get selected(): T | undefined {
    return this.#find(this.#options.items());
  }

  /** Only the first one, if several have the same value. */
  #find(items: T[]): T | undefined {
    const { value } = this.#host;
    if (!value) return undefined;
    return items.find((item, i) => (item.value || item.href || String(i)) === value);
  }

  hostConnected() {
    if (typeof MutationObserver === 'undefined') return;
    this.#observer = new MutationObserver(() => this.#host.requestUpdate());
    this.#observer.observe(this.#host, { childList: true, subtree: true });
  }

  hostDisconnected() {
    this.#observer?.disconnect();
  }

  hostUpdate() {
    const host = this.#host;
    if (typeof host.querySelectorAll !== 'function') return; // On a server.
    const { required } = this.#options;
    const items = this.#options.items();
    this.#keep(items);
    if (!host.value && (required || !host.hasUpdated)) {
      const first =
        items.find((item) => item.selected) ??
        (required ? items.find((item) => !item.disabled) : undefined);
      if (first) host.value = this.valueOf(first);
    }
    this.#sync();
  }

  /** The items have changed, but the page has not said that another one is selected. */
  #keep(items: T[]) {
    const host = this.#host;
    const last = this.#last;
    if (!last || host.value !== last.value) return;
    const { item, index } = last;
    if (items.includes(item)) {
      // It stands for its position, and others have come or gone in front of it.
      if (!item.value && !item.href) host.value = this.valueOf(item);
    } else if (this.#options.required && !this.#find(items)) {
      const isFree = (each: T) => !each.disabled;
      const next = items.slice(index).find(isFree) ?? items.slice(0, index).findLast(isFree);
      if (next) host.value = this.valueOf(next);
    }
  }

  #sync() {
    const items = this.#options.items();
    const item = this.#find(items);
    this.#last = item ? { item, index: items.indexOf(item), value: this.#host.value } : null;
    for (const each of items) each.selected = each === item;
  }

  /** The user wants this item. Returns `false` if a listener refused. */
  choose(item: T): boolean {
    const host = this.#host;
    const before = host.value;
    const value = this.valueOf(item);
    if (value !== before) {
      host.value = value;
      this.#sync();
      host.dispatchEvent(new Event('input', { bubbles: true }));
      if (!host.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }))) {
        host.value = before;
        this.#sync();
        return false;
      }
    }
    this.#options.onChoose?.(item);
    return true;
  }

  readonly #hear = (event: SelectItemEvent) => {
    const host = this.#host;
    const item = event.target as T;
    if (!this.#options.items().includes(item)) return;
    event.stopPropagation();
    const current = this.selected;
    switch (event.cause) {
      case 'chosen':
        if (!this.choose(item)) event.preventDefault();
        break;
      case 'selected':
        if (item === current) return;
        host.value = this.valueOf(item);
        host.requestUpdate(); // Another one can have the same value.
        break;
      case 'deselected':
        if (item === current) host.value = '';
        break;
      case 'changed':
        if (item.selected !== (item === current) || (this.#options.required && !current)) {
          host.requestUpdate();
        }
    }
  };
}
