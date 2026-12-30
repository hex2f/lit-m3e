import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { RovingController } from '../core/roving.js';
import { M3eListItem, type ListContext } from './list-item.js';
import styles from './list.css';
import { ReorderController } from './reorder.js';

export { M3eListItem, type ListItemMedia } from './list-item.js';
export { M3eListItemAction } from './list-item-action.js';
export { ReorderEvent } from './reorder.js';

export type ListVariant = 'standard' | 'segmented';
/** How many items of a list can be selected. */
export type ListSelection = 'none' | 'single' | 'multiple';
export type ListHandle = 'start' | 'end';

/** Visible items that belong together: they have the same parent. */
const siblingsIn = (parent: Element) =>
  [...parent.children].filter(
    (child): child is M3eListItem =>
      child instanceof M3eListItem && !child.hidden && !child.hasAttribute('data-leaving'),
  );

/**
 * A vertical group of `m3e-list-item` elements, for finding one item and acting on it.
 *
 * ```html
 * <m3e-list variant="segmented" selection="single" aria-label="Bread">
 *   <m3e-list-item selected>Pita</m3e-list-item>
 *   <m3e-list-item>Rye</m3e-list-item>
 * </m3e-list>
 * ```
 *
 * The list is one tab stop. The arrow keys move through its items and their actions, Home and End
 * to the first and the last one, and typing finds an item by its label.
 *
 * To let items glide when they are added, removed or sorted, call `autoLayout(list)`.
 *
 * @slot - `m3e-list-item` elements, and `m3e-divider` between them where needed.
 *
 * @fires input - The user has changed the selection. Comes from the item. Cannot be cancelled.
 * @fires change - The user has changed the selection. Comes from the item. Cancel it to keep the
 * previous state.
 * @fires toggle - The user has opened or closed the items inside of an item. Comes from that item.
 * @fires {ReorderEvent} reorder - The user has moved an item to another place. The list then moves
 * the element. Cancel the event to do that in your own code, such as by a change of the data that
 * the list is rendered from.
 *
 * @csspart drop-zone - Shows where a lifted item will land.
 *
 * @see https://m3.material.io/components/lists/overview
 */
@define('m3e-list')
export class M3eList extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * `standard` has items without a visible container. In a `segmented` list every item is a filled
   * shape, with small gaps. Put that one on a background with another colour than `surface`.
   */
  @property(option) variant: ListVariant = 'standard';

  /**
   * Lets people select one or several items. The list is then a listbox: give it an `aria-label`
   * that says what to choose. Items with items inside cannot be selected, they only open.
   */
  @property(option) selection: ListSelection = 'none';

  /**
   * Lets people move items, with a handle in each item or with Alt and an arrow key. See the
   * `reorder` event.
   */
  @property(flag) reorderable = false;

  /** Side of the drag handles in a `reorderable` list. */
  @property(option) handle: ListHandle = 'end';

  readonly #roving = new RovingController<HTMLElement>(this, {
    items: () => this.items.flatMap((item) => (this.#shows(item) ? item.focusTargets : [])),
    orientation: () => (this.#context?.tree ? 'vertical' : 'both'),
    current: () => {
      const items = this.items.filter((item) => this.#shows(item));
      const wanted = items.find((item) => item.selected && item.primary);
      return (wanted ?? items.find((item) => item.primary))?.primary ?? undefined;
    },
    text: (target) => this.items.find((item) => item.primary === target)?.label ?? '',
  });

  #context: ListContext | undefined;
  #reorder?: ReorderController;
  #content?: MutationObserver;

  /** All items, with the ones inside of other items, in order. */
  get items(): M3eListItem[] {
    return [...this.querySelectorAll('m3e-list-item')].filter(
      (item) => item.closest('m3e-list') === this,
    );
  }

  /** The items that are selected. */
  get selectedItems(): M3eListItem[] {
    return this.items.filter((item) => item.selected);
  }

  /** Whether nothing around an item in the list hides it. */
  #shows(item: M3eListItem) {
    for (let node: Element | null = item; node && node !== this; node = node.parentElement) {
      if ((node as HTMLElement).hidden || node.hasAttribute('data-leaving')) return false;
      if (node !== item && node instanceof M3eListItem && !node.open) return false;
    }
    return true;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#content ??= new MutationObserver(this.#changed);
    this.#content.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ['hidden'],
    });
    this.addEventListener('focusout', this.#leave);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#content?.disconnect();
    this.#reorder?.cancel();
    this.removeEventListener('focusout', this.#leave);
  }

  readonly #changed = (records: MutationRecord[]) => {
    if (records.some(({ type }) => type === 'attributes')) this.arrange();
    // Buttons in an item say its label, so they have to know a new one.
    for (const { type, target } of records) {
      if (type === 'attributes') continue;
      const element = target instanceof Element ? target : target.parentElement;
      element?.closest('m3e-list-item')?.requestUpdate();
    }
  };

  /** Once the focus is elsewhere, Tab comes back to the selected item. */
  readonly #leave = ({ relatedTarget }: FocusEvent) => {
    if (!(relatedTarget instanceof Node) || !this.contains(relatedTarget)) {
      queueMicrotask(() => this.#roving.sync());
    }
  };

  /** Items were added, removed, shown, hidden or moved. @internal */
  arrange() {
    if (!this.hasUpdated) return;
    const { items } = this;
    const { selection } = this;
    const tree = selection !== 'none' && items.some((item) => item.items.length > 0);
    const handle = this.reorderable ? this.handle : null;
    const before = this.#context;
    if (
      !before ||
      before.selection !== selection ||
      before.tree !== tree ||
      before.handle !== handle
    ) {
      this.#context = { list: this, selection, tree, handle };
      this.setAria({
        role: tree ? 'tree' : selection === 'none' ? 'list' : 'listbox',
        ariaMultiSelectable: selection === 'multiple' ? 'true' : null,
      });
    }
    for (const item of items) item.context = this.#context;
    this.place();
    this.#reorder?.refresh();
    // The items have their focusable parts after their own update.
    queueMicrotask(() => this.#roving.sync());
  }

  /** Give the outer corners to the first and the last item of every group. @internal */
  place(order: (siblings: M3eListItem[]) => M3eListItem[] = (siblings) => siblings) {
    for (const parent of new Set(this.items.map((item) => item.parentElement!))) {
      const siblings = order(siblingsIn(parent));
      const inside = parent instanceof M3eListItem;
      siblings.forEach((item, i) => {
        const open = item.open && item.items.length > 0;
        // An open item and the ones inside are a group with outer corners of its own.
        item.place(open || (i === 0 && !inside), !open && i === siblings.length - 1);
      });
    }
  }

  /** Hide the swipe actions of all items but one. @internal */
  closeSwiped(except: M3eListItem) {
    for (const item of this.items) if (item !== except) item.setRevealed(false);
  }

  /** The items that can swap places with this one, and itself. @internal */
  siblingsOf(item: M3eListItem): M3eListItem[] {
    return item.parentElement ? siblingsIn(item.parentElement) : [];
  }

  /**
   * Select an item as a click does. Returns a function that takes it back, or `null` if there was
   * nothing to change.
   * @internal
   */
  choose(item: M3eListItem): (() => void) | null {
    if (this.selection === 'multiple') {
      item.selected = !item.selected;
      return () => (item.selected = !item.selected);
    }
    if (item.selected) return null;
    const before = this.selectedItems;
    for (const other of before) other.selected = false;
    item.selected = true;
    return () => {
      item.selected = false;
      for (const other of before) other.selected = true;
    };
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (!this.hasUpdated) {
      this.setAria({ role: this.selection === 'none' ? 'list' : 'listbox' });
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('reorderable')) {
      if (this.reorderable) this.#reorder ??= new ReorderController(this);
      this.#reorder?.enable(this.reorderable);
    }
    // `hasUpdated` turns true only after the first call.
    const names = ['variant', 'selection', 'reorderable', 'handle'] as const;
    if (names.some((name) => changed.has(name))) {
      void this.updateComplete.then(() => this.arrange());
    }
  }

  protected override render() {
    return html`${
        this.reorderable ? html`<div class="drop-zone" part="drop-zone"></div>` : nothing
      }<slot @slotchange=${this.#slotChange}></slot>`;
  }

  readonly #slotChange = () => this.arrange();
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-list': M3eList;
  }
  interface HTMLElementEventMap {
    reorder: import('./reorder.js').ReorderEvent;
  }
}
