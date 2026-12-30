import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../badge/badge.js';
import { define } from '../core/element.js';
import { animate, isMoving } from '../core/motion.js';
import { SelectItemElement } from '../core/select-item.js';
import { SlotController } from '../core/slots.js';
import { ItemMorph } from './morph.js';
import styles from './navigation-item.css';

export { M3eNavigationSection } from './navigation-section.js';

const WHOLE = '0px 0px 0px 0px';

/**
 * A destination in a navigation bar, rail or drawer. It takes its layout from there.
 *
 * ```html
 * <m3e-navigation-item href="/inbox" badge="3">
 *   <m3e-icon slot="icon">inbox</m3e-icon>
 *   Inbox
 * </m3e-navigation-item>
 * ```
 *
 * With `href` it is a real link, and a router that listens for clicks on links works as usual.
 * Without it is a button: listen for `change` on the container. Give every item a label of one or
 * two words. An `m3e-icon` fills while the item is selected.
 *
 * @slot - Label.
 * @slot icon - Icon, 24px.
 * @slot selected-icon - Icon while the item is selected. Only needed for icons that cannot fill.
 *
 * @csspart indicator - The active indicator.
 *
 * @see https://m3.material.io/components/navigation-bar/overview
 */
@define('m3e-navigation-item')
export class M3eNavigationItem extends SelectItemElement {
  static override styles: CSSResultGroup = [SelectItemElement.styles, styles];

  @query('.link') private readonly link!: HTMLElement;
  @query('.indicator') private readonly indicator!: HTMLElement;

  readonly #slots = new SlotController(this);

  /** The surface is only as large as the active indicator, and the link is all of the item. */
  protected override get inner() {
    return this.link;
  }

  /**
   * @internal The container is about to change the layout. The parts of the item can then move
   * from where they are.
   */
  beginMorph(): ItemMorph | null {
    const { link } = this;
    return this.hasUpdated && link?.getClientRects().length ? new ItemMorph(link) : null;
  }

  /** @internal Everything but the indicator. */
  get contents(): Element[] {
    return [...(this.renderRoot?.querySelectorAll('.glyph, .label') ?? [])];
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ ariaCurrent: this.selected && !this.isLink ? 'page' : null });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.get('selected') !== undefined) this.#moveIndicator();
  }

  /** The indicator grows out of the middle of the icon, along the horizontal axis only. */
  #moveIndicator() {
    const { indicator, selected } = this;
    // The indicator of a drawer appears in place.
    if (this.getAttribute('layout')?.includes('drawer')) return;
    const half = indicator.parentElement!.offsetWidth / 2;
    const closed = `0px ${half}px 0px ${half}px`;
    const [start, end] = selected ? [closed, WHOLE] : [WHOLE, closed];
    animate(
      indicator,
      { inset: [isMoving(indicator, 'inset') ? null : start, end] },
      { spring: 'fast-spatial' },
    );
  }

  #renderBadge() {
    const { badge } = this;
    if (!this.hasBadge) return [nothing, nothing];
    const large = badge !== '';
    // A wide item has room for it at its end. CSS shows the one that fits the layout.
    return [
      html`<m3e-badge
        class=${large ? 'large' : ''}
        attached
        aria-hidden="true"
        .value=${badge!}
      ></m3e-badge>`,
      large
        ? html`<span class="end" aria-hidden="true">
            <m3e-badge aria-hidden="true" .value=${badge!}></m3e-badge>
            <span class="count" data-text=${badge!}></span>
          </span>`
        : nothing,
    ];
  }

  protected override render() {
    const [onIcon, atEnd] = this.#renderBadge();
    const own = this.selected && this.#slots.has('selected-icon');
    const classes = { link: true, plain: !this.#slots.has('icon') && !own };
    const content = html`
      <span class="pill">
        <span class="shape">
          <span class="indicator" part="indicator"></span>
          <span class="surface"></span>
        </span>
      </span>
      <span class="glyph">
        <slot name="icon" ?hidden=${own}></slot>
        <slot name="selected-icon" ?hidden=${!own}></slot>
        ${onIcon}
      </span>
      <span class="label"
        ><span class="text"><slot></slot></span>${atEnd}</span
      >${this.renderSpokenBadge()}
    `;
    return this.isLink
      ? html`<a
          class=${classMap(classes)}
          href=${this.href!}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          tabindex=${this.innerTabIndex ?? nothing}
          aria-label=${this.ariaLabel || nothing}
          aria-description=${this.badgeDescription ?? nothing}
          aria-current=${this.selected ? 'page' : nothing}
          >${content}</a
        >`
      : html`<span class=${classMap(classes)}>${content}</span>`;
  }
}

/** The items in a container, also those in sections and lists. */
export const itemsIn = (container: Element): M3eNavigationItem[] => [
  ...(container.querySelectorAll?.<M3eNavigationItem>('m3e-navigation-item') ?? []),
];

declare global {
  interface HTMLElementTagNameMap {
    'm3e-navigation-item': M3eNavigationItem;
  }
}
