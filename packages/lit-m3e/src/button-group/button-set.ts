import { html, isServer, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { flag, M3eElement } from '../core/element.js';
import { RovingController } from '../core/roving.js';

/** A button in the group. Other elements work too, as far as they have these. */
export type SetItem = HTMLElement & {
  selected?: boolean;
  disabled?: boolean;
  requestUpdate?: () => void;
};

/** Elements that may sit between the buttons without being one of them. */
const NO_ITEM = '[hidden], [data-leaving], m3e-menu, m3e-tooltip, m3e-rich-tooltip, template';

/**
 * What a button group and a segmented button have in common: a row of buttons that is one tab stop,
 * and that takes care of which of them are selected.
 */
export abstract class ButtonSetElement extends M3eElement {
  /** Whether one or any number of the buttons can be selected. */
  abstract selection: 'none' | 'single' | 'multiple';

  /** Keeps the last selected button from being turned off. */
  @property(flag) required = false;

  @query('slot') private readonly slotElement!: HTMLSlotElement;

  /** Finds the tab stop, and moves the focus with the arrow keys. */
  protected readonly roving = new RovingController<SetItem>(this, {
    items: () => this.stops.filter((item) => !item.matches('[disabled], :disabled')),
    orientation: () => (this.selection === 'single' ? 'both' : 'horizontal'),
  });

  /** The buttons, in order. */
  protected items: SetItem[] = [];

  /** What the arrow keys go through. */
  protected get stops(): SetItem[] {
    return this.items;
  }

  #observer: MutationObserver | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', this.#click, true);
    this.addEventListener('input', this.#input, true);
  }

  /** The buttons that are selected. */
  get selectedItems(): HTMLElement[] {
    return this.items.filter((item) => item.selected);
  }

  /** Role of the group if it is not a choice of one. */
  protected abstract get groupRole(): string;

  /** Role of a button in a group with this kind of choice. `null` leaves it alone. */
  protected abstract get itemRole(): string | null;

  /** Tell a button what the group decides. Attributes also work before it is defined. */
  protected abstract adopt(item: SetItem): void;

  /** The buttons are others, or in another order. */
  protected itemsChanged() {}

  override connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    this.#observer = new MutationObserver(this.#mutated);
    this.#observer.observe(this, {
      subtree: true,
      attributeFilter: ['selected', 'disabled', 'hidden', 'size'],
    });
    if (this.hasUpdated) this.#collect();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  /** The slot for the buttons. */
  protected renderSlot(name = '') {
    return html`<slot class=${name} @slotchange=${this.#collect}></slot>`;
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const single = this.selection === 'single';
    this.setAria({
      role: single ? 'radiogroup' : this.groupRole,
      ariaRequired: single && this.required ? true : null,
    });
  }

  readonly #collect = () => {
    this.items = (this.slotElement.assignedElements({ flatten: true }) as SetItem[]).filter(
      (element) => !element.matches(NO_ITEM),
    );
    this.adoptAll();
    this.itemsChanged();
    this.requestUpdate();
  };

  readonly #mutated = (records: MutationRecord[]) => {
    const own = records.filter(({ target }) => target.parentNode === this);
    if (!own.length) return;
    if (own.some(({ attributeName }) => attributeName === 'hidden')) this.#collect();
    for (const { target, attributeName } of own) {
      const item = target as SetItem;
      if (attributeName === 'selected' && item.hasAttribute('selected')) this.#only(item);
    }
    this.requestUpdate();
  };

  /** Call it when something changes that the group decides for its buttons. */
  protected adoptAll() {
    const { itemRole } = this;
    for (const item of this.items) {
      this.adopt(item);
      if (itemRole && item.getAttribute('role') !== itemRole) {
        item.setAttribute('role', itemRole);
        item.requestUpdate?.(); // The role decides about the name of the state.
      }
    }
    // As with native radio buttons, the last one wins.
    const last = this.items.findLast((item) => item.selected ?? item.hasAttribute('selected'));
    if (last) this.#only(last);
  }

  /** With a single choice, turn off all others. Returns them. */
  #only(item: SetItem): SetItem[] {
    if (this.selection !== 'single') return [];
    const others = this.items.filter((other) => other !== item && other.selected);
    for (const other of others) other.selected = false;
    return others;
  }

  readonly #itemOf = (event: Event) => {
    const path = event.composedPath();
    return this.items.find((item) => path.includes(item));
  };

  readonly #click = (event: Event) => {
    if (!this.required || this.selection === 'none') return;
    const item = this.#itemOf(event);
    // The button does nothing on a cancelled click.
    if (item?.selected && this.selectedItems.length === 1) event.preventDefault();
  };

  readonly #input = (event: Event) => {
    const item = this.#itemOf(event);
    if (!item || event.target !== item || !item.selected) return;
    const others = this.#only(item);
    if (!others.length) return;
    // `change` follows at once. When a listener has cancelled it, the button is off again.
    queueMicrotask(() => {
      if (item.selected || this.selectedItems.length) return;
      for (const other of others) other.selected = true;
    });
  };
}
