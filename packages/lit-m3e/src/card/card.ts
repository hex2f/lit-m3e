import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ActionElement } from '../core/action.js';
import { define, flag, option } from '../core/element.js';
import { hasControlAt, hitsControl, isInteractive, whenDefined } from '../core/interactive.js';
import { SlotController } from '../core/slots.js';
import styles from './card.css';
import { SwipeController } from './swipe.js';

export type CardVariant = 'elevated' | 'filled' | 'outlined';

/**
 * Container for content and actions about one subject. What is in it, and where, is up to you: text
 * keeps 16px from the edges, pictures go to the edge and are cut to its corners.
 *
 * It is one of these:
 *
 * - A container. It takes no focus and has no role. The buttons and links in it do the work.
 * - One action as a whole, with `interactive` or `href`. Listen for `click`. It should have no
 *   other controls inside. If it does have some, they still work, and assistive technology finds
 *   the action of the card, named after its headline, next to them.
 *
 * ```html
 * <m3e-card href="/albums/1">
 *   <img src="cover.jpg" alt="" />
 *   <h3 style="margin:16px">Glass Souls</h3>
 * </m3e-card>
 * ```
 *
 * From `lit-m3e/motion`: `animateLayout()` with the same `data-layout-id` on both lets the card, its
 * picture and its text become those of a page. `expandFrom()` opens a dialog from it, and
 * `autoLayout()` on the container lets the other cards make room.
 *
 * @slot - The content.
 * @slot swipe-action - One `m3e-icon-button` that people uncover by swiping the card to the side. A
 * swipe over the whole card runs it. Offer it in another way, too, such as in a menu.
 *
 * @fires reveal - The user has swiped the action into view, or away.
 *
 * @csspart surface - The visible card.
 *
 * @cssprop [--m3e-card-padding=0px] - Space around the content. Use 16px for a card with only text.
 *
 * @see https://m3.material.io/components/cards/overview
 */
@define('m3e-card')
export class M3eCard extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  /** How much the card stands out: `filled` least, `outlined` most. */
  @property(option) variant: CardVariant = 'elevated';

  /** Makes the whole card a button. Listen for `click`. */
  @property(flag) interactive = false;

  /** Raises the card, for as long as people carry it to another place. */
  @property(flag) dragged = false;

  /** Whether the swipe action is shown. */
  @property(flag) revealed = false;

  /** There are controls in the card besides its own action. */
  @state() private mixed = false;

  @query('.action') private readonly action!: HTMLElement | null;
  /** @internal */
  @query('.surface') readonly slider!: HTMLElement;
  /** @internal */
  @query('.swipe') readonly strip!: HTMLElement;

  readonly #slots = new SlotController(this);
  readonly #awaited = new Set<string>();
  #content: MutationObserver | null = null;
  #swipe: SwipeController | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', this.#forward);
    for (const type of ['pointermove', 'pointerdown', 'pointerleave'] as const) {
      this.addEventListener(type, this.#raise);
    }
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
  }

  get #acts() {
    return this.interactive || this.href !== undefined;
  }

  /** As a plain container the element is no control, and with controls inside it must not be one. */
  protected override get delegates() {
    return !this.#acts || this.mixed || this.isLink;
  }

  protected override ignores(event: Event) {
    return !this.#acts || hitsControl(event, this);
  }

  override focus(options?: FocusOptions) {
    if (this.action) this.action.focus(options);
    else super.focus(options);
  }

  // Swiping ---------------------------------------------------------------------------------------

  /** @internal */
  get swipeAction(): HTMLElement | undefined {
    return this.#slots.elements('swipe-action')[0];
  }

  /** @internal */
  set swiped(swiped: boolean) {
    this.setState('swiped', swiped);
  }

  /** @internal */
  cancelPress() {
    this.press.cancel();
  }

  /** Show or hide the swipe action because of the user. @internal */
  setRevealed(revealed: boolean) {
    if (this.revealed === revealed) return;
    this.revealed = revealed;
    this.emit('reveal');
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#swipe?.pause();
    this.#watch(false);
  }

  // Updates ---------------------------------------------------------------------------------------

  /** Controls can come and go anywhere in the content, without a word from the slot. */
  #watch(on: boolean) {
    if (on === Boolean(this.#content)) return;
    this.#content?.disconnect();
    this.#content = on ? new MutationObserver(() => this.requestUpdate()) : null;
    this.#content?.observe(this, { childList: true, subtree: true, characterData: true });
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    const acts = this.#acts;
    if (!isServer) {
      this.mixed = acts && this.#slots.elements().some(isInteractive);
      this.setState('acts', acts);
      this.setState('dragged', this.dragged);
      this.setState('swipes', this.#slots.has('swipe-action'));
    }
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    this.#watch(this.#acts && this.isConnected);
    if (this.#acts) {
      whenDefined(this.#slots.elements(), this.#awaited, () => this.requestUpdate());
    }
    if (this.swipeAction) {
      this.#swipe ??= new SwipeController(this);
      this.#swipe.update(changed.has('revealed') && changed.get('revealed') !== undefined);
    } else {
      this.#swipe?.remove();
      this.#swipe = null;
    }
  }

  // Acting, with controls inside --------------------------------------------------------------------

  /**
   * A link can do more than a click: open in a new tab, be dragged, show its address and a menu.
   * The browser does all that for what is under the pointer. So the link comes to the front there,
   * unless there is a control.
   */
  readonly #raise = ({ type, clientX, clientY }: PointerEvent) => {
    const { action } = this;
    if (!action || !this.isLink) return;
    const raised = type !== 'pointerleave' && !hasControlAt(this, clientX, clientY);
    action.classList.toggle('raised', raised);
    if (!raised) return;
    const { left, top } = action.getBoundingClientRect();
    action.style.clipPath = `circle(8px at ${clientX - left}px ${clientY - top}px)`;
  };

  /** A click on the content belongs to the action behind it. */
  readonly #forward = (event: MouseEvent) => {
    const { action } = this;
    if (!action || event.defaultPrevented || hitsControl(event, this)) return;
    const path = event.composedPath();
    if (path.includes(action) || path[0] === this) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!this.inactive) action.dispatchEvent(new MouseEvent('click', event));
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.revealed && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation(); // A dialog around it stays open.
      this.setRevealed(false);
      this.focus();
      return;
    }
    if (!this.action || event.composedPath()[0] !== this.action || event.repeat) return;
    if (event.key === 'Enter') this.press.tap();
    else if (event.key === ' ' && !this.isLink) this.press.press();
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.key === ' ' && this.action) this.press.release();
  };

  /** The headline names the action. */
  get #name(): string {
    if (this.ariaLabel) return this.ariaLabel;
    const headline = this.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]');
    return ((headline ?? this).textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  #renderAction() {
    if (!this.mixed) return nothing;
    return this.isLink
      ? html`<a
          class="action"
          href=${this.href!}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          tabindex=${this.innerTabIndex ?? nothing}
          aria-label=${this.#name}
        ></a>`
      : html`<button
          class="action"
          type="button"
          ?disabled=${this.isDisabled}
          aria-disabled=${this.softDisabled ? 'true' : nothing}
          tabindex=${this.innerTabIndex ?? nothing}
          aria-label=${this.#name}
        ></button>`;
  }

  protected override render() {
    const content = html`<div class="content"><slot></slot></div>
      <div class="outline"></div>`;
    return html`${
        this.mixed || !this.#acts
          ? html`<div
              class="surface"
              part="surface"
              tabindex=${this.#acts ? nothing : (this.innerTabIndex ?? nothing)}
            >
              ${this.#renderAction()} ${content}
            </div>`
          : this.renderSurface(content)
      }
      <div class="swipe" ?inert=${!this.revealed} ?hidden=${!this.#slots.has('swipe-action')}>
        <slot name="swipe-action"></slot>
      </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-card': M3eCard;
  }
}
