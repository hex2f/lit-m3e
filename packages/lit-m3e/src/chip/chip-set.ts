import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { animateLayout, autoLayout } from '../core/layout.js';
import { startMotion, takeMotion } from '../core/motion.js';
import { RovingController } from '../core/roving.js';
import styles from './chip-set.css';
import type { M3eChip } from './chip.js';

export type ChipSelection = 'none' | 'single' | 'multiple';
export type ChipLayout = 'wrap' | 'scroll';

const spring = 'default-spatial';

const isEnabled = (chip: Element) => !chip.matches(':disabled');

const isField = (target: unknown): target is HTMLInputElement =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

/**
 * Holds chips. It is one stop for Tab, the arrow keys move between the chips. Chips that change
 * their width, come or go push the others to their new places.
 *
 * Give it an `aria-label`, or `aria-labelledby` with the heading above.
 *
 * An `<input>` between the chips makes it a field for input chips: Backspace at the start of the
 * text goes to the chip before it, and a second one removes that chip.
 *
 * @slot - `m3e-chip` elements, and optionally an `<input>` after them.
 *
 * @fires input - A chip was selected or unselected. Comes from the chip.
 * @fires change - A chip was selected or unselected. Comes from the chip. Cancel it to keep the
 * previous state.
 * @fires remove - A chip should be removed. Comes from the chip.
 *
 * @see https://m3.material.io/components/chips/overview
 */
@define('m3e-chip-set')
export class M3eChipSet extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * How many chips can be selected. Filter chips can always be selected, `none` leaves them
   * independent of each other. Input chips can only be selected with `single` or `multiple`.
   */
  @property(option) selection: ChipSelection = 'none';

  /** With `selection="single"`: the selected chip cannot be unselected, only replaced. */
  @property(flag) required = false;

  /** What happens to chips that do not fit in the line. */
  @property(option) layout: ChipLayout = 'wrap';

  readonly #roving = new RovingController<M3eChip>(this, {
    items: () => this.chips.filter(isEnabled),
    orientation: () => 'horizontal',
    wrap: false,
    current: () =>
      this.selection === 'single' ? this.chips.find((chip) => chip.selected) : undefined,
  });

  #stop: (() => void) | undefined;
  /** The chip with the focus, and its place. */
  #focused: M3eChip | null = null;
  #index = 0;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('focusin', this.#focusin);
    this.addEventListener('focusout', this.#focusout);
    this.addEventListener('keydown', this.#keydown, true);
  }

  /** The chips, without ones that are only fading out. */
  get chips(): M3eChip[] {
    return [...this.querySelectorAll<M3eChip>('m3e-chip:not([data-leaving])')];
  }

  get selectedChips(): M3eChip[] {
    return this.chips.filter((chip) => chip.selected);
  }

  get #field(): HTMLInputElement | undefined {
    return [...this.children].find(isField);
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.#start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stop?.();
    this.#stop = undefined;
    this.setState('changing', false);
    this.#focused = null;
  }

  async #start() {
    // Chips that are not rendered yet would glide apart once they have a width.
    await customElements.whenDefined('m3e-chip');
    await Promise.all(this.chips.map((chip) => chip.updateComplete));
    if (!this.isConnected) return;
    this.#stop ??= autoLayout(this, { spring, enter: 'scale', exit: 'scale', resize: false });
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.#start();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.setAria({
      role: this.selection === 'single' ? 'radiogroup' : 'toolbar',
      ariaRequired: (this.selection === 'single' && this.required) || null,
    });
    if (changed.has('selection') && !isServer) {
      for (const chip of this.chips) chip.requestUpdate();
    }
  }

  protected override update(changed: PropertyValues<this>) {
    if (!this.hasUpdated || !changed.has('layout')) {
      super.update(changed);
      return;
    }
    const height = parseFloat(getComputedStyle(this).height);
    // Same edges before and after, and chips from beyond the edge come out from there.
    this.#stop?.();
    this.#stop = undefined;
    this.setState('changing', true);
    this.#unscroll();
    const played = animateLayout(this, () => super.update(changed), { spring, resize: false });
    const now = takeMotion(this, 'height');
    const motion = startMotion(
      this,
      [
        {
          property: 'height',
          from: [now?.values[0] ?? height],
          velocities: now?.velocities,
          to: getComputedStyle(this).height,
        },
      ],
      { spring },
    );
    motion.finished.then((ended) => {
      if (ended) this.setState('changing', false);
    });
    played.then(() => this.#start());
  }

  /** Go back to the start of the line, with everything where it is on screen. */
  #unscroll() {
    const left = this.scrollLeft;
    if (!left) return;
    this.scrollLeft = 0;
    for (const child of this.children) {
      const now = takeMotion(child, 'translate');
      startMotion(
        child,
        [
          {
            property: 'translate',
            from: [(now?.values[0] ?? 0) - left, now?.values[1] ?? 0],
            velocities: now?.velocities,
            to: '0px 0px',
          },
        ],
        { spring },
      );
    }
  }

  protected override render() {
    return html`<slot @slotchange=${this.#slotchange}></slot>`;
  }

  /**
   * Change the state of a chip as a click does, and that of the others with it. Returns a function
   * that takes it back. @internal
   */
  toggle(chip: M3eChip): (() => void) | null {
    const single = this.selection === 'single';
    if (single && this.required && chip.selected) return null;
    const before = new Set(this.selectedChips);
    if (single) for (const other of before) if (other !== chip) other.selected = false;
    chip.selected = !chip.selected;
    this.#roving.sync();
    return () => {
      for (const other of this.chips) other.selected = before.has(other);
      this.#roving.sync();
    };
  }

  /** A chip was selected by the page, or cannot be focused any more. @internal */
  chipChanged(chip: M3eChip) {
    if (this.selection === 'single' && chip.selected)
      for (const other of this.chips) if (other !== chip) other.selected = false;
    this.#roving.sync();
  }

  readonly #slotchange = () => {
    this.#roving.sync();
    const { chips } = this;
    if (this.#focused && !chips.includes(this.#focused)) {
      // It was removed while it had the focus: go on with its neighbour.
      this.#focused = null;
      const next = chips.slice(this.#index).find(isEnabled);
      const previous = chips.slice(0, this.#index).findLast(isEnabled);
      if (next || previous) this.#roving.focus(next ?? previous);
      else this.#field?.focus();
    }
  };

  readonly #focusin = (event: FocusEvent) => {
    const chip = (event.target as Element).closest('m3e-chip');
    this.#focused = chip;
    this.#index = chip ? this.chips.indexOf(chip) : 0;
    // A field shows its end while people type, and its start afterwards.
    if (isField(event.target)) this.scrollTo({ left: this.#end, behavior: 'smooth' });
  };

  readonly #focusout = (event: FocusEvent) => {
    const chip = this.#focused;
    // Browsers do not agree on whether a removed element loses the focus with an event.
    queueMicrotask(() => {
      if (chip === this.#focused && chip?.parentElement && !chip.hasAttribute('data-leaving'))
        this.#focused = null;
    });
    if (isField(event.target) && !this.contains(event.relatedTarget as Node | null))
      this.scrollTo({ left: 0, behavior: 'smooth' });
  };

  get #end() {
    return this.matches(':dir(rtl)') ? -this.scrollWidth : this.scrollWidth;
  }

  /** Between the field and the chips before it. */
  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const forward = this.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    const last = this.chips.findLast(isEnabled);
    const { target, key } = event;
    if (isField(target)) {
      const atStart = target.selectionStart === 0 && target.selectionEnd === 0;
      if (!last || !atStart || (key !== 'Backspace' && key !== back)) return;
      event.preventDefault();
      this.#roving.focus(last);
    } else if (key === forward && last && event.composedPath().includes(last) && this.#field) {
      event.preventDefault();
      this.#field.focus();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-chip-set': M3eChipSet;
  }
}
