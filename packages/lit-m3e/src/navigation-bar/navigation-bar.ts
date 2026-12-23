import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, M3eElement, option } from '../core/element.js';
import { ScrollController } from '../core/scroll.js';
import { SingleSelect } from '../core/single-select.js';
import { StyleMotion } from '../core/style-motion.js';
import { morphItems } from '../navigation-item/morph.js';
import { itemsIn } from '../navigation-item/navigation-item.js';
import styles from './navigation-bar.css';

export { M3eNavigationItem } from '../navigation-item/navigation-item.js';

export type NavigationBarVariant = 'flexible' | 'baseline';
export type NavigationBarOrientation = 'auto' | 'vertical' | 'horizontal';
export type NavigationBarScrollBehavior = 'stay' | 'hide';

/** Medium windows start here. */
const MEDIUM = 600;

/** Pixels in one direction before the bar follows. Less is a finger that is not still. */
const SLACK = 8;

/**
 * Three to five main destinations at the bottom of the window, for compact and medium windows.
 *
 * ```html
 * <m3e-navigation-bar value="home" aria-label="Main">
 *   <m3e-navigation-item value="home">
 *     <m3e-icon slot="icon">home</m3e-icon>Home
 *   </m3e-navigation-item>
 *   …
 * </m3e-navigation-bar>
 * ```
 *
 * It sticks to the bottom of the page or of the container that scrolls. Put it after the content.
 * In wide windows use a navigation rail, but never both at the same time.
 *
 * A tap on the current destination changes nothing here. Listen for `click` on the item to scroll
 * its page back to the top.
 *
 * @slot - `m3e-navigation-item` elements.
 *
 * @fires input - The user has chosen another destination. Cannot be cancelled.
 * @fires change - The user has chosen another destination. Cancel it to stay.
 *
 * @csspart container - The visible bar.
 *
 * @see https://m3.material.io/components/navigation-bar/overview
 */
@define('m3e-navigation-bar')
export class M3eNavigationBar extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * The current destination: the `value` of an item, or its `href` if it has none, or its position
   * from `0`. It follows the user, and can be set at any time, for example from a router.
   */
  @property() value = '';

  /** `baseline` is the taller bar from before the expressive update, no longer recommended. */
  @property(option) variant: NavigationBarVariant = 'flexible';

  /**
   * Whether labels are below the icons or beside them. `auto` puts them beside the icons from a
   * width of 600px on. The baseline bar has them below always.
   */
  @property(option) orientation: NavigationBarOrientation = 'auto';

  /**
   * With `hide`, scrolling down moves the bar out of the window, and scrolling up brings it back.
   * It also comes back when something in it takes the focus. Leave it at `stay` if you know that a
   * screen reader is on.
   */
  @property({ ...option, attribute: 'scroll-behavior' })
  scrollBehavior: NavigationBarScrollBehavior = 'stay';

  /** `id` of the element that scrolls, if it is not around the bar but next to it. */
  @property({ attribute: 'scroll-target' }) scrollTarget = '';

  /** The element that scrolls. For frameworks, and for one in another shadow root. */
  @property({ attribute: false }) scrollTargetElement: Element | null = null;

  @query('.items') private readonly container!: HTMLElement;

  protected readonly choice = new SingleSelect(this, { items: () => itemsIn(this) });
  protected readonly scroller = new ScrollController(this, {
    target: () => this.scrollTargetElement ?? this.scrollTarget,
    onScroll: (top) => this.#scrolled(top),
  });
  readonly #slide = new StyleMotion(this, () => this, ['translate']);
  #layout = '';
  #sizes: ResizeObserver | null = null;
  #frame = 0;
  #last = 0;

  constructor() {
    super();
    if (typeof this.addEventListener !== 'function') return; // On a server.
    this.addEventListener('focusin', () => this.#away(false));
  }

  override connectedCallback() {
    super.connectedCallback();
    // In the next frame: another layout can change the height, and that is an error in here.
    this.#sizes = new ResizeObserver(() => {
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(() => this.#arrange());
    });
    this.#sizes.observe(this);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    cancelAnimationFrame(this.#frame);
  }

  #scrolled(top: number) {
    const distance = top - this.#last;
    if (this.scrollBehavior !== 'hide' || top <= 0) this.#away(false);
    else if (Math.abs(distance) < SLACK) return;
    else this.#away(distance > 0);
    this.#last = top;
  }

  #away(away: boolean) {
    if (away !== this.hasState('away')) this.#slide.run(() => this.setState('away', away));
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'navigation' });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    this.#arrange();
    if (changed.has('scrollTarget') || changed.has('scrollTargetElement')) this.scroller.follow();
    if (this.scrollBehavior !== 'hide') this.#away(false);
  }

  /** Give the items the layout that fits the bar. They move there if it is another one. */
  #arrange() {
    const { orientation, variant, offsetWidth } = this;
    // Without a width it is hidden, and nothing is known.
    const roomy = offsetWidth ? offsetWidth >= MEDIUM : this.hasState('wide');
    const wide =
      variant === 'flexible' && (orientation === 'auto' ? roomy : orientation === 'horizontal');
    const layout = variant === 'baseline' ? 'bar tall' : wide ? 'bar wide' : 'bar';
    const items = itemsIn(this);
    const change = () => {
      this.setState('wide', wide);
      this.container.style.setProperty('--_count', String(items.length));
      for (const item of items) item.setAttribute('layout', layout);
    };
    if (this.#layout && this.#layout !== layout) morphItems(items)(change);
    else change();
    this.#layout = layout;
  }

  protected override render() {
    return html`<div class="items" part="container"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-navigation-bar': M3eNavigationBar;
  }
}
