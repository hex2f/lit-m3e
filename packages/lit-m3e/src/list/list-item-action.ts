import { html, type CSSResultGroup } from 'lit';
import { ActionElement } from '../core/action.js';
import { define } from '../core/element.js';
import styles from './list-item-action.css';

/**
 * A button that shows when people swipe an `m3e-list-item`. Give it an `aria-label`.
 *
 * ```html
 * <m3e-list-item-action slot="swipe-actions" aria-label="Archive">
 *   <m3e-icon>archive</m3e-icon>
 * </m3e-list-item-action>
 * ```
 *
 * The last one of an item is its main action. It has the primary colour, and a swipe over the
 * whole item runs it.
 *
 * @slot - Icon.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/lists/guidelines
 */
@define('m3e-list-item-action')
export class M3eListItemAction extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  protected override render() {
    return this.renderSurface(html`<span class="content"><slot></slot></span>`);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-list-item-action': M3eListItemAction;
  }
}
