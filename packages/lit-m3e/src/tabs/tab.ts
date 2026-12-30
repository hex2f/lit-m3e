import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../badge/badge.js';
import { define } from '../core/element.js';
import { SelectItemElement } from '../core/select-item.js';
import { SlotController } from '../core/slots.js';
import styles from './tab.css';

/**
 * A tab in `m3e-tabs`. It takes its layout from there.
 *
 * ```html
 * <m3e-tab panel="photos-panel" badge="3">
 *   <m3e-icon slot="icon">image</m3e-icon>
 *   Photos
 * </m3e-tab>
 * ```
 *
 * Keep labels short. If only some tabs had an icon the row would look uneven, so give one to all or
 * to none. A tab without a label needs an `aria-label`.
 *
 * With `href` it is a real link, for tabs that lead to a page of their own instead of a panel.
 *
 * @slot - Label.
 * @slot icon - Icon, 24px.
 *
 * @see https://m3.material.io/components/tabs/overview
 */
@define('m3e-tab')
export class M3eTab extends SelectItemElement {
  static override styles: CSSResultGroup = [SelectItemElement.styles, styles];

  /**
   * `id` of the element that this tab shows. `m3e-tabs` hides the ones of the other tabs, and gives
   * all of them the role and the name that they need.
   */
  @property() panel = '';

  /** @internal What the active indicator of primary tabs is as wide as. */
  @query('.content') readonly content!: HTMLElement;

  protected override defaultRole = 'tab';

  readonly #slots = new SlotController(this);

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { delegates } = this;
    this.setAria({
      role: delegates ? null : 'tab',
      ariaSelected: delegates ? null : this.selected,
    });
  }

  protected override render() {
    const { badge, hasBadge } = this;
    const icon = this.#slots.has('icon');
    const label = this.#slots.has();
    // CSS shows the one that fits the layout: on an icon without a label beside it, or at the end.
    const content = html`
      <span class=${classMap({ content: true, plain: !icon, bare: !label })}>
        <span class="glyph">
          <slot name="icon"></slot>
          ${hasBadge ? html`<m3e-badge attached aria-hidden="true" .value=${badge!}></m3e-badge>` : nothing}
        </span>
        <span class="label"><slot></slot></span>
        ${
          hasBadge
            ? html`<m3e-badge class="end" aria-hidden="true" .value=${badge!}></m3e-badge>`
            : nothing
        }${this.renderSpokenBadge()}
      </span>
      <span class="ring"></span>
    `;
    return this.isLink
      ? html`<a
          class="surface"
          part="surface"
          role="tab"
          aria-selected=${this.selected ? 'true' : 'false'}
          aria-label=${this.ariaLabel || nothing}
          aria-description=${this.badgeDescription ?? nothing}
          href=${this.href!}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          tabindex=${this.innerTabIndex ?? nothing}
          >${content}</a
        >`
      : html`<span class="surface" part="surface">${content}</span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-tab': M3eTab;
  }
}
