import { html, type CSSResultGroup } from 'lit';
import { ActionElement } from '../core/action.js';
import { define } from '../core/element.js';
import styles from './fab-menu-item.css';

/**
 * An action in an `m3e-fab-menu`. A click on it closes the menu.
 *
 * @slot - Label. It is never cut off, so keep it short.
 * @slot icon - Icon before the label. It tells the items apart.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/fab-menu/overview
 */
@define('m3e-fab-menu-item')
export class M3eFabMenuItem extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  protected override defaultRole = 'menuitem';

  protected override render() {
    return this.renderSurface(html`
      <span class="content"><slot name="icon"></slot><slot></slot></span>
    `);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-fab-menu-item': M3eFabMenuItem;
  }
}
