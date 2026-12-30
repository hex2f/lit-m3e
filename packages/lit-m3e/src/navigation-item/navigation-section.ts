import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, M3eElement } from '../core/element.js';
import styles from './navigation-section.css';

/**
 * A group of secondary destinations with a heading, in a navigation rail or drawer.
 *
 * A rail only shows it while it is expanded. Put the main destinations directly into the rail.
 *
 * @slot - `m3e-navigation-item` elements.
 *
 * @csspart label - The heading.
 *
 * @see https://m3.material.io/components/navigation-rail/overview
 */
@define('m3e-navigation-section')
export class M3eNavigationSection extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Heading of the group. */
  @property() label = '';

  /** @internal */
  get heading(): Element[] {
    return [...(this.renderRoot?.querySelectorAll('.label') ?? [])];
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'group', ariaLabel: this.label || null });
  }

  protected override render() {
    return html`${
        this.label
          ? html`<div class="label" part="label" aria-hidden="true">${this.label}</div>`
          : nothing
      } <slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-navigation-section': M3eNavigationSection;
  }
}
