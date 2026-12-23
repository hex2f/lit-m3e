import { html, nothing, type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ActionElement } from '../core/action.js';
import { define, flag } from '../core/element.js';
import { arrowRightIcon, checkIcon } from '../core/icons.js';
import type { PressOptions } from '../core/press.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './menu-item.css';

/** How many items of a menu or a group can be selected. */
export type MenuSelection = 'none' | 'single' | 'multiple';

const ROLES = { none: 'menuitem', single: 'menuitemradio', multiple: 'menuitemcheckbox' } as const;

/**
 * One action or choice in a menu.
 *
 * ```html
 * <m3e-menu-item trailing-text="⌘C">
 *   <m3e-icon slot="icon">content_copy</m3e-icon>
 *   Copy
 * </m3e-menu-item>
 * ```
 *
 * A click closes the menu, except where several items can be selected. Call `preventDefault()` on
 * the `click` event to keep it open.
 *
 * @slot - Label. Short, in sentence case.
 * @slot icon - Icon or small image before the label. It fills while the item is selected. An empty
 * element leaves the room free, to line up with items that have one.
 * @slot selected-icon - Icon while the item is selected, instead of `icon` and the check.
 * @slot supporting-text - Second line, if it needs more than text.
 * @slot badge - An `m3e-badge` after the label.
 * @slot trailing-text - Text at the end, if it needs more than text.
 * @slot trailing-icon - Icon at the end.
 * @slot submenu - An `m3e-menu` that opens beside the item.
 *
 * @fires input - The item was selected or unselected. Cannot be cancelled.
 * @fires change - The item was selected or unselected. Cancel it to keep the previous state.
 *
 * @csspart surface - The shape of the item.
 *
 * @see https://m3.material.io/components/menus/overview
 */
@define('m3e-menu-item')
export class M3eMenuItem extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  // Browsers do not let a disabled form control have the focus, but a disabled item needs it.
  static override formAssociated = false;

  /** Whether it is chosen. For menus and groups with a `selection`. */
  @property(flag) selected = false;

  /** Second line below the label. */
  @property({ attribute: 'supporting-text' }) supportingText = '';

  /** Text at the end, such as a keyboard shortcut. */
  @property({ attribute: 'trailing-text' }) trailingText = '';

  /** A click does not close the menu. */
  @property({ ...flag, attribute: 'keep-open' }) keepOpen = false;

  /** @internal What the menu around the item allows. */
  @property({ attribute: false }) selection: MenuSelection = 'none';

  /** @internal The focus came from the mouse, so there is no ring. */
  set pointed(pointed: boolean) {
    this.setState('pointed', pointed);
  }

  protected override defaultRole = 'menuitem';

  protected readonly slots = new SlotController(this);

  protected readonly shape = new StyleMotion(this, () => this.surface, ['border-radius'], {
    spring: 'fast-spatial',
  });

  protected readonly slides = ['.check', '.text'].map(
    (part) =>
      new StyleMotion(this, () => this.renderRoot.querySelector(part), ['translate'], {
        spring: 'fast-spatial',
      }),
  );

  /** The text of the label, without icons and shortcuts. */
  get label(): string {
    let text = '';
    for (const node of this.childNodes) {
      if (!(node instanceof Element) || !node.slot) {
        if (node.nodeType !== Node.COMMENT_NODE) text += node.textContent;
      }
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  /** The menu that opens beside the item. */
  get submenu(): HTMLElement | null {
    return this.slots.elements('submenu')[0] ?? null;
  }

  // It stays focusable, so that people can find out that the action exists.
  protected override get isDisabled() {
    return false;
  }

  protected override get inactive() {
    return this.disabled || this.softDisabled;
  }

  // The item keeps the role and the focus. The link inside is for the pointer.
  protected override get isLink() {
    return false;
  }

  override connectedCallback() {
    super.connectedCallback();
    // The menu tells it about changes later on.
    const scope = this.parentElement?.closest<HTMLElement & { selection?: MenuSelection }>(
      'm3e-menu-group[selection], m3e-menu',
    );
    this.selection = scope?.selection ?? 'none';
  }

  override focus(options?: FocusOptions) {
    // A dialog that this item opened gives the focus back when the menu is gone.
    const menu = this.closest<HTMLElement & { open: boolean; focusAnchor(o?: FocusOptions): void }>(
      'm3e-menu',
    );
    if (menu && !menu.open) menu.focusAnchor(options);
    else super.focus(options);
  }

  /** Whether a selected item shows it. */
  protected get selectable() {
    return this.selection !== 'none';
  }

  /** Whether the check takes the place of the icon. Otherwise the icon stays and fills. */
  protected get swapsIcon() {
    return false;
  }

  protected override pressOptions(): PressOptions {
    return { ...super.pressOptions(), ignore: (event) => this.fromSubmenu(event) };
  }

  /** Events of a submenu come through its parent item. */
  protected fromSubmenu(event: Event) {
    const { submenu } = this;
    return submenu !== null && event.composedPath().includes(submenu);
  }

  protected override activate(event: Event) {
    // A click on the link itself is up to the browser.
    if (this.href === undefined || event.composedPath()[0] !== this) return;
    setTimeout(() => {
      if (event.defaultPrevented) return;
      const link = document.createElement('a');
      link.href = this.href!;
      if (this.target) link.target = this.target;
      if (this.rel) link.rel = this.rel;
      if (this.download !== undefined) link.download = this.download;
      link.click();
    });
  }

  /**
   * Select or unselect it because of the user, with events. Returns whether it has changed.
   * @internal
   */
  toggle(selected: boolean): boolean {
    if (this.selected === selected) return false;
    this.selected = selected;
    this.emit('input');
    if (this.emit('change', { cancelable: true })) return true;
    this.selected = !selected;
    return false;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.describe();
  }

  /** Semantics that depend on the selection. */
  protected describe() {
    this.setAria({
      role: ROLES[this.selection],
      ariaDisabled: this.inactive ? 'true' : null,
      ariaChecked: this.selectable ? this.selected : null,
      // The name is the label only. Shortcuts and details follow after it.
      ariaDescription: [this.supportingText, this.trailingText].filter(Boolean).join(', ') || null,
    });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const { submenu } = this;
    if (submenu) (submenu as { anchorElement?: HTMLElement }).anchorElement = this;
  }

  protected override renderSurface(content: unknown): TemplateResult {
    return this.href !== undefined && !this.inactive
      ? html`<a
          class="surface"
          part="surface"
          href=${this.href}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          tabindex="-1"
          draggable="false"
          >${content}</a
        >`
      : super.renderSurface(content);
  }

  protected override render() {
    const { slots, selected } = this;
    const swaps = this.swapsIcon && slots.has('icon');
    const own = swaps || slots.has('selected-icon');
    const check = this.selectable && !own;
    const start = check && !slots.has('icon');
    // An icon keeps its place and fills. The check then goes to the end, if that is free.
    const end = check && !start && !slots.has('trailing-icon') && !this.submenu;
    return html`${this.renderSurface(html`
        ${start ? html`<span class="check start">${checkIcon}</span>` : nothing}
        <slot name="icon" class="leading" ?hidden=${selected && own}></slot>
        <slot name="selected-icon" class="leading" ?hidden=${!selected}
          >${swaps ? checkIcon : nothing}</slot
        >
        <span class="text">
          <slot></slot>
          <slot name="supporting-text" class="supporting" aria-hidden="true"
            >${this.supportingText}</slot
          >
        </span>
        <slot name="badge"></slot>
        <slot name="trailing-text" class="trailing-text" aria-hidden="true"
          >${this.trailingText}</slot
        >
        <slot name="trailing-icon" class="trailing"
          >${this.submenu ? html`<span class="arrow">${arrowRightIcon}</span>` : nothing}</slot
        >
        ${end ? html`<span class="check end">${checkIcon}</span>` : nothing}
        <span class="ring"></span>
      `)}<slot name="submenu"></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-menu-item': M3eMenuItem;
  }
}
