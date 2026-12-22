import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { describe } from '../core/labels.js';
import { animate } from '../core/motion.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './badge.css';

/** Controls whose `aria-label` hides what is in them from screen readers. */
const CONTROL =
  'm3e-icon-button, m3e-fab, :is(button, a, [role="button"], [role="link"])[aria-label]';

/** How far the digits travel when the count changes, in pixels. */
const ROLL = 8;

/**
 * A small marker for something new or for a count, on the corner of an icon.
 *
 * ```html
 * <m3e-badge value="3"><m3e-icon>mail</m3e-icon></m3e-badge>
 * ```
 *
 * Without a value it is a plain dot. Without an icon inside it stands on its own, for example at
 * the end of a tab label.
 *
 * In an icon button it goes around the icon as well. Screen readers say the value after the name of
 * the button:
 *
 * ```html
 * <m3e-icon-button aria-label="Inbox">
 *   <m3e-badge value="3"><m3e-icon>inbox</m3e-icon></m3e-badge>
 * </m3e-icon-button>
 * ```
 *
 * @slot - The icon it belongs to, or something with an icon in its middle.
 *
 * @csspart badge - The dot or the container of the label.
 *
 * @cssprop [--m3e-badge-inset=0px] - How far the icon is from the edges of what is in the slot, if
 * that is more than the icon. 8px for an avatar or a button of 40px, for example.
 *
 * @see https://m3.material.io/components/badges/overview
 */
@define('m3e-badge')
export class M3eBadge extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * Count or status, with at most four characters. Empty for a small dot that only says that
   * something is new.
   */
  @property(option) value: string | number = '';

  /** Larger counts are shown as this number with a plus: `999+`. */
  @property({ type: Number }) max = 999;

  /** What screen readers say instead of the value, such as “3 unread messages”. */
  @property() label = '';

  /** Hides the badge, but not the icon in it. Use it when the destination has been opened. */
  @property(flag) invisible = false;

  /**
   * Lays the badge over the corner of the positioned element around it. For a badge next to an icon
   * instead of around it, as in the items of a navigation bar.
   */
  @property(flag) attached = false;

  @query('.badge') private readonly badge!: HTMLElement;
  @query('.label') private readonly text!: HTMLElement | null;

  protected readonly motion = new StyleMotion(
    this,
    () => this.badge,
    ['width', 'height', 'inset-inline-start', 'inset-block-end', 'scale'],
    { spring: 'fast-spatial' },
  );

  readonly #slots = new SlotController(this);
  #shown = '';
  #described: Element | null = null;

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.#describe();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#describe();
  }

  /** Let the control say it, if its own label leaves no other way. */
  #describe() {
    // Hidden from screen readers if the element around it says it in another way.
    const isHeard = this.isConnected && !this.invisible && this.ariaHidden !== 'true';
    const control = isHeard ? this.closest(CONTROL) : null;
    if (this.#described && this.#described !== control) describe(this.#described, this, false);
    if (control) describe(control, this, true);
    this.#described = control;
    this.setState('apart', !!control || this.ariaHidden === 'true');
  }

  /** The value as it is shown. */
  get #text(): string {
    const value = String(this.value ?? '').trim();
    return value && Number(value) > this.max ? `${this.max}+` : value;
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    this.#describe();
    const before = this.#shown;
    const after = (this.#shown = this.#text);
    if (before === after || changed.has('invisible') || this.invisible) return;
    if (after) this.#roll(before, after);
  }

  /** The digits move up for more and down for less. */
  #roll(before: string, after: string) {
    const { badge, text } = this;
    if (!text) return;
    badge.querySelector('.ghost')?.remove();
    animate(text, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
    if (!before) return;
    const from = parseFloat(after) < parseFloat(before) ? -ROLL : ROLL;
    animate(text, { translate: [`0px ${from}px`, '0px 0px'] }, { spring: 'fast-spatial' });
    const ghost = document.createElement('span');
    ghost.className = 'ghost';
    ghost.dir = 'auto';
    ghost.ariaHidden = 'true';
    ghost.textContent = before;
    badge.append(ghost);
    animate(ghost, { translate: ['0px 0px', `0px ${-from}px`] }, { spring: 'fast-spatial' });
    animate(ghost, { opacity: [1, 0] }, { spring: 'fast-effects', essential: true }).finished.then(
      () => ghost.remove(),
    );
  }

  protected override render() {
    const text = this.#text;
    const spoken = this.label || (text ? '' : strings.newNotification);
    const classes = {
      badge: true,
      large: text !== '',
      long: text.length > 4,
      over: this.attached || this.#slots.has(),
    };
    return html`<slot></slot>
      <span class=${classMap(classes)} part="badge">
        ${
          text
            ? html`<span
                class="label"
                dir="auto"
                data-text=${text}
                aria-hidden=${spoken ? 'true' : nothing}
                ><span class="value">${text}</span></span
              >`
            : nothing
        }
      </span>
      ${spoken && !this.invisible ? html`<span class="spoken">${spoken}</span>` : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-badge': M3eBadge;
  }
}
