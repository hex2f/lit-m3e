import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../button/button.js';
import type { ButtonSize, M3eButton } from '../button/button.js';
import { NAMES, passNames } from '../core/action.js';
import { ControlElement } from '../core/control.js';
import { define, flag, option } from '../core/element.js';
import { keyboardArrowDownIcon } from '../core/icons.js';
import { OverlayEvent, type AnchoredElement } from '../core/overlay.js';
import { strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './split-button.css';

export type SplitButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined';
export type SplitButtonSize = ButtonSize;

type Half = 'leading' | 'trailing';

/**
 * A button for one main action, joined to a small button that opens a menu of related actions.
 *
 * ```html
 * <m3e-split-button menu-label="More watch options">
 *   <m3e-icon slot="icon">schedule</m3e-icon>
 *   Watch later
 *   <m3e-menu slot="menu">
 *     <m3e-menu-item>Add to playlist</m3e-menu-item>
 *   </m3e-menu>
 * </m3e-split-button>
 * ```
 *
 * @slot - Label of the main action. One or two words.
 * @slot icon - Icon of the main action, before the label or alone. Alone it needs a `label`.
 * @slot menu - An `m3e-menu`. It opens next to the trailing button.
 *
 * @fires click - The main action. Clicks on menu items bubble through here too; those have the item
 * as their target.
 * @fires open - The trailing button wants to open and there is no menu in the slot. Show a surface
 * of your own, and set `open` back to `false` when it closes. Does not bubble.
 * @fires close - The trailing button wants to close it again. Cancelable. Does not bubble.
 *
 * @csspart leading - The button for the main action.
 * @csspart trailing - The button that opens the menu.
 *
 * @see https://m3.material.io/components/split-button/overview
 */
@define('m3e-split-button')
export class M3eSplitButton extends ControlElement {
  static override styles: CSSResultGroup = styles;

  /** Colour style, by emphasis. */
  @property(option) variant: SplitButtonVariant = 'filled';

  /** Extra small to extra large: 32, 40, 56, 96 and 136px high. */
  @property(option) size: SplitButtonSize = 's';

  /** Whether the menu is open. */
  @property(flag) open = false;

  /** Name of the main action for screen readers, if it has only an icon. */
  @property(option) label = '';

  /** Name of the trailing button for screen readers, such as "More watch options". */
  @property({ ...option, attribute: 'menu-label' }) menuLabel = '';

  /** Both buttons look and act disabled, but stay focusable. */
  @property({ ...flag, attribute: 'soft-disabled' }) softDisabled = false;

  /** Turns the main action into a link to this URL. */
  @property() href?: string;
  /** Where to open the link. */
  @property() target?: string;
  /** Relationship of the linked URL. */
  @property() rel?: string;

  /** What the main action does in a form. */
  @property() type: 'button' | 'submit' | 'reset' = 'button';
  /** Name submitted with the form, if the main action submits it. */
  @property(option) name = '';
  /** Value submitted with the form, if the main action submits it. */
  @property() value = '';

  @query('.leading') private readonly leading!: M3eButton;
  @query('.trailing') private readonly trailing!: M3eButton;

  /** The half under the pointer. A state, so that its corners get spring motion. */
  @state() private hovered: Half | null = null;

  /** The trailing button is pressed. */
  @state() private pressed = false;

  @state() private menu: AnchoredElement | null = null;

  protected readonly motions = [
    // Only the half in use changes its shape.
    ...(['leading', 'trailing'] as const).map(
      (half) =>
        new StyleMotion(
          this,
          () => this[half]?.shadowRoot?.querySelector('.surface'),
          ['border-radius'],
          { spring: 'fast-spatial' },
        ),
    ),
    // The chevron turns without overshoot, also in the expressive scheme.
    new StyleMotion(
      this,
      () => this.renderRoot.querySelector('.chevron'),
      ['rotate', 'translate'],
      { spring: { damping: 0.9, stiffness: 1400 } },
    ),
  ];

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', (event) => {
      if (event.composedPath().includes(this.leading) && this.href === undefined)
        this.actOnForm(event, this);
    });
    // The events of the menu do not bubble. When a listener has cancelled `close` it is still open.
    const follow = ({ target }: Event) => {
      const { menu } = this;
      if (menu && target === menu) queueMicrotask(() => (this.open = menu.open));
    };
    this.addEventListener('open', follow, true);
    this.addEventListener('close', follow, true);
  }

  static override get observedAttributes() {
    return [...super.observedAttributes, ...NAMES];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (NAMES.includes(name)) this.requestUpdate();
  }

  override focus(options?: FocusOptions) {
    this.leading?.focus(options);
  }

  override click() {
    this.leading?.click();
  }

  readonly #toggle = (event: Event) => {
    // Only the main action is a click on the split button.
    event.stopPropagation();
    const { menu } = this;
    if (menu) {
      if (menu.open)
        menu['dismiss']('action'); // A listener of the menu can cancel that.
      else menu.show();
      return;
    }
    if (this.open) {
      if (this.dispatchEvent(new OverlayEvent('close', 'action', { cancelable: true })))
        this.open = false;
    } else {
      this.open = true;
      this.dispatchEvent(new OverlayEvent('open'));
    }
  };

  readonly #pressed = () => {
    this.pressed = this.trailing.matches(':state(pressed)');
  };

  readonly #slotchange = (event: Event) => {
    const [menu = null] = (event.target as HTMLSlotElement).assignedElements({ flatten: true });
    if (menu === this.menu) return;
    if (this.menu) this.menu.anchorElement = null;
    this.menu = menu as AnchoredElement | null;
    if (!this.menu) return;
    this.menu.anchorElement = this.trailing;
    if (this.menu.open) this.open = true;
  };

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const { menu, leading, labels } = this;
    // The main action has the name of the element, whichever way that is given.
    passNames(this, leading);
    if (labels.length && !this.hasAttribute('aria-labelledby'))
      leading.ariaLabelledByElements = [...labels] as HTMLElement[];
    if (menu && (changed.has('open') || changed.has('menu')) && Boolean(menu.open) !== this.open)
      menu.open = this.open;
  }

  #hover(half: Half) {
    return {
      enter: ({ pointerType }: PointerEvent) => {
        if (pointerType !== 'touch') this.hovered = half;
      },
      leave: () => {
        if (this.hovered === half) this.hovered = null;
      },
    };
  }

  readonly #onLeading = this.#hover('leading');
  readonly #onTrailing = this.#hover('trailing');

  protected override render() {
    const { variant, size, softDisabled, isDisabled, hovered, pressed, open } = this;
    const hover = (half: Half) =>
      hovered === half && !isDisabled && !softDisabled ? 'hovered' : '';
    return html`
      <m3e-button
        class="leading ${hover('leading')}"
        part="leading"
        .variant=${variant}
        .size=${size}
        ?disabled=${isDisabled}
        ?soft-disabled=${softDisabled}
        .href=${this.href}
        .target=${this.target}
        .rel=${this.rel}
        aria-label=${this.label || this.ariaLabel || nothing}
        @pointerenter=${this.#onLeading.enter}
        @pointerleave=${this.#onLeading.leave}
      >
        <slot name="icon" slot="icon"></slot>
        <slot></slot>
      </m3e-button>
      <m3e-button
        class="trailing ${hover('trailing')} ${open ? 'open' : ''} ${pressed ? 'pressed' : ''}"
        part="trailing"
        .variant=${variant}
        .size=${size}
        ?disabled=${isDisabled}
        ?soft-disabled=${softDisabled}
        aria-label=${this.menuLabel || strings.more}
        aria-haspopup=${ifDefined(this.menu ? 'menu' : undefined)}
        aria-expanded=${open}
        @click=${this.#toggle}
        @m3e-press=${this.#pressed}
        @pointerenter=${this.#onTrailing.enter}
        @pointerleave=${this.#onTrailing.leave}
      >
        <span slot="icon" class="layer"></span>
        <span slot="icon" class="chevron">${keyboardArrowDownIcon}</span>
      </m3e-button>
      <slot name="menu" @slotchange=${this.#slotchange}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-split-button': M3eSplitButton;
  }
}
