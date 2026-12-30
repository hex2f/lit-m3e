import { html, isServer, type CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from '../core/element.js';
import { AnchoredElement, type Placement } from '../core/overlay.js';
import { TooltipElement } from './tooltip-element.js';
import styles from './tooltip.css';

export { M3eRichTooltip } from './rich-tooltip.js';
export type { CloseReason, OverlayEvent, Placement } from '../core/overlay.js';

/**
 * A few words that name an element without visible text, such as an icon button. For an
 * explanation use `m3e-rich-tooltip`.
 *
 * It opens when the pointer rests on its anchor, when the anchor gets the focus from the keyboard,
 * and when it is touched and held. If the anchor has no name for screen readers, the tooltip gives
 * it one, so an icon button does not need an `aria-label` as well.
 *
 * ```html
 * <m3e-icon-button id="settings"><m3e-icon>settings</m3e-icon></m3e-icon-button>
 * <m3e-tooltip anchor="settings">Settings</m3e-tooltip>
 * ```
 *
 * @slot - A few words on one line.
 *
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it.
 * @fires closed - It has disappeared.
 *
 * @csspart container - The visible container.
 *
 * @cssprop --m3e-tooltip-gap - Distance to the anchor. 4px, and 8px next to text.
 *
 * @see https://m3.material.io/components/tooltips/overview
 */
@define('m3e-tooltip')
export class M3eTooltip extends TooltipElement {
  static override styles: CSSResultGroup = [AnchoredElement.styles, styles];

  /** Where it opens. It flips if there is no room. Use `bottom` in an app bar. */
  @property() override placement: Placement = 'top';

  // The text also names the anchor, so changes in it matter.
  readonly #observer = isServer ? null : new MutationObserver(() => this.describeAnchor());

  override connectedCallback() {
    super.connectedCallback();
    this.#observer?.observe(this, { characterData: true, childList: true, subtree: true });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override render() {
    return html`<div class="popup" popover="manual">
      <div class="container" part="container">
        <div class="surface"></div>
        <div class="content"><slot></slot></div>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-tooltip': M3eTooltip;
  }
}
