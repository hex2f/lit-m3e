import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { ActionElement } from '../core/action.js';
import { define, flag } from '../core/element.js';
import { checkIcon } from '../core/icons.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './segment.css';

/**
 * One option in an `m3e-segmented-button`. When it is selected, a check mark takes the place of its
 * icon. If it has only an icon or only a label, the check mark comes before that.
 *
 * @slot - Label. Without one, give the element an `aria-label`.
 * @slot icon - Icon before the label.
 *
 * @fires input - It has been selected or cleared by the user.
 * @fires change - The same. If it is cancelled, the change is taken back.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/segmented-buttons/overview
 */
@define('m3e-segment')
export class M3eSegment extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  /** Whether the option is chosen. */
  @property(flag) selected = false;

  @query('.content') private readonly content!: HTMLElement | null;

  protected override defaultRole = 'radio';

  readonly #slots = new SlotController(this);

  protected readonly shift = new StyleMotion(this, () => this.content, ['translate'], {
    spring: 'fast-spatial',
  });

  protected override activate() {
    this.selected = !this.selected;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) this.selected = !this.selected;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ ariaChecked: this.selected });
  }

  protected override render() {
    const label = !this.#slots.known || this.#slots.has();
    const single = !label || !this.#slots.has('icon');
    // The room for the check mark is always there, so the width stays the same.
    return html`<span class="reach"></span>${this.renderSurface(html`
        <span class="content ${single ? 'single' : ''}">
          ${checkIcon}
          <slot name="icon"></slot>
          <span class="label" ?hidden=${!label}><slot></slot></span>
        </span>
      `)}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-segment': M3eSegment;
  }
}
