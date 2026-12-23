import {
  html,
  type CSSResultGroup,
  type LitElement,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag } from './element.js';
import { deepActiveElement, following } from './focus.js';
import { FormControlElement } from './form-control.js';
import { animate, isMoving, type MotionHandle } from './motion.js';
import {
  AnchoredElement,
  AnchorEvents,
  fold,
  OverlayEvent,
  unfold,
  type CloseReason,
  type Placement,
} from './overlay.js';
import styles from './picker.css';

/** A popup that is lower than this would show too little of a calendar. */
const LEAST_ROOM = 280;

/**
 * The container that a picker opens in: a dialog in the middle of the window, or a popup next to
 * its field. The content is slotted, so the picker styles it.
 *
 * @internal
 */
@define('m3e-picker-popup')
export class PickerPopup extends AnchoredElement {
  static override styles: CSSResultGroup = [AnchoredElement.styles, styles];

  /** A dialog that blocks the page. */
  @property({ type: Boolean, reflect: true }) blocking = false;

  /** Name for screen readers. */
  @property() label = '';

  /** What takes the focus after opening. */
  @property({ attribute: false }) initialFocus: (() => HTMLElement | null) | null = null;

  /** Whether the anchor is the control that opens it. */
  @property({ attribute: false }) describesAnchor = true;

  @query('.container') readonly container!: HTMLElement;

  protected override get modal() {
    return this.blocking;
  }

  protected override get popupRole() {
    return this.describesAnchor ? 'dialog' : null;
  }

  /** The picker opens it. Its anchor is often in another shadow root. */
  protected override get clickToToggle() {
    return false;
  }

  /** Close because of the user. The picker's listeners can cancel it. */
  finish(reason: CloseReason): boolean {
    return this.dismiss(reason);
  }

  /** The size of the content decides where it opens, so everything in it has to be there. */
  protected override async scheduleUpdate() {
    const content = [...this.querySelectorAll<LitElement>('*')];
    await Promise.all(content.map((element) => element.updateComplete));
    super.scheduleUpdate();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.blocking && this.popup) delete this.popup.dataset.placement;
    // With another size of the window, a dialog can become a popup while it is open.
    if (changed.has('blocking') && this.open) this.#fit();
  }

  protected override focusInside(popup: HTMLElement) {
    const target = this.initialFocus?.();
    if (!target) {
      super.focusInside(popup);
      return;
    }
    target.focus(following());
    // In a low window it can be further down in the container.
    const focused = deepActiveElement();
    if (this.blocking) focused?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    else if (focused && this.contains(target)) {
      // Not with `scrollIntoView`: until the next frame the popup may not be in its final place,
      // and the page would scroll as well.
      const { container } = this;
      const below =
        focused.getBoundingClientRect().bottom - container.getBoundingClientRect().bottom;
      container.scrollTop += Math.max(0, below);
    }
  }

  #flipped = false;

  protected override get placed(): Placement {
    return this.#flipped ? 'top-start' : this.placement;
  }

  /**
   * Choose the side of the field, and make the popup as low as the room there. With a height from
   * a `@position-try` rule, Safari could not scroll the container.
   */
  readonly #fit = () => {
    const { popup, source, style } = this;
    if (!popup) return;
    style.setProperty('--_window-inline', `${document.documentElement.clientWidth}px`);
    style.setProperty('--_window-block', `${innerHeight}px`);
    if (!source || this.blocking) return;
    const { scrollTop } = this.container;
    popup.style.removeProperty('--_room');
    // Without the keyboard on the screen.
    const { height, offsetTop, scale } = visualViewport!;
    const [start, end] = scale > 1 ? [0, innerHeight] : [offsetTop, offsetTop + height];
    const { top, bottom } = source.getBoundingClientRect();
    const gap = 2 * parseFloat(getComputedStyle(popup).marginTop);
    const [above, below] = [top - start - gap, end - bottom - gap];
    this.#flipped = popup.offsetHeight > below && above > below;
    const room = this.#flipped ? above : below;
    const enough = room >= Math.min(LEAST_ROOM, popup.offsetHeight);
    popup.style.setProperty('--_room', `${Math.floor(enough ? room : end - start - 16)}px`);
    popup.dataset.placement = this.placed;
    // At its full height, there was nothing to scroll for a moment.
    this.container.scrollTop = scrollTop;
  };

  override disconnectedCallback() {
    super.disconnectedCallback();
    visualViewport?.removeEventListener('resize', this.#fit);
  }

  get #radius() {
    return parseFloat(getComputedStyle(this.container).borderTopLeftRadius) || 0;
  }

  protected override enter(popup: HTMLElement): MotionHandle {
    const scrim = popup.querySelector('.scrim');
    if (scrim) {
      const from = isMoving(scrim, 'opacity') ? null : 0;
      animate(scrim, { opacity: [from, 0.32] }, { spring: 'default-effects', essential: true });
    }
    this.#fit();
    visualViewport!.addEventListener('resize', this.#fit);
    const side = this.blocking ? 'bottom' : this.detectSide(popup);
    return unfold(this.container, side, this.#radius);
  }

  protected override exit(popup: HTMLElement): MotionHandle {
    visualViewport!.removeEventListener('resize', this.#fit);
    const scrim = popup.querySelector('.scrim');
    if (scrim) {
      animate(scrim, { opacity: [null, 0] }, { spring: 'fast-effects', essential: true });
    }
    return fold(this.container, this.blocking ? 'bottom' : this.side, this.#radius);
  }

  protected override render() {
    const container = html`<div class="container" part="container"><slot></slot></div>`;
    return this.blocking
      ? html`<dialog class="popup" aria-label=${this.label}>
          <div class="scrim"></div>
          ${container}
        </dialog>`
      : html`<div class="popup" popover="manual" role="dialog" aria-label=${this.label}>
          ${container}
        </div>`;
  }
}

/** Base class of form controls whose value is picked in a dialog or a popup. */
export abstract class PickerElement extends FormControlElement {
  /** Whether the picker is open. */
  @property(flag) open = false;

  /** `id` of the element that opens the picker with a click, such as a button. */
  @property() anchor = '';

  /** The element that opens the picker. For frameworks, and for one in another shadow root. */
  @property({ attribute: false }) anchorElement: HTMLElement | null = null;

  /** @internal */
  @query('m3e-picker-popup') protected readonly popup!: PickerPopup | null;

  /** Open the picker. */
  show() {
    this.open = true;
  }

  /** Close the picker and keep the value as it was. */
  hide() {
    this.open = false;
  }

  /** The element outside that opens it. */
  protected get opener(): HTMLElement | null {
    if (this.anchorElement) return this.anchorElement;
    if (!this.anchor) return null;
    return (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.anchor) ?? null;
  }

  readonly #click = (event: Event) => {
    const { opener } = this;
    if (!opener || event.defaultPrevented || !event.composedPath().includes(opener)) return;
    if (this.isDisabled) return;
    if (this.open) this.close('action');
    else this.show();
  };

  readonly #anchorEvents = new AnchorEvents(this, { click: this.#click });

  override connectedCallback() {
    super.connectedCallback();
    this.#anchorEvents.update();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#anchorEvents.update();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has('anchorElement')) this.#anchorEvents.update();
  }

  /** Close because of the user. Returns `false` if a listener refused. */
  protected close(reason: CloseReason): boolean {
    return this.popup?.finish(reason) ?? false;
  }

  /** The overlay events, from the popup to the picker. */
  readonly #relay = (event: Event) => {
    const { type, reason, cancelable } = event as OverlayEvent;
    if (event.target !== event.currentTarget) return;
    const copy = new OverlayEvent(type as 'open', reason, { cancelable });
    if (!this.dispatchEvent(copy)) event.preventDefault();
    else if (type === 'close') this.open = false;
  };

  protected renderPopup(
    content: unknown,
    options: {
      blocking: boolean;
      label: string;
      anchor?: HTMLElement | null;
      describesAnchor?: boolean;
      initialFocus?: () => HTMLElement | null;
    },
  ): TemplateResult {
    return html`<m3e-picker-popup
      exportparts="container"
      .open=${this.open}
      .blocking=${options.blocking}
      .label=${options.label}
      .anchorElement=${options.anchor ?? null}
      .describesAnchor=${options.describesAnchor ?? true}
      .initialFocus=${options.initialFocus ?? null}
      @open=${this.#relay}
      @opened=${this.#relay}
      @close=${this.#relay}
      @closed=${this.#relay}
      >${content}</m3e-picker-popup
    >`;
  }
}
