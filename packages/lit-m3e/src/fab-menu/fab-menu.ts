import { html, isServer, type CSSResultGroup } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag, option } from '../core/element.js';
import { holds } from '../core/focus.js';
import { closeIcon } from '../core/icons.js';
import { animate, isMoving, stopMotion, type MotionHandle } from '../core/motion.js';
import { OverlayElement, together } from '../core/overlay.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import '../fab/fab.js';
import type { FabSize, FabVariant, M3eFab } from '../fab/fab.js';
import styles from './fab-menu.css';

export { M3eFabMenuItem } from './fab-menu-item.js';
import './fab-menu-item.js';

// Measured in the video of the guidelines, frame by frame.
/** The part of its width with which an item starts. */
const START = 0.3;
/** Milliseconds between two items that open. The one next to the FAB is the first. */
const STAGGER_IN = 35;
/** Milliseconds between two items that close. The one next to the FAB is the last. */
const STAGGER_OUT = 17;
/** The space that long items leave to the edge of the window. */
const MARGIN = 16;

/**
 * A FAB that opens two to six related actions, such as the ways to share something. It turns into
 * the button that closes them again.
 *
 * It takes the place of an `m3e-fab`, so put it into the same corner. Do not use it next to a
 * toolbar or a navigation rail. On desktops the guidelines prefer an `m3e-menu` that is anchored to
 * an `m3e-fab`.
 *
 * ```html
 * <m3e-fab-menu label="Create">
 *   <m3e-icon slot="icon">add</m3e-icon>
 *   <m3e-fab-menu-item><m3e-icon slot="icon">image</m3e-icon>Photo</m3e-fab-menu-item>
 *   <m3e-fab-menu-item><m3e-icon slot="icon">videocam</m3e-icon>Video</m3e-fab-menu-item>
 * </m3e-fab-menu>
 * ```
 *
 * @slot - `m3e-fab-menu-item` elements, from top to bottom.
 * @slot icon - Icon of the FAB.
 *
 * @fires open - It starts to open. Does not bubble.
 * @fires opened - It is open and at rest. Does not bubble.
 * @fires close - It starts to close. Cancelable if the user closes it. Does not bubble.
 * @fires closed - It is closed and at rest. Does not bubble.
 *
 * @csspart fab - The FAB, which is also the close button.
 *
 * @see https://m3.material.io/components/fab-menu/overview
 */
@define('m3e-fab-menu')
export class M3eFabMenu extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /** Colours of the FAB. They also decide about the set for the close button and the items. */
  @property(option) variant: FabVariant = 'primary-container';

  /** Size of the FAB. The close button and the items have one size. */
  @property(option) size: FabSize = 's';

  /** Name of the FAB for screen readers. It describes the menu, such as "Create". */
  @property(option) label = '';

  /** Takes the FAB off the screen, see `m3e-fab`. */
  @property(flag) exited = false;

  @query('.fab') private readonly fab!: M3eFab | null;
  @query('.place') private readonly place!: HTMLElement;
  @query('.scroller') private readonly scroller!: HTMLElement;
  @query('.list') private readonly list!: HTMLElement;

  readonly #slots = new SlotController(this);

  /** The FAB becomes smaller and round while its top corner at the trailing edge stays. */
  protected readonly morph = new StyleMotion(
    this,
    () => this.fab?.shadowRoot?.querySelector('.surface'),
    ['inline-size', 'block-size', 'border-radius'],
    { spring: 'fast-spatial' },
  );

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('focusout', this.#focusout);
    this.addEventListener('click', this.#click);
  }

  get #items(): HTMLElement[] {
    return this.#slots.elements().filter((item) => !item.hidden);
  }

  protected override get source() {
    return this;
  }

  override focus(options?: FocusOptions) {
    this.fab?.focus(options);
  }

  protected override enter(popup: HTMLElement): MotionHandle {
    this.scroller.inert = false;
    const items = this.#items;
    const surfaces = items.map(surfaceOf);
    if (!surfaces.some((surface) => isMoving(surface, 'inline-size'))) this.#choose();
    this.#align(popup);
    const widths = surfaces.map((surface) => {
      const moving = isMoving(surface, 'inline-size');
      return { whole: naturalWidth(surface), moving };
    });
    const motions = items.map((item, i) => {
      const surface = surfaces[i]!;
      const { whole, moving } = widths[i]!;
      const delay = moving ? 0 : (this.hasState('down') ? i : items.length - 1 - i) * STAGGER_IN;
      animate(
        item,
        { opacity: [moving ? null : 0, 1] },
        { spring: 'default-effects', delay, essential: true },
      );
      return animate(
        surface,
        { 'inline-size': [moving ? null : whole * START, whole] },
        { spring: 'fast-spatial', delay },
      );
    });
    return together(...motions);
  }

  protected override exit(popup: HTMLElement): MotionHandle {
    // Only the items are out of reach. The FAB keeps the focus and can open them again.
    popup.inert = false;
    this.scroller.inert = true;
    const items = this.#items;
    const surfaces = items.map(surfaceOf);
    const widths = surfaces.map(naturalWidth);
    const motions = items.flatMap((item, i) => {
      const delay = (this.hasState('down') ? items.length - 1 - i : i) * STAGGER_OUT;
      const surface = surfaces[i]!;
      const from = isMoving(surface, 'inline-size') ? null : widths[i]!;
      return [
        animate(
          surface,
          { 'inline-size': [from, widths[i]! * START] },
          { spring: 'fast-spatial', delay: from === null ? 0 : delay },
        ),
        animate(
          item,
          { opacity: [isMoving(item, 'opacity') ? null : 1, 0] },
          { spring: 'fast-effects', delay: from === null ? 0 : delay, essential: true },
        ),
      ];
    });
    return together(...motions);
  }

  /**
   * The items are above the FAB and end at its trailing edge, for the corner where a FAB belongs. In
   * another corner that would be outside of the window, so they go where there is more room.
   */
  #choose() {
    const { left, right, top, bottom } = this.getBoundingClientRect();
    const { list } = this;
    this.setState('down', false);
    this.setState('start', false);
    list.style.removeProperty('--_fab-menu-item-room');
    const style = getComputedStyle(list);
    const height = list.offsetHeight - parseFloat(style.paddingBlockEnd);
    const width = list.offsetWidth - parseFloat(style.paddingInlineStart);
    const rtl = style.direction === 'rtl';
    const [before, after] = rtl ? [innerWidth - left, right] : [right, innerWidth - left];
    this.setState('down', height > top && innerHeight - bottom > top);
    const start = width > before && after > before;
    this.setState('start', start);
    list.style.setProperty('--_fab-menu-item-room', `${(start ? after : before) - MARGIN}px`);
  }

  /**
   * The popup is placed with anchor positioning. If something around it is transformed, that can be
   * off. Correct it: the FAB must not move.
   */
  #align(popup: HTMLElement) {
    popup.style.translate = '';
    const own = this.getBoundingClientRect();
    const place = this.place.getBoundingClientRect();
    const x = own.right - place.right;
    const y = own.bottom - place.bottom;
    if (Math.hypot(x, y) > 0.5) popup.style.translate = `${x}px ${y}px`;
  }

  readonly #toggle = (event: Event) => {
    // The click belongs to the menu, not to an item.
    event.stopPropagation();
    if (this.open) this.dismiss('action');
    else this.show();
  };

  readonly #click = (event: Event) => {
    const item = this.#items.find((element) => event.composedPath().includes(element));
    if (item && !event.defaultPrevented) this.dismiss('action');
  };

  /** Arrow keys go through the FAB and the items, as they are on the screen. */
  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    const items = this.#items.filter((item) => !item.matches(':disabled'));
    const index = items.findIndex((item) => event.composedPath().includes(item));
    if (!this.open) {
      if (key !== 'ArrowUp' && key !== 'ArrowDown') return;
      event.preventDefault();
      this.show();
      this.updateComplete.then(() => items.at(key === 'ArrowUp' ? -1 : 0)?.focus());
      return;
    }
    const target = {
      ArrowDown: items[index + 1] ?? items[0],
      ArrowUp: index < 0 ? items.at(-1) : items.at(index - 1),
      Home: items[0],
      End: items.at(-1),
    }[key];
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  /** People who move on with the Tab key do not need it any more, and it could cover the focus. */
  readonly #focusout = ({ relatedTarget }: FocusEvent) => {
    if (!this.open || !relatedTarget || holds(this, relatedTarget as Node)) return;
    this.dismiss('outside');
  };

  protected override render() {
    const { open } = this;
    const label = this.label || this.ariaLabel || strings.menu;
    // The FAB comes first, as the focus order goes from there to the item at the top.
    return html`
      <div class="popup" popover="manual">
        <div class="place">
          <m3e-fab
            class="fab"
            part="fab"
            variant=${this.variant}
            size=${this.size}
            ?exited=${this.exited && !open}
            aria-label=${label}
            aria-haspopup="true"
            aria-expanded=${open}
            @click=${this.#toggle}
          >
            <span slot="icon" class="icons">
              <span class="start"><slot name="icon"></slot></span>
              <span class="end">${closeIcon}</span>
            </span>
          </m3e-fab>
        </div>
        <div class="scroller">
          <div class="list" role="menu" aria-label=${label}>
            <slot></slot>
          </div>
        </div>
      </div>
    `;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    for (const item of this.#items) {
      stopMotion(item, 'opacity');
      stopMotion(surfaceOf(item), 'inline-size');
    }
  }
}

const surfaceOf = (item: HTMLElement) =>
  item.shadowRoot?.querySelector<HTMLElement>('.surface') ?? item;

/** The width that an item has at rest, also while it is in motion. */
const naturalWidth = (surface: HTMLElement) =>
  surface.querySelector<HTMLElement>('.content')?.offsetWidth ?? surface.offsetWidth;

declare global {
  interface HTMLElementTagNameMap {
    'm3e-fab-menu': M3eFabMenu;
  }
}
