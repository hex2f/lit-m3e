import { html, type CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag } from '../core/element.js';
import { AnchoredElement, type Placement } from '../core/overlay.js';
import { SlotController } from '../core/slots.js';
import styles from './rich-tooltip.css';
import { TooltipElement } from './tooltip-element.js';

/**
 * A short explanation of a term, an element or a new feature, with an optional subhead, link and
 * buttons. What people must not miss belongs into a dialog.
 *
 * It opens like `m3e-tooltip`, and stays open while the pointer is on it. With `persistent` a click
 * on the anchor opens it, and it stays until people go on with something else.
 *
 * Put it right after its anchor, so that the Tab key gets from the anchor to the link and the
 * buttons.
 *
 * @slot - Supporting text. It may have a link.
 * @slot subhead - A summary on one line. Use one if the tooltip opens on its own.
 * @slot actions - Up to two text buttons with short labels. With `data-close` they close it.
 *
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it.
 * @fires closed - It has disappeared.
 *
 * @csspart container - The visible container.
 *
 * @cssprop --m3e-tooltip-gap - Distance to the anchor if it is centred above or below it.
 *
 * @see https://m3.material.io/components/tooltips/overview
 */
@define('m3e-rich-tooltip')
export class M3eRichTooltip extends TooltipElement {
  static override styles: CSSResultGroup = [AnchoredElement.styles, styles];

  /**
   * Opens with a click instead of with hover and focus, and stays. Set `open` too for a hint at a
   * new feature when the page loads.
   */
  @property(flag) persistent = false;

  /** Where it opens. It goes to another corner if there is no room. */
  @property() override placement: Placement = 'corner';

  protected override get passive() {
    return !this.persistent;
  }

  readonly #slots = new SlotController(this);

  protected override describeAnchor() {
    super.describeAnchor();
    const { source, popup } = this;
    // Only something that acts as a button can be expanded.
    if (!this.persistent || !source?.matches('button, [role="button"]')) return;
    source.setAttribute('aria-expanded', String(this.open));
    source.ariaControlsElements = this.open && popup ? [popup] : null;
  }

  protected override render() {
    return html`<div class="popup" popover="manual">
      <div class="container" part="container">
        <div class="surface"></div>
        <div class="content">
          <div class="subhead" ?hidden=${!this.#slots.has('subhead')}>
            <slot name="subhead"></slot>
          </div>
          <div class="text"><slot></slot></div>
          <div class="actions" ?hidden=${!this.#slots.has('actions')}>
            <slot name="actions"></slot>
          </div>
        </div>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-rich-tooltip': M3eRichTooltip;
  }
}
