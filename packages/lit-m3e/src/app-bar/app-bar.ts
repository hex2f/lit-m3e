import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { define, M3eElement, option } from '../core/element.js';
import { prefersReducedMotion, startMotion, takeMotion } from '../core/motion.js';
import { isInside, ScrollAnimation, ScrollController } from '../core/scroll.js';
import { SlotController } from '../core/slots.js';
import styles from './app-bar.css';

export type AppBarSize = 'small' | 'medium' | 'large';
export type AppBarAlign = 'start' | 'center';
export type AppBarScrollBehavior = 'collapse' | 'stay' | 'hide' | 'transparent';

/** The part of the way after which the big headline has gone, measured in the official video. */
const FADED = 0.8;
/** A scroll position that no page reaches. */
const NEVER = 1e7;

/**
 * The bar at the top of a page: its name, the way back or to the navigation, and one or two
 * actions that matter for the whole page.
 *
 * ```html
 * <m3e-app-bar headline="Inbox">
 *   <m3e-icon-button slot="leading" variant="standard" aria-label="Menu">…</m3e-icon-button>
 *   <m3e-icon-button slot="trailing" variant="standard" aria-label="Search">…</m3e-icon-button>
 * </m3e-app-bar>
 * ```
 *
 * Put it first in the element that scrolls, or in `<body>`, as a direct child: it sticks to the top
 * on its own. If the scrolling part starts below the bar, name it with `scroll-target`.
 *
 * Give the element that scrolls a `scroll-padding-block-start` of 64px, so that links within the
 * page and the keyboard focus do not end up under the bar.
 *
 * Add `role="banner"` if it is the header of the whole page.
 *
 * @slot - The headline, if it is more than plain text. Else use `headline`.
 * @slot subtitle - The subtitle, if it is more than plain text.
 * @slot leading - Menu or back button. An `m3e-icon-button` with `variant="standard"`.
 * @slot trailing - One or two icon buttons. Emphasise at most one, with a filled or tonal button.
 * @slot avatar - The account of the user, after the other buttons. An `m3e-avatar` or `img`, on its
 * own or in an `m3e-icon-button`.
 * @slot logo - Image that takes the place of the headline in a small bar, and stands above it in
 * the others. Give it an `alt`.
 * @slot search - An `m3e-search-bar` or `m3e-search-view`, for a page where search comes first.
 * It takes the place of the text, and the bar is always small.
 * @slot bottom - Another row of controls that moves with the bar, such as chips.
 *
 * @csspart container - The visible bar.
 * @csspart headline - The headline.
 * @csspart subtitle - The subtitle.
 *
 * @cssprop [--m3e-app-bar-safe-area=0px] - Room above the content for a status bar. Usually
 * `env(safe-area-inset-top)`.
 *
 * @see https://m3.material.io/components/app-bars/overview
 */
@define('m3e-app-bar')
export class M3eAppBar extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Small for dense pages, medium for a larger headline, large to emphasise it. */
  @property(option) size: AppBarSize = 'small';

  /** Where the text is. */
  @property(option) align: AppBarAlign = 'start';

  /** Where the text is after a medium or large bar has collapsed. Default: like `align`. */
  @property({ attribute: 'collapsed-align' }) collapsedAlign?: AppBarAlign;

  /** Name of the page. Keep it short: it can wrap in a medium and large bar, but not in a small one. */
  @property(option) headline = '';

  /** A second line under the headline. */
  @property(option) subtitle = '';

  /** Level of the headline in the outline of the page, from 1 to 6. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 1;

  /**
   * What happens when the content scrolls under the bar.
   *
   * - `collapse`: medium and large bars turn into a small one, which stays.
   * - `stay`: the bar keeps its size.
   * - `hide`: it slides out as the reader moves on, and comes back when they scroll back.
   * - `transparent`: the text scrolls away and only the buttons stay, over the content.
   *
   * In all others the container fills to separate it from the content.
   */
  @property({ ...option, attribute: 'scroll-behavior' })
  scrollBehavior: AppBarScrollBehavior = 'collapse';

  /** `id` of the element that scrolls, if it is not around the bar but next to it. */
  @property({ attribute: 'scroll-target' }) scrollTarget = '';

  /** The element that scrolls. For frameworks, and for one in another shadow root. */
  @property({ attribute: false }) scrollTargetElement: Element | null = null;

  readonly #slots = new SlotController(this);

  readonly #scroll = new ScrollController(this, {
    target: () => this.scrollTargetElement ?? this.scrollTarget,
    onSource: () => this.#arrange(),
    onScroll: (top) => this.#moved(top),
    onEnd: (top) => this.#settle(top),
  });

  readonly #sizes = isServer ? null : new ResizeObserver((entries) => this.#measured(entries));
  readonly #words = isServer ? null : new MutationObserver(() => this.requestUpdate());
  readonly #observed = new Map<string, Element | null>();

  /** Heights of the bar and of the big text, once known. */
  #bar = 0;
  #text = 0;

  /** The scroll position from which the bar slides out. It follows the reader. */
  #hideFrom = 0;
  /** The keyboard focus is in the bar, so it does not slide out. */
  #used = false;

  #fade: ScrollAnimation | null = null;
  #hide: ScrollAnimation | null = null;
  /** What moves with the content because the page does not move it. */
  #carried: ScrollAnimation[] = [];
  #padded: { element: HTMLElement; inline: string } | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('focusin', this.#reveal);
    this.addEventListener('focusout', this.#release);
  }

  /** A row of text of its own below the icons. */
  get #tall() {
    return this.size !== 'small' && !this.#slots.has('search');
  }

  /** How far the bar moves with the content before it stays. */
  get #collapse() {
    return this.#tall && this.scrollBehavior !== 'stay' ? this.#text : 0;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#words?.disconnect();
    this.#used = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    for (const name of ['bar', 'big']) {
      const element = this.renderRoot.querySelector(`.${name}`);
      const last = this.#observed.get(name);
      if (element === last) continue;
      if (last) this.#sizes?.unobserve(last);
      if (element) this.#sizes?.observe(element, { box: 'border-box' });
      else if (name === 'big') this.#text = 0;
      this.#observed.set(name, element);
    }
    // The small headline is a copy, so its text has to be watched.
    this.#words?.disconnect();
    if (this.#tall && (this.#slots.has() || this.#slots.has('subtitle'))) {
      this.#words?.observe(this, { childList: true, characterData: true, subtree: true });
    }
    if (changed.has('scrollTarget') || changed.has('scrollTargetElement')) this.#scroll.follow();
    if (changed.has('scrollBehavior') || changed.has('size')) this.#arrange();
  }

  #measured(entries: ResizeObserverEntry[]) {
    for (const { target, borderBoxSize } of entries) {
      const height = borderBoxSize[0]!.blockSize;
      if (target.classList.contains('bar')) this.#bar = height;
      else this.#text = height;
    }
    // A breakpoint may have made another element the one that scrolls.
    this.#scroll.follow();
    this.#arrange();
  }

  #part(name: string) {
    return this.renderRoot.querySelector<HTMLElement>(`.${name}`);
  }

  /** Tie the parts to the scroll position. */
  #arrange() {
    for (const animation of [this.#fade, this.#hide, ...this.#carried]) animation?.cancel();
    this.#fade = this.#hide = null;
    this.#carried = [];

    const { source } = this.#scroll;
    const behavior = this.scrollBehavior;
    const collapse = this.#collapse;
    const rest = this.#bar - collapse;
    const apart = source !== null && !isInside(this, source);
    const leaves = behavior === 'hide' || behavior === 'transparent';
    this.setState('apart', apart);
    this.#pad(apart ? (source as HTMLElement) : null, leaves ? this.#bar : collapse);
    if (!source || !this.#bar) return;

    if (this.#tall) this.style.setProperty('--_collapse', `${collapse}px`);
    else this.style.removeProperty('--_collapse');

    const carry = (name: string, distance: number, from = 0) => {
      const transform = ['translateY(0px)', `translateY(${distance}px)`];
      const to = from + Math.abs(distance);
      this.#carried.push(new ScrollAnimation(this.#part(name)!, { transform }, source, from, to));
    };
    if (apart && collapse) {
      carry('bar', -collapse);
      carry('row', collapse);
    }
    if (behavior === 'transparent') {
      // The bar has stopped, but its text goes on with the content.
      carry(this.#tall ? 'big' : 'center', -rest, collapse);
    } else if (collapse) {
      this.#fade = new ScrollAnimation(
        this.#part('big')!,
        { opacity: [1, 0] },
        source,
        0,
        collapse * FADED,
      );
    }
    if (behavior === 'hide') {
      const transform = ['translateY(0px)', `translateY(${-rest}px)`];
      const from = Math.max(this.#hideFrom, collapse);
      this.#hideFrom = from;
      const slide = this.#part('slide')!;
      this.#hide = new ScrollAnimation(slide, { transform }, source, from, from + rest);
    }
    this.#moved(this.#scroll.top);
  }

  /** Make room for the part of the bar that lies over the content of a scroller next to it. */
  #pad(element: HTMLElement | null, overlap: number) {
    const last = this.#padded;
    if (last) last.element.style.paddingBlockStart = last.inline;
    this.#padded = null;
    if (!element || !overlap) {
      this.style.removeProperty('--_overlap');
      return;
    }
    const inline = element.style.paddingBlockStart;
    const own = getComputedStyle(element).paddingBlockStart;
    element.style.paddingBlockStart = `calc(${own} + ${overlap}px)`;
    this.#padded = { element, inline };
    this.style.setProperty('--_overlap', `${overlap}px`);
  }

  #moved(top: number) {
    const collapse = this.#collapse;
    const transparent = this.scrollBehavior === 'transparent';
    // A short page may end before the bar has collapsed. The small headline has to be there by then.
    const { end } = this.#scroll;
    const turn = end > collapse / 2 ? Math.min(end, collapse) : collapse;
    this.#fade?.range(0, turn * FADED);
    // Positions can be fractions, and stop a little short of a whole pixel.
    this.setState('scrolled', top > (transparent ? 0 : collapse) + 0.5);
    this.setState('compact', !transparent && collapse > 0 && top > turn - 0.5);

    for (const animation of [this.#fade, ...this.#carried]) animation?.update(top);
    if (!this.#hide) return;
    const rest = this.#bar - collapse;
    // The window follows once the bar is fully in or out. Inside of it, the browser moves the bar.
    const shown = this.#used ? top : Math.min(Math.max(this.#hideFrom, top - rest), top);
    this.#hideFrom = Math.max(collapse, shown);
    this.#aim(top);
  }

  /** Tell the browser between which positions the bar slides out. */
  #aim(top: number) {
    const from = this.#used ? NEVER : this.#hideFrom;
    this.#hide!.range(from, from + this.#bar - this.#collapse);
    this.#hide!.update(top);
  }

  /** Do not stay half hidden. */
  #settle(top: number) {
    const rest = this.#bar - this.#collapse;
    const hidden = top - this.#hideFrom;
    if (!this.#hide || hidden <= 0.5 || hidden >= rest - 0.5) return;
    const out = hidden > rest / 2 && top - rest >= this.#collapse;
    this.#shift(top, out ? rest : 0);
  }

  readonly #reveal = (event: Event) => {
    const { top } = this.#scroll;
    this.#used = (event.composedPath()[0] as Element).matches(':focus-visible');
    if (this.#hide && top > this.#hideFrom) this.#shift(top, 0);
    else this.#moved(top);
  };

  readonly #release = () => {
    this.#used = false;
    this.#moved(this.#scroll.top);
  };

  /** Move the window, so that `hidden` pixels are out at this position, and glide there. */
  #shift(top: number, hidden: number) {
    const slide = this.#part('slide')!;
    const now = takeMotion(slide, 'translate');
    const rest = this.#bar - this.#collapse;
    const from = (now?.values[1] ?? 0) + hidden - Math.min(top - this.#hideFrom, rest);
    this.#hideFrom = top - hidden;
    this.#aim(top);
    if (prefersReducedMotion()) return;
    // Without a swing, which would open a gap above the bar.
    startMotion(
      slide,
      [{ property: 'translate', from: [0, from], velocities: now?.velocities, to: '0px 0px' }],
      { spring: 'default-effects' },
    );
  }

  /** What a slot says, for the copy in the small bar. */
  #textOf(slot: string, fallback: string) {
    if (!this.#slots.has(slot)) return fallback;
    return [...this.childNodes]
      .filter((node) => (node instanceof Element ? node.slot === slot : !slot))
      .map((node) => node.textContent)
      .join(' ')
      .trim();
  }

  protected override render() {
    const slots = this.#slots;
    const search = slots.has('search');
    const logo = slots.has('logo');
    const tall = this.#tall;
    // Spaces between the buttons end up in the default slot too, so its fallback would never show.
    const own = slots.has();
    const titled = isServer || Boolean(this.headline) || own || logo;
    const subtitled = isServer
      ? Boolean(this.subtitle)
      : Boolean(this.subtitle) || slots.has('subtitle');
    const copied = tall && ['collapse', 'hide'].includes(this.scrollBehavior);
    const align = (tall && this.collapsedAlign) || this.align;

    const text = (kind: string) => {
      const replaced = logo && !tall;
      return html`<div class=${kind}>
        <slot name="logo"></slot>
        <div
          class="headline ${replaced ? 'unseen' : ''}"
          part="headline"
          role=${titled ? 'heading' : nothing}
          aria-level=${titled ? this.headingLevel : nothing}
          ?hidden=${!titled || (replaced && !this.headline && !own)}
        >
          <slot></slot>${own ? nothing : this.headline}
        </div>
        <div class="subtitle" part="subtitle" ?hidden=${!subtitled || replaced}>
          <slot name="subtitle">${this.subtitle}</slot>
        </div>
      </div>`;
    };

    const copy = () =>
      html`<div class="small copy" aria-hidden="true">
        <div class="headline" part="headline">${this.#textOf('', this.headline)}</div>
        ${
          subtitled
            ? html`<div class="subtitle" part="subtitle">
                ${this.#textOf('subtitle', this.subtitle)}
              </div>`
            : nothing
        }
      </div>`;

    return html`<div class="slide">
      <div class="bar" part="container">
        <div
          class=${classMap({
            row: true,
            search,
            centered: align === 'center' && !search,
            'no-leading': !isServer && !slots.has('leading'),
            'no-trailing': !isServer && !slots.has('trailing') && !slots.has('avatar'),
          })}
        >
          <div class="leading"><slot name="leading"></slot></div>
          <div class="center">
            ${tall ? (copied ? copy() : nothing) : text(search ? 'small unseen' : 'small')}
            <slot name="search"></slot>
          </div>
          <div class="trailing">
            <slot name="trailing"></slot>
            <slot name="avatar"></slot>
          </div>
        </div>
        ${tall ? text(`big ${this.size}`) : nothing}
        <slot name="bottom"></slot>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-app-bar': M3eAppBar;
  }
}
