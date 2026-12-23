import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ActionElement } from '../core/action.js';
import { define, flag, option } from '../core/element.js';
import { closeIcon, keyboardArrowDownIcon } from '../core/icons.js';
import {
  animate,
  beginTransition,
  prefersReducedMotion,
  startMotion,
  takeMotion,
} from '../core/motion.js';
import part from '../core/part.css';
import { PartsController } from '../core/parts.js';
import { isServed, SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import type { M3eChipSet } from './chip-set.js';
import styles from './chip.css';

export { M3eChipSet, type ChipSelection, type ChipLayout } from './chip-set.js';

export type ChipVariant = 'filter' | 'input' | 'assist' | 'suggestion';

/** Below this width the whole chip opens its menu, also if it has two actions. */
const compact = isServer ? null : matchMedia('(width < 600px)');

const spring = 'default-spatial';

/**
 * A compact element that filters content, or stands for something that a person has entered. Chips
 * belong in an `m3e-chip-set`.
 *
 * The variant says what the chip does:
 *
 * - `filter`: a click selects and unselects it.
 * - `input`: a click is up to the page, for example to edit what the chip stands for. In a set with
 *   a `selection` it selects the chip. It mostly is `removable`.
 * - `assist` and `suggestion`: a click is an action. M3 Expressive replaces both with extra small
 *   buttons, so they have no expressive look.
 *
 * With a second action, a remove button or a menu of its own, the chip holds two buttons. If not,
 * the chip itself is the button.
 *
 * ```html
 * <m3e-chip-set aria-label="Filter results">
 *   <m3e-chip selected>Restaurants</m3e-chip>
 *   <m3e-chip id="price" dropdown>Price</m3e-chip>
 *   <m3e-menu anchor="price">…</m3e-menu>
 * </m3e-chip-set>
 * ```
 *
 * @slot - Label. At most 20 characters.
 * @slot icon - Icon before the label. While a filter chip is selected, a check mark takes its place.
 * @slot avatar - Picture before the label, for people. An `m3e-avatar` or an image.
 * @slot trailing-icon - Icon in place of the cross or the arrow.
 *
 * @fires input - The user has selected or unselected the chip. Cannot be cancelled.
 * @fires change - The user has selected or unselected the chip. Cancel it to keep the previous state.
 * @fires remove - The user wants to remove the chip, with its button, or with Delete or Backspace.
 * The chip stays until the page takes it out: `event.target.remove()`, or without it in the list
 * that a framework renders.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/chips/overview
 */
@define('m3e-chip')
export class M3eChip extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, part, styles];

  /** What the chip is for. */
  @property(option) variant: ChipVariant = 'filter';

  /** Whether it is selected. */
  @property(flag) selected = false;

  /** With a shadow, to stand out from an image or another busy background. */
  @property(flag) elevated = false;

  /** With a button that removes it. */
  @property(flag) removable = false;

  /** With an arrow, for a chip that opens a menu. Put its `id` in the `anchor` of the menu. */
  @property(flag) dropdown = false;

  /**
   * Only the arrow opens the menu, and the rest selects the chip. In windows below 600px the whole
   * chip opens the menu all the same.
   */
  @property(flag) split = false;

  /** Do not show a check mark while it is selected. */
  @property({ ...flag, attribute: 'no-check' }) noCheck = false;

  /** The shape and colours of filter and input chips before M3 Expressive. */
  @property(flag) baseline = false;

  @state() private expanded = false;
  @state() private compact = compact?.matches ?? false;

  @query('.box') private readonly box!: HTMLElement | null;
  @query('.lead') private readonly lead!: HTMLElement | null;
  @query('.trail') private readonly trail!: HTMLElement | null;
  @query('.label') private readonly text!: HTMLElement | null;
  @query('.second') private readonly second!: HTMLElement | null;

  readonly #slots = new SlotController(this);
  #set: M3eChipSet | null = null;
  #sizes: ResizeObserver | null = null;
  #width = 0;
  /** How far the label has moved in the layout. */
  #offset = 0;

  readonly #morph = new StyleMotion(this, () => this.surface, ['border-radius'], {
    spring: 'fast-spatial',
  });

  constructor() {
    super();
    new PartsController(this, { isDisabled: () => this.inactive });
    new StyleMotion(this, () => this.renderRoot.querySelector('.glyph'), ['rotate'], {
      spring: 'fast-spatial',
    });
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('dragstart', () => this.setState('dragged', true));
    this.addEventListener('dragend', () => this.setState('dragged', false));
  }

  static override get observedAttributes() {
    return [...super.observedAttributes, 'aria-expanded', 'aria-haspopup'];
  }

  /** The text of the label, without icons. */
  get label(): string {
    let text = '';
    for (const node of this.childNodes) {
      // Not comments: templates leave markers in them.
      if (node.nodeType === Node.TEXT_NODE || (node instanceof Element && !node.slot)) {
        text += node.textContent;
      }
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  get #splits() {
    return this.dropdown && this.split && !this.compact;
  }

  /** With two actions the chip holds two buttons, and is none itself. */
  protected override get delegates() {
    return this.isLink || this.removable || this.#splits;
  }

  /** Whether a click selects the chip. */
  /** What the set around it allows. */
  get #selection() {
    return (!isServed(this) && this.#set?.selection) || 'none';
  }

  get #selectable() {
    if (this.dropdown && !this.#splits) return false;
    if (this.variant === 'filter') return true;
    return this.variant === 'input' && this.#selection !== 'none';
  }

  protected override ignores(event: Event) {
    const { second } = this;
    return !!second && event.composedPath().includes(second);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#set = this.closest('m3e-chip-set');
    compact?.addEventListener('change', this.#resized);
    if (this.#set) {
      this.#sizes ??= new ResizeObserver(([entry]) => {
        this.#shift();
        this.#glide(entry!.borderBoxSize[0]!.inlineSize);
      });
      this.#sizes.observe(this);
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    compact?.removeEventListener('change', this.#resized);
    this.#sizes?.disconnect();
    this.#width = 0;
    // While it is dragged, a page moves it to its new place.
    queueMicrotask(() => {
      if (!this.isConnected) this.setState('dragged', false);
    });
  }

  readonly #resized = () => {
    this.compact = compact!.matches;
  };

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    // The menu describes its anchor. If only the arrow opens it, that is the one to describe.
    if (!name.startsWith('aria-') || (value === null && this.#splits)) return;
    if (name === 'aria-expanded') this.expanded = value === 'true';
    if (this.#splits) this.removeAttribute(name);
  }

  override focus(options?: FocusOptions) {
    // The focus comes back from the menu.
    if (this.#splits && this.expanded && this.second) this.second.focus(options);
    else super.focus(options);
  }

  protected override pressedChanged(pressed: boolean) {
    this.#morph.run(() => super.pressedChanged(pressed));
  }

  protected override activate(event: Event) {
    // Keeps the menu closed, which listens for clicks anywhere on the chip.
    if (this.#splits) event.preventDefault();
    if (!this.#selectable) return;
    const undo = this.#set ? this.#set.toggle(this) : this.#toggle();
    if (!undo) return;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) undo();
  }

  #toggle() {
    this.selected = !this.selected;
    return () => {
      this.selected = !this.selected;
    };
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (event.target !== this || event.defaultPrevented || !this.removable) return;
    event.preventDefault();
    if (!this.inactive) this.emit('remove');
  };

  readonly #clickSecond = (event: Event) => {
    // The menu waits for the click. Nobody else has to know of the click that removes the chip.
    if (!this.removable) return;
    event.stopPropagation();
    if (!this.inactive) this.emit('remove');
  };

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.setState('avatar', this.#slots.has('avatar'));
    this.setState('split', this.removable || this.#splits);
    const { ariaPressed, ariaChecked, role } = this.#semantics;
    if (this.delegates) this.setAria({ ariaPressed: null, ariaChecked: null });
    else this.setAria({ role: this.href === undefined ? role : 'link', ariaPressed, ariaChecked });
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (changed.has('selected') || changed.has('disabled') || this.isDisabled)
      this.#set?.chipChanged(this);
  }

  get #semantics() {
    const single = this.#selectable && this.#selection === 'single';
    return {
      role: single ? 'radio' : 'button',
      ariaChecked: single ? this.selected : null,
      ariaPressed:
        !single && (this.#selectable || (this.variant === 'input' && this.selected))
          ? this.selected
          : null,
    };
  }

  // Motion of the width. A chip on its own really changes its width bit by bit, and what is around
  // it follows. In a set, all chips are in their new places at once, and the set lets them glide
  // there from the old ones. There, the chip only has to look as if it had the old width.

  protected override update(changed: PropertyValues<this>) {
    const { lead, trail, text } = this;
    if (!this.hasUpdated || !lead || !trail || !text || !this.isConnected) {
      super.update(changed);
      return;
    }
    const wasChecked = lead.classList.contains('checked');
    if (this.#set) {
      const before = parseFloat(getComputedStyle(lead).inlineSize);
      super.update(changed);
      const shift = before - parseFloat(getComputedStyle(lead).inlineSize);
      this.#offset = this.matches(':dir(rtl)') ? -shift : shift;
      // The observer comes before the next paint. The label waits for it, to start in step.
      const width = parseFloat(getComputedStyle(this).width);
      if (Math.abs(width - this.#width) < 0.5) this.#shift();
    } else {
      const changes = [lead, trail].map((side) => beginTransition(side, ['inline-size']));
      super.update(changed);
      for (const change of changes) change({ spring });
    }
    if (!wasChecked && lead.classList.contains('checked')) this.#draw();
  }

  /** Let the label glide on from where it was. */
  #shift() {
    const { text } = this;
    const by = this.#offset;
    this.#offset = 0;
    if (!text || !by) return;
    const now = takeMotion(text, 'translate');
    startMotion(
      text,
      [
        {
          property: 'translate',
          from: [(now?.values[0] ?? 0) + by, 0],
          velocities: now?.velocities,
          to: '0px 0px',
        },
      ],
      { spring, sync: true },
    );
  }

  /** The element has got a new width: show the old one, and let it glide. */
  #glide(to: number) {
    const { box, text } = this;
    const from = this.#width;
    this.#width = to;
    if (!box || !text || !from || !to || Math.abs(from - to) < 0.5) return;
    const now = takeMotion(box, 'width');
    // A label that is not cut off in the end is not cut off on the way either.
    text.classList.toggle('whole', text.scrollWidth <= text.clientWidth);
    // The percentage counts for nothing in the width of the element itself.
    startMotion(
      box,
      [
        {
          property: 'width',
          from: [100, from - to + (now?.values[1] ?? 0)],
          velocities: now?.velocities,
          to: 'calc(100% + 0px)',
        },
      ],
      { spring },
    ).finished.then((ended) => {
      if (ended) text.classList.remove('whole');
    });
  }

  /** Draw the check mark along its line. One that has not faded yet stays as it is. */
  #draw() {
    const path = this.renderRoot.querySelector('.check path');
    if (!path || prefersReducedMotion()) return;
    if (Number(getComputedStyle(path.closest('.check')!).opacity) > 0.1) return;
    animate(path, { strokeDashoffset: [100, 0] }, { spring: 'default-effects', delay: 50 });
  }

  protected override render() {
    const avatar = this.#slots.has('avatar');
    // Other chips have no room for a check mark, only for one in place of the avatar.
    const mark = this.variant === 'filter' || avatar;
    const checked = this.selected && mark && !this.noCheck;
    const icon = this.#slots.has('icon') || checked;
    const second = this.removable || this.#splits;
    const plain = !second && (this.dropdown || this.#slots.has('trailing-icon'));
    return html`<span class="reach"></span
      ><span class="box">
        ${this.renderSurface(html`
          <span
            class=${classMap({
              lead: true,
              avatar,
              icon: icon && !avatar,
              checked,
            })}
          >
            <slot name="avatar"></slot>
            <slot name="icon"></slot>
            ${
              mark
                ? html`<span class="check" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path pathLength="100" d="M4.5625 11.5875 L9.55 16.575 L19.4375 6.6875" />
                    </svg>
                  </span>`
                : nothing
            }
          </span>
          <span class="label" id="label"><slot></slot></span>
          <span class=${classMap({ trail: true, icon: second || plain })}>
            ${plain ? this.#glyph() : nothing}
          </span>
          <span class="outline"></span>
        `)}
        ${second ? html`<span class="aside">${this.#renderSecond()}</span>` : nothing}
      </span>`;
  }

  #glyph() {
    const arrow = !this.removable;
    return html`<span class=${classMap({ glyph: true, arrow, open: this.expanded })}>
      <slot name="trailing-icon">${arrow ? keyboardArrowDownIcon : closeIcon}</slot>
    </span>`;
  }

  #renderSecond() {
    const menu = !this.removable;
    // Refers to the label instead of repeating it, so that it is right when only the text changes.
    const [before, after] = strings.showItems.split('{name}');
    return html`<button
      class="second target"
      type="button"
      id="second"
      tabindex=${this.innerTabIndex ?? nothing}
      ?disabled=${this.isDisabled}
      aria-disabled=${this.softDisabled || nothing}
      aria-label=${menu ? nothing : strings.remove}
      aria-labelledby=${menu ? 'before label after' : 'second label'}
      aria-haspopup=${menu ? 'menu' : nothing}
      aria-expanded=${menu ? this.expanded : nothing}
      @click=${this.#clickSecond}
    >
      ${
        menu
          ? html`<span id="before" hidden>${before}</span><span id="after" hidden>${after}</span>`
          : nothing
      }
      <span class="part">${this.#glyph()}</span>
    </button>`;
  }

  protected override renderSurface(content: unknown) {
    if (this.isLink || !this.delegates) return super.renderSurface(content);
    const { role, ariaPressed, ariaChecked } = this.#semantics;
    return html`<button
      class="surface"
      part="surface"
      type="button"
      role=${role === 'button' ? nothing : role}
      tabindex=${this.innerTabIndex ?? nothing}
      ?disabled=${this.isDisabled}
      aria-disabled=${this.softDisabled || nothing}
      aria-label=${this.ariaLabel || nothing}
      aria-pressed=${ariaPressed ?? nothing}
      aria-checked=${ariaChecked ?? nothing}
    >
      ${content}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-chip': M3eChip;
  }
}
