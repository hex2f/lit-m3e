import { html, isServer, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ActionElement } from './action.js';
import { flag } from './element.js';
import { announce, SelectItemEvent, type SelectItem } from './single-select.js';
import { strings } from './strings.js';

/**
 * Base class for the items of a navigation bar, a tab row and the like, which can be links. See
 * `SingleSelect` for the group.
 */
export abstract class SelectItemElement extends ActionElement implements SelectItem {
  /**
   * Whether this is the current one. Set it here, or set `value` of the container: they follow each
   * other.
   */
  @property(flag) selected = false;

  /** A text or a number for a large badge, an empty string for a small dot, nothing for no badge. */
  @property() badge?: string | number;

  /** What screen readers say for the badge, such as “3 unread messages”. */
  @property({ attribute: 'badge-label' }) badgeLabel = '';

  protected get hasBadge() {
    return this.badge !== undefined && this.badge !== null;
  }

  /** The badge in words. */
  get #spoken() {
    if (!this.hasBadge) return '';
    return this.badgeLabel || String(this.badge).trim() || strings.newNotification;
  }

  /** A name of its own replaces the content for screen readers. */
  get #named() {
    return Boolean(this.ariaLabel) || this.hasAttribute('aria-labelledby');
  }

  /**
   * The badge for screen readers, which comes after the label. The visible one is on the icon in
   * front of it, or in several places of which CSS shows one.
   */
  protected renderSpokenBadge() {
    return this.hasBadge && !this.#named
      ? html` <span class="spoken">${this.#spoken}</span>`
      : nothing;
  }

  /** The badge, where the content is not heard. */
  protected get badgeDescription(): string | null {
    return (this.#named && this.#spoken) || null;
  }

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
  }

  protected override activate(event: Event) {
    const { ctrlKey, metaKey, shiftKey, altKey } = event as MouseEvent;
    // The link opens somewhere else, and this page stays where it is.
    const away =
      ctrlKey ||
      metaKey ||
      shiftKey ||
      altKey ||
      this.download !== undefined ||
      (this.target && this.target !== '_self');
    if (this.isLink && away) return;
    // If the page refuses the change, the link must not go there either.
    if (!this.dispatchEvent(new SelectItemEvent('chosen'))) event.preventDefault();
  }

  // The space key works for all items alike, also for links.
  readonly #keydown = (event: KeyboardEvent) => {
    if (!this.isLink || event.key !== ' ' || event.defaultPrevented) return;
    event.preventDefault();
    if (!event.repeat) this.press.press();
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (!this.isLink || event.key !== ' ' || !this.press.pressed) return;
    this.press.release();
    if (!event.defaultPrevented) this.click();
  };

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (this.hasBadge && name.startsWith('aria-label')) this.requestUpdate();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ ariaDescription: this.isLink ? null : this.badgeDescription });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    announce(this, changed);
  }
}
