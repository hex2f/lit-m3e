import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, M3eElement, option } from '../core/element.js';
import styles from './menu-group.css';
import type { MenuSelection } from './menu-item.js';

/**
 * Items of a menu that belong together. A gap with its own corners separates the groups, or a line
 * where a gap does not fit: with `dividers` on the menu, in a menu that scrolls and in the menu of
 * a field.
 *
 * Use one or two gaps in a menu at most, and put all items of the menu in groups.
 *
 * @slot - `m3e-menu-item` elements, or `m3e-option` in a select.
 *
 * @see https://m3.material.io/components/menus/overview
 */
@define('m3e-menu-group')
export class M3eMenuGroup extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Heading of the group. */
  @property() label = '';

  /** How many items of the group can be selected. Without it, the menu decides. */
  @property(option) selection?: MenuSelection;

  @query('.label') private readonly heading!: HTMLElement | null;
  @query('.divider') private readonly line!: HTMLElement;

  /** @internal Lines instead of gaps. The menu decides. */
  set divided(divided: boolean) {
    this.setState('divided', divided);
  }

  /** @internal What moves when the menu opens. */
  get rows(): HTMLElement[] {
    return [this.line, this.heading, ...this.children].filter(
      (row): row is HTMLElement => row instanceof HTMLElement,
    );
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'group', ariaLabel: this.label || null });
  }

  protected override render() {
    return html`<div class="divider"></div>
      ${this.label ? html`<div class="label" aria-hidden="true">${this.label}</div>` : nothing}
      <slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-menu-group': M3eMenuGroup;
  }
}
