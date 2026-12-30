import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag, option } from '../core/element.js';
import { menuIcon, menuOpenIcon } from '../core/icons.js';
import { animate, isMoving, startMotion, takeMotion, type MotionHandle } from '../core/motion.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import '../icon-button/icon-button.js';
import { morphItems } from '../navigation-item/morph.js';
import { APPEAR_DELAY, NavigationPanel, type Swiped } from './navigation-panel.js';
import styles from './navigation-rail.css';

export { M3eNavigationItem } from '../navigation-item/navigation-item.js';
export { M3eNavigationSection } from '../navigation-item/navigation-section.js';
export type { NavigationPanelVariant as NavigationRailVariant } from './navigation-panel.js';

export type NavigationRailAlign = 'top' | 'center';
export type NavigationRailLabels = 'shown' | 'hidden';

/** Layout of something that is on its way out. */
const LEAVING = 'rail leaving';

/** Only there while the rail is open. */
const isSecondary = (element: Element) => element.matches('m3e-navigation-section, m3e-divider');

/**
 * Three to seven main destinations at the leading edge of the window, for medium windows and
 * larger. It is a narrow column of icons with labels below, and opens to a wide one with the
 * labels beside.
 *
 * ```html
 * <m3e-navigation-rail menu value="inbox" aria-label="Main">
 *   <m3e-fab slot="fab"><m3e-icon slot="icon">edit</m3e-icon>Compose</m3e-fab>
 *   <m3e-navigation-item value="inbox">
 *     <m3e-icon slot="icon">inbox</m3e-icon>Inbox
 *   </m3e-navigation-item>
 *   …
 *   <m3e-navigation-section label="Labels">…</m3e-navigation-section>
 * </m3e-navigation-rail>
 * ```
 *
 * Put it before the content, in a row: `display: flex`. It is as high as the window, and stays in
 * place while the page scrolls.
 *
 * The `standard` variant pushes the content aside when it opens. The `modal` one opens over it.
 *
 * @slot - `m3e-navigation-item` elements, then `m3e-navigation-section` elements for secondary
 * destinations. Those, and an `m3e-divider`, are only there while the rail is open.
 * @slot menu - Own menu button instead of the one from `menu`. A click on it opens and closes the
 * rail.
 * @slot fab - `m3e-fab` for the main action. It is extended while the rail is open.
 *
 * @fires input - The user has chosen another destination. Cannot be cancelled.
 * @fires change - The user has chosen another destination. Cancel it to stay.
 * @fires open - The rail starts to expand.
 * @fires opened - It has expanded.
 * @fires close - The rail starts to collapse. Can be cancelled if the user does it.
 * @fires closed - It has collapsed.
 *
 * @csspart panel - Everything in the rail.
 * @csspart container - The background.
 *
 * @cssprop [--m3e-navigation-rail-width=max-content] - Width while open. Without it the rail is as
 * wide as its content, from 220 to 360px.
 *
 * @see https://m3.material.io/components/navigation-rail/overview
 */
@define('m3e-navigation-rail')
export class M3eNavigationRail extends NavigationPanel {
  static override styles: CSSResultGroup = [NavigationPanel.styles, styles];

  /** Shows a menu button at the top, which opens and closes the rail. */
  @property(flag) menu = false;

  /**
   * Leaves nothing of the rail while it is closed, for screens that need all of the space. Something
   * else has to open it then, such as a menu button in the app bar.
   */
  @property({ ...flag, attribute: 'hide-collapsed' }) hideCollapsed = false;

  /** Where the items are. The center is easier to reach on a tablet. The menu and FAB stay on top. */
  @property(option) align: NavigationRailAlign = 'top';

  /** 80px wide with lower items while closed, instead of 96px. */
  @property(flag) narrow = false;

  /** Whether the closed rail has labels. Icons alone are hard to understand: give them tooltips. */
  @property(option) labels: NavigationRailLabels = 'shown';

  /** Fills the background, to set the rail apart from the content. A modal rail is always filled. */
  @property(flag) filled = false;

  /** Lifts the rail, for content that scrolls sideways below it. */
  @property(flag) elevated = false;

  /** A line between the rail and the content. */
  @property(flag) divider = false;

  /** In the open rail the active indicator is as wide as the rail, as in a navigation drawer. */
  @property({ ...flag, attribute: 'full-width' }) fullWidth = false;

  @query('.header') private readonly header!: HTMLElement;
  @query('m3e-icon-button') private readonly button!: HTMLElement | null;
  @query('.toggle') private readonly toggleIcon!: HTMLElement | null;

  readonly #slots = new SlotController(this);
  protected readonly turn = new StyleMotion(this, () => this.toggleIcon, ['rotate']);

  protected override get stops() {
    const menu = this.#slots.elements('menu');
    const first = menu.length || !this.button ? menu : [this.button];
    return [...first, ...this.#slots.elements('fab'), ...super.stops];
  }

  protected override get hides() {
    return this.hideCollapsed;
  }

  /** Open or close it, as the user does with the menu button. */
  toggle() {
    if (this.open) this.dismiss('action');
    else this.show();
  }

  readonly #menuClicked = (event: Event) => {
    if (!event.defaultPrevented) this.toggle();
  };

  #sizes: ResizeObserver | null = null;

  override connectedCallback() {
    super.connectedCallback();
    this.#sizes = new ResizeObserver(() => {
      this.list.style.setProperty('--_header', `${this.header.offsetHeight}px`);
    });
    if (this.hasUpdated) this.#sizes.observe(this.header);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.#sizes?.observe(this.header);
  }

  /** What is in the rail besides the main destinations. */
  get #others(): HTMLElement[] {
    return this.#slots.elements().filter((child) => child.localName !== 'm3e-navigation-item');
  }

  protected override arrange() {
    const { open } = this;
    const isWide = open || this.hides;
    this.setState('wide', isWide);
    const closed = ['rail', this.narrow && 'narrow', this.labels === 'hidden' && 'unlabelled']
      .filter(Boolean)
      .join(' ');
    const wide = this.fullWidth ? 'rail wide fill' : 'rail wide';
    for (const item of this.items) {
      const secondary = item.closest('m3e-navigation-section');
      item.setAttribute('layout', isWide || secondary ? wide : closed);
    }
    for (const other of this.#others) {
      const leaves = !isWide && other.getAttribute('layout') === LEAVING;
      if (isSecondary(other) && !leaves) other.setAttribute('layout', isWide ? wide : 'rail');
    }
    for (const fab of this.#slots.elements('fab')) fab.toggleAttribute('extended', isWide);
    for (const button of this.#slots.elements('menu')) {
      button.setAttribute('aria-expanded', String(open));
    }
  }

  protected override beginMorph() {
    if (this.hides) return super.beginMorph();
    const { panel } = this;
    if (!this.open) panel.style.setProperty('--_open', `${panel.offsetWidth}px`);
    const { header, open, items } = this;
    const main = items.filter((item) => !item.closest('m3e-navigation-section'));
    const last = main.at(-1);
    const others = this.#others;
    const topOf = (element?: Element) => element?.getBoundingClientRect().top ?? 0;
    const isShown = (element: Element) => element.getClientRects().length > 0;

    const start = header.getBoundingClientRect().left;
    const before = { last: topOf(last), others: others.map((o) => (isShown(o) ? topOf(o) : null)) };
    const morph = morphItems(main);

    return (change: () => void) => {
      const shift = takeMotion(header, 'translate');
      const offsets = others.map((other) => takeMotion(other, 'translate'));
      morph(() => {
        if (!open) for (const o of others) if (isSecondary(o)) o.setAttribute('layout', LEAVING);
        change();
      });
      const dx = start - header.getBoundingClientRect().left;
      if (dx || shift) {
        startMotion(header, [
          {
            property: 'translate',
            from: [dx, 0],
            velocities: shift?.velocities,
            to: '0px 0px',
          },
        ]);
      }
      const moved = before.last - topOf(last);
      const tops = others.map(topOf);
      others.forEach((other, i) => {
        const old = before.others[i] ?? null;
        // What was not there comes along with the item above it.
        const dy = old === null ? moved : old - tops[i]!;
        startMotion(other, [
          {
            property: 'translate',
            from: [0, dy],
            velocities: offsets[i]?.velocities,
            to: '0px 0px',
          },
        ]);
        if (!isSecondary(other)) return;
        const turns = isMoving(other, 'opacity');
        animate(
          other,
          { opacity: [turns ? null : open ? 0 : 1, open ? 1 : 0] },
          {
            spring: open ? 'default-effects' : 'fast-effects',
            delay: open && !turns ? APPEAR_DELAY : 0,
            essential: true,
          },
        ).finished.then((ended) => {
          if (ended && !this.open) other.setAttribute('layout', 'rail');
        });
      });
    };
  }

  /** The sheet slides in below the items, which are there already and only change their layout. */
  protected override slide(on: boolean, from: Swiped): MotionHandle {
    if (this.hides) {
      this.fade(this.header, on);
      this.fade(this.list, on);
      return super.slide(on, from);
    }
    return this.move(this.sheet, on, from);
  }

  protected override renderPanel() {
    const own = this.#slots.has('menu');
    const header = this.menu || own || this.#slots.has('fab');
    return html`
      <div class="header ${header ? '' : 'empty'}">
        <slot name="menu" @click=${this.#menuClicked}>
          ${
            this.menu
              ? html`<m3e-icon-button
                  variant="standard"
                  size="m"
                  shape="square"
                  aria-label=${strings.menu}
                  aria-expanded=${this.open}
                >
                  <span class="toggle">${menuIcon}${menuOpenIcon}</span>
                </m3e-icon-button>`
              : nothing
          }
        </slot>
        <slot name="fab"></slot>
      </div>
      <div class="items"><slot></slot></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-navigation-rail': M3eNavigationRail;
  }
}
