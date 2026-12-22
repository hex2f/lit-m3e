import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement } from '../core/element.js';
import { SlotController } from '../core/slots.js';
import styles from './divider.css';

export type DividerInset = 'none' | 'start' | 'middle';

/** `<m3e-divider inset>` is short for `inset="start"`. */
const inset = {
  fromAttribute: (value: string | null): DividerInset =>
    value === null || value === 'none' ? 'none' : value === 'middle' ? 'middle' : 'start',
  toAttribute: (value: DividerInset) => (value === 'none' ? null : value),
};

/**
 * A thin line between groups of content. Try open space first, and do not put one after every
 * single item.
 *
 * It is decoration, so screen readers skip it. It has no space of its own: leave 8px above and
 * below, except in a list.
 *
 * @slot - A subhead below the line, for the group that starts here. Use a heading element.
 *
 * @see https://m3.material.io/components/divider/overview
 */
@define('m3e-divider')
export class M3eDivider extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * Where the line is indented by 16px. `none` separates larger sections, `start` related items next
   * to an icon or avatar, `middle` parts in the middle of a layout. Without a value it is `start`.
   */
  @property({ reflect: true, useDefault: true, converter: inset }) inset: DividerInset = 'none';

  /** A vertical line, between things side by side. It is as high as the row it is in. */
  @property(flag) vertical = false;

  readonly #slots = new SlotController(this);

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!isServer) this.setAria({ ariaHidden: this.#slots.has() || this.role ? null : true });
  }

  protected override render() {
    return html`<div class="line"></div>
      <slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-divider': M3eDivider;
  }
}
